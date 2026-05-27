/*
  Warnings:

  - You are about to drop the column `items` on the `Order` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `Pastry` table. All the data in the column will be lost.
  - Added the required column `stock` to the `Pastry` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Order" DROP COLUMN "items",
ADD COLUMN     "city" TEXT,
ADD COLUMN     "deliveryName" TEXT,
ADD COLUMN     "isCompleted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "postalCode" TEXT,
ADD COLUMN     "streetName" TEXT,
ADD COLUMN     "streetNumber" TEXT;

-- AlterTable
ALTER TABLE "Pastry" DROP COLUMN "createdAt",
ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "stock" INTEGER NOT NULL,
ALTER COLUMN "imageUrl" DROP NOT NULL;

-- CreateTable
CREATE TABLE "ShopConfig" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "distanceMaxKm" DOUBLE PRECISION NOT NULL DEFAULT 15.0,
    "boutiqueLat" DOUBLE PRECISION NOT NULL DEFAULT 48.8566,
    "boutiqueLon" DOUBLE PRECISION NOT NULL DEFAULT 2.3522,
    "boutiqueAddress" TEXT NOT NULL DEFAULT 'Reims, France',

    CONSTRAINT "ShopConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrderLine" (
    "id" SERIAL NOT NULL,
    "quantity" INTEGER NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "orderId" INTEGER NOT NULL,
    "pastryId" INTEGER NOT NULL,

    CONSTRAINT "OrderLine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Admin" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,

    CONSTRAINT "Admin_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Admin_email_key" ON "Admin"("email");

-- AddForeignKey
ALTER TABLE "OrderLine" ADD CONSTRAINT "OrderLine_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderLine" ADD CONSTRAINT "OrderLine_pastryId_fkey" FOREIGN KEY ("pastryId") REFERENCES "Pastry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
