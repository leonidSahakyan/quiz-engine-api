import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { QuizAttempt } from './quiz-attempt.entity';
import { AttemptAnswer } from './attempt-answer.entity';
import { Quiz } from '../quizzes/quiz.entity';
import { Question } from '../questions/question.entity';
import { User } from '../users/user.entity';

import { SubmitAttemptDto } from './dto/submit-attempt.dto';

@Injectable()
export class AttemptsService {
  constructor(
    @InjectRepository(QuizAttempt)
    private attemptsRepo: Repository<QuizAttempt>,

    @InjectRepository(Quiz)
    private quizzesRepo: Repository<Quiz>,

    @InjectRepository(Question)
    private questionsRepo: Repository<Question>,

    @InjectRepository(User)
    private usersRepo: Repository<User>,
  ) {}

  async startAttempt(quizId: number, userId: number) {
    const quiz = await this.quizzesRepo.findOne({
      where: { id: quizId },
      relations: ['questions'],
    });

    if (!quiz) throw new NotFoundException('Quiz not found');

    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const attempt = this.attemptsRepo.create({
      quiz,
      user,
      startedAt: new Date(),
      score: 0,
      answers: [],
    });

    await this.attemptsRepo.save(attempt);

    const safeQuestions = quiz.questions.map((q) => ({
      id: q.id,
      questionText: q.questionText,
      options: q.options,
    }));

    return {
      attemptId: attempt.id,
      quizId: quiz.id,
      questions: safeQuestions,
      timeLimitSeconds: quiz.timeLimitSeconds ?? null,
    };
  }

  async submit(dto: SubmitAttemptDto, userId: number) {
    const attempt = await this.attemptsRepo.findOne({
      where: { id: dto.attemptId, user: { id: userId } },
      relations: ['quiz'],
    });

    if (!attempt) {
      throw new NotFoundException('Attempt not found');
    }

    if (attempt.finishedAt) {
      throw new BadRequestException('This attempt is already submitted');
    }

    const quiz = await this.quizzesRepo.findOne({
      where: { id: attempt.quiz.id },
      relations: ['questions'],
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    const questions = quiz.questions;

    for (const ans of dto.answers) {
      if (!questions.find((q) => q.id === ans.questionId)) {
        throw new BadRequestException(
          `Question ${ans.questionId} does not belong to this quiz`,
        );
      }
    }

    let timeExpired = false;

    if (quiz.timeLimitSeconds && attempt.startedAt) {
      const diffSec =
        (Date.now() - new Date(attempt.startedAt).getTime()) / 1000;

      if (diffSec > quiz.timeLimitSeconds) {
        timeExpired = true;
      }
    }

    const answerEntities: AttemptAnswer[] = [];
    const answersList: {
      questionId: number;
      selectedIndex: number;
      correctIndex: number;
      isCorrect: boolean;
    }[] = [];

    if (timeExpired) {
      for (const q of questions) {
        const ans = new AttemptAnswer();
        ans.attempt = attempt;
        ans.question = q;
        ans.selectedOptionIndex = -1;
        ans.isCorrect = false;

        answerEntities.push(ans);
      }

      attempt.answers = answerEntities;
      attempt.score = 0;
      attempt.finishedAt = new Date();
      await this.attemptsRepo.save(attempt);

      throw new BadRequestException({
        message: 'Time limit expired',
        summary: `0/${questions.length}`,
        score: 0,
        total: questions.length,
        percentage: 0,
      });
    }

    const userAnswersMap = new Map(
      dto.answers.map((a) => [a.questionId, a.selectedIndex]),
    );

    let score = 0;

    for (const q of questions) {
      const selectedIndex = userAnswersMap.get(q.id) ?? -1;

      if (selectedIndex !== -1 && selectedIndex >= q.options.length) {
        throw new BadRequestException(
          `Invalid answer index for question ${q.id}`,
        );
      }

      const isCorrect = q.correctOptionIndex === selectedIndex;
      if (isCorrect) score++;

      const ans = new AttemptAnswer();
      ans.attempt = attempt;
      ans.question = q;
      ans.selectedOptionIndex = selectedIndex;
      ans.isCorrect = isCorrect;

      answerEntities.push(ans);

      answersList.push({
        questionId: q.id,
        selectedIndex,
        correctIndex: q.correctOptionIndex,
        isCorrect,
      });
    }

    attempt.answers = answerEntities;
    attempt.score = score;
    attempt.finishedAt = new Date();

    await this.attemptsRepo.save(attempt);

    return {
      summary: `${score}/${questions.length}`,
      score,
      total: questions.length,
      percentage: Number(((score / questions.length) * 100).toFixed(2)),
      answers: answersList,
    };
  }

  async getUserHistory(userId: number) {
    const attempts = await this.attemptsRepo.find({
      where: { user: { id: userId } },
      relations: ['quiz', 'quiz.questions'],
      order: { startedAt: 'DESC' },
    });

    const grouped: Record<
      number,
      { quiz: any; scores: number[]; total: number }
    > = {};

    for (const a of attempts) {
      const qid = a.quiz.id;

      if (!grouped[qid]) {
        grouped[qid] = {
          quiz: {
            id: a.quiz.id,
            title: a.quiz.title,
            description: a.quiz.description,
            timeLimitSeconds: a.quiz.timeLimitSeconds,
          },
          scores: [],
          total: a.quiz.questions?.length ?? 0,
        };
      }

      grouped[qid].scores.push(a.score);
    }

    return Object.values(grouped).map((g: any) => {
      const total = g.total || 0;
      const scores = g.scores;

      const best = Math.max(...scores);
      const last = scores[0];
      const avg = Number(
        (scores.reduce((s, v) => s + v, 0) / scores.length).toFixed(2),
      );

      return {
        quiz: g.quiz,
        attemptsCount: scores.length,
        bestScore: `${best}/${total}`,
        lastScore: `${last}/${total}`,
        averageScore: `${avg}/${total}`,
      };
    });
  }
}
