import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  //Notice: In production we can store blacklisted tokens in a persistent storage like Redis or a database.
  private blacklistedTokens = new Set<string>();

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(username: string, password: string) {
    const user = await this.usersService.findByUsername(username);

    if (!user) return null;

    const match = await bcrypt.compare(password, user.passwordHash || '');
    if (!match) return null;

    const { passwordHash, ...result } = user;
    return result;
  }

  async login(user: any) {
    const payload = { username: user.username, sub: user.id, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async invalidateToken(token: string) {
    try {
      this.jwtService.verify(token);

      if (this.blacklistedTokens.has(token)) {
        throw new UnauthorizedException('Token already invalidated');
      }

      this.blacklistedTokens.add(token);
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Invalid token');
    }
  }

  async isTokenBlacklisted(token: string): Promise<boolean> {
    return this.blacklistedTokens.has(token);
  }

  async register(dto: RegisterDto) {
    const exists = await this.usersService.findByUsername(dto.username);
    if (exists) throw new BadRequestException('Username already taken');

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.usersService.create({
      username: dto.username,
      fullName: dto.fullName,
      role: 'user',
      passwordHash,
    });

    const { access_token } = await this.login(user);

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
}