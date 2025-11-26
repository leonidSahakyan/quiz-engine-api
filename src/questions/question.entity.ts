import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
} from 'typeorm';

import { Quiz } from '../quizzes/quiz.entity';
import { AttemptAnswer } from '../attempts/attempt-answer.entity';

@Entity()
export class Question {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  questionText: string;

  @Column('simple-array')
  options: string[];

  @Column()
  correctOptionIndex: number;

  @ManyToOne(() => Quiz, (quiz) => quiz.questions, {
    onDelete: 'CASCADE',
  })
  quiz: Quiz;

  @OneToMany(() => AttemptAnswer, (answer) => answer.question, {
    cascade: true,
  })
  answers: AttemptAnswer[];
}
