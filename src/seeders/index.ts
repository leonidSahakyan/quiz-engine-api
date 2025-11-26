import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { User } from '../users/user.entity';
import { Quiz } from '../quizzes/quiz.entity';
import { Question } from '../questions/question.entity';
import { QuizAttempt } from '../attempts/quiz-attempt.entity';
import { AttemptAnswer } from '../attempts/attempt-answer.entity';

const dataSource = new DataSource({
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
    AttemptAnswer
  ],
  synchronize: false,
});

async function seed() {
  await dataSource.initialize();

  const userRepo = dataSource.getRepository(User);
  const quizRepo = dataSource.getRepository(Quiz);
  const questionRepo = dataSource.getRepository(Question);

  console.log('Seeding users...');

  const admin = userRepo.create({
    username: 'admin',
    fullName: 'Administrator',
    role: 'admin',
    passwordHash: await bcrypt.hash('admin123', 10),
  });

  const normalUser = userRepo.create({
    username: 'user',
    fullName: 'John Smith',
    role: 'user',
    passwordHash: await bcrypt.hash('user123', 10),
  });

  await userRepo.save([admin, normalUser]);

  console.log('Users created.');

  console.log('Creating quizzes...');

  const quiz1 = quizRepo.create({
    title: 'JavaScript Basics',
    description: 'Simple JS knowledge test',
    timeLimitSeconds: 300,
  });

  const quiz2 = quizRepo.create({
    title: 'General Knowledge',
    description: 'Basic general knowledge quiz',
    timeLimitSeconds: 300,
  });

  await quizRepo.save([quiz1, quiz2]);

  console.log('Quizzes created.');

  console.log('Adding questions...');

  const q1_1 = questionRepo.create({
    questionText: 'What is JS?',
    options: ['Language', 'Database', 'Game'],
    correctOptionIndex: 0,
    quiz: quiz1,
  });

  const q1_2 = questionRepo.create({
    questionText: 'Which symbol starts a comment?',
    options: ['//', '**', '%%'],
    correctOptionIndex: 0,
    quiz: quiz1,
  });

  const q2_1 = questionRepo.create({
    questionText: 'Capital of France?',
    options: ['Berlin', 'Madrid', 'Paris', 'Rome'],
    correctOptionIndex: 2,
    quiz: quiz2,
  });

  const q2_2 = questionRepo.create({
    questionText: '2 + 2 = ?',
    options: ['3', '4', '5'],
    correctOptionIndex: 1,
    quiz: quiz2,
  });

  await questionRepo.save([q1_1, q1_2, q2_1, q2_2]);

  console.log('Questions created.');

  await dataSource.destroy();
  console.log('Seeding finished!');
}

seed().catch((err) => {
  console.error('Seeding error:', err);
  dataSource.destroy();
});
