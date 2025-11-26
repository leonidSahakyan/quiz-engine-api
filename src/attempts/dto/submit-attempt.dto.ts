import { IsArray, IsInt, ArrayMinSize, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class AnswerDto {
  @ApiProperty({
    example: 1,
    description: 'Question ID',
  })
  @IsInt()
  questionId: number;

  @ApiProperty({
    example: 2,
    description: 'Selected option index (0-based)',
  })
  @IsInt()
  selectedIndex: number;
}

export class SubmitAttemptDto {
  @ApiProperty({
    example: 1,
    description: 'Attempt ID received from start endpoint',
  })
  @IsInt()
  attemptId: number;

  @ApiProperty({
    type: [AnswerDto],
    description: 'Array of answers for each question',
    example: [
      { questionId: 1, selectedIndex: 2 },
      { questionId: 2, selectedIndex: 0 },
    ],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => AnswerDto)
  answers: AnswerDto[];
}