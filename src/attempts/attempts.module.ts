import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { QuizAttempt } from './quiz-attempt.entity';
import { AttemptAnswer } from './attempt-answer.entity';

import { Quiz } from '../quizzes/quiz.entity';
import { Question } from '../questions/question.entity';
import { User } from '../users/user.entity';

import { AttemptsService } from './attempts.service';
import { AttemptsController } from './attempts.controller';

import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      QuizAttempt,
      AttemptAnswer,
      Quiz,
      Question,
      User,
    ]),
    AuthModule,
  ],
  controllers: [AttemptsController],
  providers: [AttemptsService],
  exports: [AttemptsService],
})
export class AttemptsModule {}
