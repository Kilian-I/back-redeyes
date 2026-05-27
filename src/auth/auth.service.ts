import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
    ) { }
    async signup(email: string, passwordInclair: string) {
        // 1. Sécurité : On vérifie si un admin n'existe pas déjà avec cet email
        const existingAdmin = await this.prisma.admin.findUnique({ where: { email } });
        if (existingAdmin) {
            throw new Error("Cet administrateur existe déjà.");
        }

        // 2. Hachage du mot de passe
        const hashedPassword = await bcrypt.hash(passwordInclair, 10);

        // 3. Enregistrement en base de données
        const newAdmin = await this.prisma.admin.create({
            data: {
                email,
                password: hashedPassword,
            },
        });


        return {
            message: "Administrateur créé avec succès !",
            id: newAdmin.id,
            email: newAdmin.email,
        };
    }
    async login(email: string, passwordInclair: string) {
        // 1. On cherche l'admin par son email
        console.log(email, passwordInclair)
        const admin = await this.prisma.admin.findUnique({ where: { email } });
        if (!admin) {
            throw new UnauthorizedException('Identifiants incorrects');
        }

        // 2. On compare le mot de passe tapé avec le mot de passe haché en BDD
        const isPasswordValid = await bcrypt.compare(passwordInclair, admin.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Identifiants incorrects');
        }

        // 3. Si c'est bon, on génère le jeton JWT
        const payload = { sub: admin.id, email: admin.email };
        return {
            access_token: this.jwtService.sign(payload),
        };
    }
}