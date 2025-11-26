import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Quiz } from './quiz.entity';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { UpdateQuizDto } from './dto/update-quiz.dto';

@Injectable()
export class QuizzesService {
  constructor(
    @InjectRepository(Quiz)
    private quizzesRepo: Repository<Quiz>,
  ) {}

  create(dto: CreateQuizDto) {
    const quiz = this.quizzesRepo.create(dto);
    return this.quizzesRepo.save(quiz);
  }

  findAll() {
    return this.quizzesRepo.find();
  }

  async findOne(id: number) {
    const quiz = await this.quizzesRepo.findOne({ where: { id } });

    if (!quiz) {
      throw new NotFoundException(`Quiz with ID ${id} not found`);
    }

    return quiz;
  }

  async update(id: number, dto: UpdateQuizDto) {
    const quiz = await this.findOne(id);

    Object.assign(quiz, dto);
    return this.quizzesRepo.save(quiz);
  }

  async remove(id: number) {
    const quiz = await this.findOne(id);

    await this.quizzesRepo.remove(quiz);
    return { success: true };
  }
}
