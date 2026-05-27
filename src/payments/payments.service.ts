import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import Stripe from 'stripe';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PaymentsService {
  private stripe: InstanceType<typeof Stripe>;

  constructor(private readonly prisma: PrismaService) {
    const apiKey = process.env.STRIPE_SECRET_KEY;
    if (!apiKey) {
      throw new Error('La variable STRIPE_SECRET_KEY est absente du fichier .env');
    }
    this.stripe = new Stripe(apiKey);
  }

  // 1. Récupérer ou créer la configuration unique du magasin
  async getConfig() {
    let config = await this.prisma.shopConfig.findUnique({ where: { id: 1 } });
    if (!config) {
      // Configuration initiale par défaut si la table est vide
      config = await this.prisma.shopConfig.create({
        data: { id: 1, distanceMaxKm: 15.0, boutiqueLat: 48.8566, boutiqueLon: 2.3522, boutiqueAddress: "Paris, France" }
      });
    }
    return config;
  }

  // 2. Mettre à jour la configuration (Route Admin)
  async updateConfig(data: { distanceMaxKm?: number; boutiqueLat?: number; boutiqueLon?: number; boutiqueAddress?: string }) {
    return this.prisma.shopConfig.upsert({
      where: { id: 1 },
      update: data,
      create: { id: 1, ...data },
    });
  }

  // 3. Création de la session Stripe avec l'adresse validée reçue du Front
  async createCheckoutSession(
    items: { id: number; quantity: number }[],
    address: { housenumber: string; street: string; postcode: string; city: string; label: string }
  ) {
    const pastries = await this.prisma.pastry.findMany({
      where: { id: { in: items.map((item) => item.id) } },
    });

    if (pastries.length === 0) {
      throw new NotFoundException('Aucun produit trouvé');
    }

    const lineItems = pastries.map((pastry) => {
      const basketItem = items.find((item) => item.id === pastry.id);
      const quantity = basketItem ? basketItem.quantity : 1;

      if (pastry.stock < quantity) {
        throw new BadRequestException(`Stock insuffisant pour : ${pastry.name}`);
      }

      // 👈 FIX : On s'assure que l'image est une URL absolue valide pour Stripe (http:// ou https://)
      const isValidUrl = pastry.imageUrl && (pastry.imageUrl.startsWith('http://') || pastry.imageUrl.startsWith('https://'));

      return {
        price_data: {
          currency: 'eur',
          product_data: {
            name: pastry.name,
            // 👇 SI l'image est locale ou relative (ex: /uploads/eclair.jpg), 
            //    on envoie un tableau VIDE [] à Stripe.
            images: isValidUrl ? [pastry.imageUrl!] : [],
          },
          unit_amount: Math.round(pastry.price * 100),
        },
        quantity: quantity,
      };
    });

    // Base URL pour les redirections (sécurité si le .env est vide)
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

    // On crée la session en injectant l'adresse pour que Stripe l'affiche au client
    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: lineItems,

      // On pré-remplit l'adresse de livraison sur l'écran Stripe
      payment_intent_data: {
        shipping: {
          name: 'Client Boutique',
          address: {
            line1: `${address.housenumber || ''} ${address.street || ''}`.trim(),
            postal_code: address.postcode,
            city: address.city,
            country: 'FR',
          },
        },
      },

      metadata: {
        cartData: JSON.stringify(items.map(i => ({ id: i.id, quantity: i.quantity }))),
        orderSummary: pastries.map(p => p.name).join(', '),
        // On sauvegarde le découpage dans les métadonnées pour le Webhook
        address_housenumber: address.housenumber || '',
        address_street: address.street || '',
        address_postcode: address.postcode || '',
        address_city: address.city || ''
      },
      success_url: encodeURI(`${frontendUrl}/success`),
      cancel_url: encodeURI(`${frontendUrl}/cart`),
    });

    return { url: session.url };
  }

  // 4. Traitement après paiement réussi
  async handleWebhook(rawBody: Buffer, signature: string) {
    let event: any;
    try {
      event = this.stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET!);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      throw new BadRequestException(`Webhook Error: ${message}`);
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const meta = session.metadata;

      try {
        // 1. Analyser les données du panier envoyées dans les métadonnées
        const purchasedItems = meta?.cartData
          ? (JSON.parse(meta.cartData) as { id: number; quantity: number }[])
          : [];

        // 2. Préparer les lignes de commande en récupérant les prix en BDD
        const linesToCreate = [];
        for (const item of purchasedItems) {
          const pastry = await this.prisma.pastry.findUnique({ where: { id: item.id } });
          if (pastry) {
            linesToCreate.push({
              pastryId: item.id,
              quantity: item.quantity,
              price: pastry.price, 
            });
          }
        }

        // 3. Création atomique de la Commande ET de ses Lignes
        const newOrder = await this.prisma.order.create({
          data: {
            stripeSessionId: session.id,
            customerEmail: session.customer_details?.email,
            totalAmount: session.amount_total / 100,
            deliveryName: session.shipping_details?.name || 'Client',
            streetNumber: meta?.address_housenumber,
            streetName: meta?.address_street,
            postalCode: meta?.address_postcode,
            city: meta?.address_city,

            // La magie Prisma opère pour créer les lignes liées
            lines: {
              create: linesToCreate
            }
          },
        });

        console.log(`✅ Commande #${newOrder.id} et ses lignes enregistrées en BDD.`);

        // 4. Mise à jour des stocks (Décrémentation)
        for (const item of linesToCreate) {
          await this.prisma.pastry.update({
            where: { id: item.pastryId },
            data: { stock: { decrement: item.quantity } },
          });
        }

      } catch (dbError) {
        console.error('❌ Erreur Webhook BDD :', dbError);
      }
    }
    return { received: true };
  }

  async toggleOrderStatus(id: number, isCompleted: boolean) {
    return this.prisma.order.update({
      where: { id },
      data: { isCompleted },
    });
  }

  async getAllOrders() {
    return this.prisma.order.findMany({
      include: {
        lines: {
          include: {
            pastry: true // Permet de récupérer le nom, l'image, etc. de la pâtisserie
          }
        }
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}