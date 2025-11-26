import { IsString, IsOptional, IsInt, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateQuizDto {
  @ApiProperty({
    example: 'JavaScript Basics',
    description: 'Title of the quiz',
  })
  @IsString()
  title: string;

  @ApiPropertyOptional({
    example: 'Test your knowledge of JavaScript fundamentals',
    description: 'Description of the quiz',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    example: 600,
    description: 'Time limit for the quiz in seconds (minimum 10 seconds)',
    minimum: 10,
  })
  @IsOptional()
  @IsInt()
  @Min(10)
  timeLimitSeconds?: number;
}