import { Controller, Post, Body, HttpCode, HttpStatus, BadRequestException } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }
    @Post('signup')
    async signup(@Body() signupDto: Record<string, any>) {
        try {
            return await this.authService.signup(signupDto.email, signupDto.password);
        } catch (error: any) {
            // Permet de renvoyer une erreur propre si l'admin existe déjà
            throw new BadRequestException(error.message);
        }
    }
    @HttpCode(HttpStatus.OK)
    @Post('login')
    async login(@Body() loginDto: Record<string, any>) {
        console.log("je passe")
        return this.authService.login(loginDto.email, loginDto.password);
    }
}