import { IsArray, IsInt, IsString, ArrayMinSize, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateQuestionDto {
  @ApiProperty({
    example: 'What is the capital of France?',
    description: 'The question text',
  })
  @IsString()
  questionText: string;

  @ApiProperty({
    example: ['London', 'Berlin', 'Paris', 'Madrid'],
    description: 'Array of answer options (minimum 2)',
    type: [String],
  })
  @IsArray()
  @ArrayMinSize(2)
  options: string[];

  @ApiProperty({
    example: 2,
    description: 'Index of the correct answer in options array (0-based)',
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  correctOptionIndex: number;

  @ApiProperty({
    example: 1,
    description: 'ID of the quiz this question belongs to',
  })
  @IsInt()
  quizId: number;
}