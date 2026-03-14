import { Controller, Post, Get, Body, Headers, HttpCode } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  async register(@Body() body: { email: string; password: string; firstName: string; lastName: string; role?: string }) {
    return this.authService.register(body);
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() body: { email: string; password: string }) {
    return this.authService.login(body.email, body.password);
  }

  @Get('profile')
  async profile(@Headers('authorization') auth: string) {
    const token = auth?.replace('Bearer ', '');
    return this.authService.getProfile(token);
  }

  @Get('users')
  async listUsers() {
    return this.authService.listUsers();
  }

  @Post('mfa/enroll')
  async enrollMfa(@Body() body: { userId: string }) {
    return this.authService.generateMfaSecret(body.userId);
  }

  @Post('mfa/verify')
  async verifyMfa(@Body() body: { userId: string; token: string }) {
    return this.authService.verifyAndEnableMfa(body.userId, body.token);
  }
}
