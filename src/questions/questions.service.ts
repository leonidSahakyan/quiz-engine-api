import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Question } from './question.entity';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { Quiz } from '../quizzes/quiz.entity';

@Injectable()
export class QuestionsService {
  constructor(
    @InjectRepository(Question)
    private repo: Repository<Question>,

    @InjectRepository(Quiz)
    private quizzesRepo: Repository<Quiz>,
  ) {}

  async create(dto: CreateQuestionDto) {
    const quiz = await this.quizzesRepo.findOne({ where: { id: dto.quizId } });
    if (!quiz) throw new NotFoundException(`Quiz ${dto.quizId} not found`);

    if (
      dto.correctOptionIndex < 0 ||
      dto.correctOptionIndex >= dto.options.length
    ) {
      throw new BadRequestException(
        `correctOptionIndex (${dto.correctOptionIndex}) is out of range. Options count: ${dto.options.length}`,
      );
    }

    const question = this.repo.create({
      questionText: dto.questionText,
      options: dto.options,
      correctOptionIndex: dto.correctOptionIndex,
      quiz,
    });

    return this.repo.save(question);
  }

  async findByQuiz(quizId: number) {
    return this.repo.find({
      where: { quiz: { id: quizId } },
    });
  }

  async update(id: number, dto: UpdateQuestionDto) {
    const question = await this.repo.findOne({ where: { id } });
    if (!question) throw new NotFoundException(`Question ${id} not found`);

    Object.assign(question, dto);

    if (dto.quizId) {
      const quiz = await this.quizzesRepo.findOne({
        where: { id: dto.quizId },
      });
      if (!quiz) throw new NotFoundException(`Quiz ${dto.quizId} not found`);
      question.quiz = quiz;
    }

    return this.repo.save(question);
  }

  async remove(id: number) {
    const question = await this.repo.findOne({ where: { id } });
    if (!question) throw new NotFoundException(`Question ${id} not found`);

    await this.repo.remove(question);
    return { success: true };
  }
}
