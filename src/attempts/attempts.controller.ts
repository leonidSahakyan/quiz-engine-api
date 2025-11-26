import {
  Controller,
  Post,
  Body,
  Get,
  Req,
  Param,
  UseGuards,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiBadRequestResponse,
  ApiBody,
} from '@nestjs/swagger';
import { AttemptsService } from './attempts.service';
import { SubmitAttemptDto } from './dto/submit-attempt.dto';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('Quiz Attempts (user only)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('user')
@Controller()
export class AttemptsController {
  constructor(private readonly service: AttemptsService) {}

  @Post('quiz/:quizId/attempt/start')
  @ApiOperation({ summary: 'Start a new quiz attempt' })
  @ApiParam({ name: 'quizId', type: 'number', description: 'Quiz ID' })
  @ApiCreatedResponse({
    description: 'Quiz attempt started successfully',
    schema: {
      properties: {
        attemptId: { type: 'number', example: 1 },
        quizId: { type: 'number', example: 1 },
        questions: {
          type: 'array',
          items: {
            properties: {
              id: { type: 'number', example: 1 },
              questionText: { type: 'string', example: 'What is 2+2?' },
              options: {
                type: 'array',
                items: { type: 'string' },
                example: ['2', '3', '4', '5'],
              },
            },
          },
        },
        timeLimitSeconds: { type: 'number', example: 600, nullable: true },
      },
    },
  })
  start(@Param('quizId') quizId: number, @Req() req: Request & { user: any }) {
    return this.service.startAttempt(quizId, req.user.userId);
  }

  @Post('attempt/submit')
  @HttpCode(200)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Submit quiz answers and get detailed results' })
  @ApiBody({ type: SubmitAttemptDto })
  @ApiOkResponse({
    description: 'Quiz submitted successfully',
    schema: {
      type: 'object',
      properties: {
        summary: { type: 'string', example: '7/10' },
        score: { type: 'number', example: 7 },
        total: { type: 'number', example: 10 },
        percentage: { type: 'number', example: 70 },
        answers: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              questionId: { type: 'number', example: 1 },
              selectedIndex: { type: 'number', example: 1 },
              correctIndex: { type: 'number', example: 0 },
              isCorrect: { type: 'boolean', example: false },
            },
          },
        },
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Time expired or invalid submit',
  })
  submitQuiz(
    @Body() dto: SubmitAttemptDto,
    @Req() req: Request & { user: any },
  ) {
    return this.service.submit(dto, req.user.userId);
  }

  @Get('attempts/my')
  @ApiOperation({ summary: 'Get current user quiz attempt history' })
  @ApiOkResponse({
    description: 'Aggregated quiz statistics',
    schema: {
      type: 'array',
      items: {
        properties: {
          quiz: {
            type: 'object',
            properties: {
              id: { type: 'number', example: 1 },
              title: { type: 'string', example: 'JavaScript Basics' },
              description: {
                type: 'string',
                example: 'Test your JS knowledge',
              },
              timeLimitSeconds: { type: 'number', example: 600 },
            },
          },
          attemptsCount: { type: 'number', example: 3 },
          bestScore: { type: 'string', example: '8/10' },
          lastScore: { type: 'string', example: '6/10' },
          averageScore: { type: 'string', example: '6.67/10' },
        },
      },
    },
  })
  myAttempts(@Req() req: Request & { user: any }) {
    return this.service.getUserHistory(req.user.userId);
  }
}
