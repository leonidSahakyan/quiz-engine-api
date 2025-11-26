import {
  Controller,
  Post,
  Body,
  UnauthorizedException,
  BadRequestException,
  Headers,
  HttpCode,
} from '@nestjs/common';

import {
  ApiTags,
  ApiBody,
  ApiOkResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOperation,
} from '@nestjs/swagger';

import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  @HttpCode(200)
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({
    description: 'Login successful',
    schema: {
      properties: {
        access_token: {
          type: 'string',
          example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        },
        user: {
          type: 'object',
          properties: {
            id: { type: 'number', example: 1 },
            username: { type: 'string', example: 'admin' },
            fullName: { type: 'string', example: 'Admin User' },
            role: { type: 'string', example: 'admin / user' },
          },
        },
      },
    },
  })
  async login(@Body() body: LoginDto) {
    const user = await this.authService.validateUser(
      body.username,
      body.password,
    );

    if (!user) throw new UnauthorizedException('Invalid credentials');

    const { access_token } = await this.authService.login(user);

    return {
      access_token,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        role: user.role,
      },
    };
  }

  @Post('register')
  @HttpCode(201)
  @ApiBody({ type: RegisterDto })
  @ApiOperation({ summary: 'User only' })
  @ApiCreatedResponse({
    description: 'User registered successfully',
    schema: {
      properties: {
        access_token: {
          type: 'string',
          example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        },
        user: {
          type: 'object',
          properties: {
            id: { type: 'number', example: 1 },
            username: { type: 'string', example: 'user123' },
            fullName: { type: 'string', example: 'John Doe' },
            role: { type: 'string', example: 'user' },
          },
        },
      },
    },
  })
  async register(@Body() body: RegisterDto) {
    return this.authService.register(body);
  }

  @Post('logout')
  @HttpCode(200)
  @ApiBearerAuth()
  @ApiOkResponse({
    description: 'User logged out successfully',
    schema: {
      properties: {
        success: { type: 'boolean', example: true },
      },
    },
  })
  async logout(@Headers('authorization') authHeader: string) {
    if (!authHeader)
      throw new BadRequestException('Authorization header missing');

    const token = authHeader.replace('Bearer ', '');
    await this.authService.invalidateToken(token);

    return { success: true };
  }
}
