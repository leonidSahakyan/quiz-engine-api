import { DataSource } from 'typeorm';

import { User } from './users/user.entity';
import { Quiz } from './quizzes/quiz.entity';
import { Question } from './questions/question.entity';
import { QuizAttempt } from './attempts/quiz-attempt.entity';
import { AttemptAnswer } from './attempts/attempt-answer.entity';

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'quiz_engine',

  entities: [
    User,
    Quiz,
    Question,
    QuizAttempt,
    AttemptAnswer,
  ],

  migrations: [__dirname + '/migrations/*{.ts,.js}'],

  synchronize: false,
});
