import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
  Column,
  CreateDateColumn,
} from 'typeorm';

import { User } from '../users/user.entity';
import { Quiz } from '../quizzes/quiz.entity';
import { AttemptAnswer } from './attempt-answer.entity';

@Entity()
export class QuizAttempt {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, user => user.attempts, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => Quiz, quiz => quiz.attempts, { onDelete: 'CASCADE' })
  quiz: Quiz;

  @OneToMany(() => AttemptAnswer, ans => ans.attempt, { cascade: true })
  answers: AttemptAnswer[];

  @Column({ default: 0 })
  score: number;

  @CreateDateColumn()
  startedAt: Date;

  @Column({ type: 'datetime', nullable: true })
  finishedAt: Date | null;
}
