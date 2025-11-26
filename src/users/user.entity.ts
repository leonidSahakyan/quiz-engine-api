import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

import { QuizAttempt } from '../attempts/quiz-attempt.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  username!: string;

  @Column()
  fullName!: string;

  @Column()
  role!: 'admin' | 'user';

  @Column()
  passwordHash!: string;

  @OneToMany(() => QuizAttempt, (a) => a.user)
  attempts!: QuizAttempt[];

  @CreateDateColumn()
  createdAt!: Date;
}

export class UserDto {
  id: number;
  username: string;
  fullName: string;
  role: 'admin' | 'user';

  constructor(u: any) {
    this.id = u.id;
    this.username = u.username;
    this.fullName = u.fullName;
    this.role = u.role;
  }
}
