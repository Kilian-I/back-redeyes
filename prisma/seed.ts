import 'dotenv/config'

import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import * as bcrypt from 'bcrypt';


const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
})

const prisma = new PrismaClient({
  adapter,
})



async function main() {
  console.log('🌱 Début du peuplement du catalogue de pâtisseries...');

  // 1. Vérification si des pâtisseries existent déjà en BDD
  const pastryCount = await prisma.pastry.count();

  if (pastryCount === 0) {
    console.log('🍰 La table est vide, insertion des pâtisseries de test...');

    await prisma.pastry.createMany({
      data: [
        {
          name: 'Éclair au Chocolat',
          description: 'Pâte à choux croustillante, crème pâtissière onctueuse au chocolat noir 70% et glaçage brillant.',
          price: 3.80,
          stock: 15,
          imageUrl: null,
        },
        {
          name: 'Tarte au Citron Meringuée',
          description: 'Pâte sablée pur beurre, crème citron jaune intense et meringue italienne fondante dorée au chalumeau.',
          price: 4.50,
          stock: 8,
          imageUrl: null,
        },
        {
          name: 'Fraisier Traditionnel',
          description: 'Génoise légère imbibée d’un sirop vanillé, crème mousseline légère et fraises fraîches locales.',
          price: 5.20,
          stock: 6,
          imageUrl: null,
        },
        {
          name: 'Paris-Brest',
          description: 'Couronne de pâte à choux parsemée d’amandes effilées, garnie d’une crème mousseline praliné maison intense.',
          price: 4.90,
          stock: 10,
          imageUrl: null,
        },
        {
          name: 'Mille-Feuille Vanille',
          description: 'Trois couches de pâte feuilletée caramélisée inversée et crème diplomate à la vanille de Madagascar.',
          price: 4.60,
          stock: 12,
          imageUrl: null,
        }
      ],
    });

    console.log('✅ 5 pâtisseries artisanales ont été ajoutées au catalogue !');
  } else {
    console.log(`ℹ️ Il y a déjà ${pastryCount} produit(s) en base de données. Seed annulé pour éviter les doublons.`);
  }

  console.log('🏁 Fin du Seed.');
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du peuplement :', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });