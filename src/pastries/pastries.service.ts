import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePastryDto } from './dto/create-pastry.dto';

@Injectable()
export class PastriesService {
  constructor(private prisma: PrismaService) { }

  // Récupérer toutes les pâtisseries pour la vitrine
  async findAll() {
    return this.prisma.pastry.findMany();
  }

  // 1. Pour le catalogue Client : Uniquement les pâtisseries visibles et actives
  async findAllActive() {
    return this.prisma.pastry.findMany({
      where: {
        isActive: true,
      },
    });
  }

  // 2. Pour ton espace /admin : Tu ne vois que les produits actifs (les archivés disparaissent)
  async findAllAdmin() {
    return this.prisma.pastry.findMany({
      where: {
        isActive: true,
      },
    });
  }

  // Récupérer une seule pâtisserie (utile pour une page de détails)
  async findOne(id: number) {
    return this.prisma.pastry.findUnique({
      where: { id },
    });
  }
  async create(data: CreatePastryDto) {
    return this.prisma.pastry.create({
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        stock: data.stock,
        imageUrl: data.imageUrl || '',
      },
    });
  }

  async update(id: number, data: { name?: string; description?: string; price?: number; stock?: number }) {
    return this.prisma.pastry.update({
      where: { id },
      data,
    });
  }

  async remove(id: number) {
    return this.prisma.pastry.update({
      where: { id },
      data: { isActive: false },
    });
  }
}