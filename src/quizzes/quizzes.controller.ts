import { 
  Controller, 
  Post, 
  Body, 
  Get, 
  Param, 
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
import { QuizzesService } from './quizzes.service';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { UpdateQuizDto } from './dto/update-quiz.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('Quizzes')
@ApiBearerAuth()
@Controller('quizzes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class QuizzesController {
  constructor(private quizzesService: QuizzesService) {}

  @Post()
  @Roles('admin')
  @ApiOperation({ summary: 'Create a new quiz (admin only)' })
  @ApiBody({ type: CreateQuizDto })
  @ApiCreatedResponse({
    description: 'Quiz created successfully',
    schema: {
      properties: {
        id: { type: 'number', example: 1 },
        title: { type: 'string', example: 'JavaScript Basics' },
        description: { type: 'string', example: 'Test your JavaScript knowledge' },
        timeLimitSeconds: { type: 'number', example: 600 },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  create(@Body() dto: CreateQuizDto) {
    return this.quizzesService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all quizzes' })
  @ApiOkResponse({
    description: 'List of all quizzes',
    schema: {
      type: 'array',
      items: {
        properties: {
          id: { type: 'number', example: 1 },
          title: { type: 'string', example: 'JavaScript Basics' },
          description: { type: 'string', example: 'Test your JavaScript knowledge' },
          timeLimitSeconds: { type: 'number', example: 600 },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  })
  findAll() {
    return this.quizzesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a quiz by ID' })
  @ApiParam({ name: 'id', type: 'number', description: 'Quiz ID' })
  @ApiOkResponse({
    description: 'Quiz details',
    schema: {
      properties: {
        id: { type: 'number', example: 1 },
        title: { type: 'string', example: 'JavaScript Basics' },
        description: { type: 'string', example: 'Test your JavaScript knowledge' },
        timeLimitSeconds: { type: 'number', example: 600 },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  findOne(@Param('id') id: number) {
    return this.quizzesService.findOne(id);
  }

  @Put(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Update a quiz (admin only)' })
  @ApiParam({ name: 'id', type: 'number', description: 'Quiz ID' })
  @ApiBody({ type: UpdateQuizDto })
  @ApiOkResponse({
    description: 'Quiz updated successfully',
    schema: {
      properties: {
        id: { type: 'number', example: 1 },
        title: { type: 'string', example: 'JavaScript Advanced' },
        description: { type: 'string', example: 'Advanced JavaScript topics' },
        timeLimitSeconds: { type: 'number', example: 900 },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  update(@Param('id') id: number, @Body() dto: UpdateQuizDto) {
    return this.quizzesService.update(id, dto);
  }

  @Delete(':id')
  @Roles('admin')
  @HttpCode(200)
  @ApiOperation({ summary: 'Delete a quiz (admin only)' })
  @ApiParam({ name: 'id', type: 'number', description: 'Quiz ID' })
  @ApiOkResponse({
    description: 'Quiz deleted successfully',
    schema: {
      properties: {
        success: { type: 'boolean', example: true },
      },
    },
  })
  remove(@Param('id') id: number) {
    return this.quizzesService.remove(id);
  }
}
