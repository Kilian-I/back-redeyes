import { Controller, Post, Body, Get, Patch, Headers, UnauthorizedException, Param, BadRequestException, Req } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { Request } from 'express';

@Controller('payments')
export class PaymentsController {
  // Injection propre du seul service nécessaire
  constructor(private readonly paymentsService: PaymentsService) { }

  // 1. Route publique pour que le Front récupère les distances de sécurité
  @Get('config')
  async getConfig() {
    return this.paymentsService.getConfig();
  }

  // 2. Route protégée Admin pour mettre à jour la configuration
  @Patch('config')
  async updateConfig(@Body() body: any, @Headers('x-admin-key') adminKey: string) {
    if (adminKey !== process.env.SECRET_ATTENDU) {
      throw new UnauthorizedException('Clé API invalide');
    }
    return this.paymentsService.updateConfig(body);
  }

  // 3. Route de Checkout Stripe
  @Post('checkout')
  async createCheckoutSession(@Body() body: { items: any[]; address: any }) {
    return this.paymentsService.createCheckoutSession(body.items, body.address);
  }

  // 4. Webhook Stripe pour capturer les paiements réussis
  @Post('webhook')
  async stripeWebhook(@Req() req: Request, @Headers('stripe-signature') signature: string) {
    if (!signature) {
      throw new BadRequestException('Signature Stripe manquante');
    }

    const rawBody = (req as any).rawBody;
    if (!rawBody) {
      throw new BadRequestException('Le corps brut (rawBody) est introuvable.');
    }

    return this.paymentsService.handleWebhook(rawBody, signature);
  }

  // 5. Route de récupération des commandes pour l'Admin
  @Get('orders') // Ce qui donne /payments/orders
  async getAllOrders(@Headers('x-admin-key') adminKey: string) {
    if (adminKey !== process.env.SECRET_ATTENDU) {
      throw new UnauthorizedException('Accès refusé');
    }

    // 👇 CORRECTION : On passe par le service au lieu d'appeler un "this.prisma" inexistant
    return this.paymentsService.getAllOrders();
  }

  // 6. Route de mise à jour du statut (Livré / En attente)
  @Patch('orders/:id/status')
  async updateOrderStatus(
    @Param('id') id: string,
    @Body() body: { isCompleted: boolean },
    @Headers('x-admin-key') adminKey: string,
  ) {
    if (adminKey !== process.env.SECRET_ATTENDU) {
      throw new UnauthorizedException('Clé API invalide');
    }
    return this.paymentsService.toggleOrderStatus(Number(id), body.isCompleted);
  }
}