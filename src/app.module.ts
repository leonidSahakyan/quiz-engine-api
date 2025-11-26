import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';

import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';

import { User } from './users/user.entity';
import { Quiz } from './quizzes/quiz.entity';
import { Question } from './questions/question.entity';
import { QuizAttempt } from './attempts/quiz-attempt.entity';
import { AttemptAnswer } from './attempts/attempt-answer.entity';

import { QuizzesModule } from './quizzes/quizzes.module';
import { QuestionsModule } from './questions/questions.module';
import { AttemptsModule } from './attempts/attempts.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT) || 3306,
      username: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      database: process.env.DB_NAME || 'quiz_engine',
      entities: [
        User,
        Quiz,
        Question,
        QuizAttempt,
        AttemptAnswer
      ],
      synchronize: false,
    }),

    UsersModule,
    AuthModule,
    QuizzesModule,
    QuestionsModule,
    AttemptsModule,
  ],
})
export class AppModule {}
