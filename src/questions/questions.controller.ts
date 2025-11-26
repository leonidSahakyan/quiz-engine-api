import { 
  Controller, 
  Post, 
  Body, 
  Param, 
  Get, 
  Put, 
  Delete, 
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
  ApiBody,
} from '@nestjs/swagger';
import { QuestionsService } from './questions.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('Questions (admin only)')
@ApiBearerAuth()
@Controller('questions')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class QuestionsController {
  constructor(private service: QuestionsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new question' })
  @ApiBody({ type: CreateQuestionDto })
  @ApiCreatedResponse({
    description: 'Question created successfully',
    schema: {
      properties: {
        id: { type: 'number', example: 1 },
        questionText: { type: 'string', example: 'What is 2+2?' },
        options: { type: 'array', items: { type: 'string' }, example: ['2', '3', '4', '5'] },
        correctOptionIndex: { type: 'number', example: 2 },
        quizId: { type: 'number', example: 1 },
      },
    },
  })
  create(@Body() dto: CreateQuestionDto) {
    return this.service.create(dto);
  }

  @Get('quiz/:quizId')
  @ApiOperation({ summary: 'Get all questions for a quiz' })
  @ApiParam({ name: 'quizId', type: 'number', description: 'Quiz ID' })
  @ApiOkResponse({
    description: 'List of questions',
    schema: {
      type: 'array',
      items: {
        properties: {
          id: { type: 'number', example: 1 },
          questionText: { type: 'string', example: 'What is 2+2?' },
          options: { type: 'array', items: { type: 'string' }, example: ['2', '3', '4', '5'] },
          correctOptionIndex: { type: 'number', example: 2 },
        },
      },
    },
  })
  getByQuiz(@Param('quizId') quizId: number) {
    return this.service.findByQuiz(quizId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a question' })
  @ApiParam({ name: 'id', type: 'number', description: 'Question ID' })
  @ApiBody({ type: UpdateQuestionDto })
  @ApiOkResponse({
    description: 'Question updated successfully',
    schema: {
      properties: {
        id: { type: 'number', example: 1 },
        questionText: { type: 'string', example: 'What is 2+2?' },
        options: { type: 'array', items: { type: 'string' }, example: ['2', '3', '4', '5'] },
        correctOptionIndex: { type: 'number', example: 2 },
      },
    },
  })
  update(@Param('id') id: number, @Body() dto: UpdateQuestionDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(200)
  @ApiOperation({ summary: 'Delete a question' })
  @ApiParam({ name: 'id', type: 'number', description: 'Question ID' })
  @ApiOkResponse({
    description: 'Question deleted successfully',
    schema: {
      properties: {
        success: { type: 'boolean', example: true },
      },
    },
  })
  remove(@Param('id') id: number) {
    return this.service.remove(id);
  }
}