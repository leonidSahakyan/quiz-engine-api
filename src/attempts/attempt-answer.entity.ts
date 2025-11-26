import { Entity, PrimaryGeneratedColumn, ManyToOne, Column } from 'typeorm';

import { QuizAttempt } from './quiz-attempt.entity';
import { Question } from '../questions/question.entity';

@Entity()
export class AttemptAnswer {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => QuizAttempt, (attempt) => attempt.answers, {
    onDelete: 'CASCADE',
  })
  attempt: QuizAttempt;

  @ManyToOne(() => Question, (question) => question.answers, {
    eager: true,
    onDelete: 'CASCADE',
  })
  question: Question;

  @Column()
  selectedOptionIndex: number;

  @Column()
  isCorrect: boolean;
}
