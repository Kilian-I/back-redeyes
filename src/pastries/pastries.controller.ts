// back-redeyes/src/pastries/pastries.controller.ts

import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { PastriesService } from './pastries.service';

@Controller('pastries')
export class PastriesController {
  constructor(private readonly pastriesService: PastriesService) {}

  // 1. Route pour la création d'une nouvelle pâtisserie (Admin)
  @Post()
  create(@Body() createPastryDto: { name: string; description: string; price: number; stock: number; imageUrl?: string }) {
    // Si ton service possède une méthode create, elle reçoit directement le DTO
     return this.pastriesService.create(createPastryDto);
  }

  // 2. Catalogue public (Client) : Uniquement les pâtisseries actives
  @Get()
  findAllActive() {
    return this.pastriesService.findAllActive();
  }

  // 3. Espace Gestion (Admin) : Uniquement les pâtisseries actives également (masque les archivées)
  @Get('admin')
  findAllAdmin() {
    return this.pastriesService.findAllAdmin();
  }

  // 4. Récupérer une pâtisserie spécifique par son ID
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    // Si tu as besoin de chercher un produit spécifique (ex: pour modification)
    // return this.pastriesService.findOne(id);
  }

  // 5. Modifier une pâtisserie (Changement de prix, description, restockage...)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number, 
    @Body() updatePastryDto: { name?: string; description?: string; price?: number; stock?: number; imageUrl?: string }
  ) {
    return this.pastriesService.update(id, updatePastryDto);
  }

  // 6. "Suppression" d'une pâtisserie -> Bascule isActive à false en BDD sans casser les contraintes de clés étrangères
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.pastriesService.remove(id);
  }
}