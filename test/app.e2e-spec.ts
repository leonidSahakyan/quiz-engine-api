import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { DataSource } from 'typeorm';

describe('Quiz API (e2e)', () => {
  let app: INestApplication;
  let moduleFixture: TestingModule;
  let adminToken: string;
  let userToken: string;

  const random = Math.floor(Math.random() * 1_000_000);
  const testUser = {
    username: `testuser_${random}`,
    password: 'User123',
    fullName: `Test User ${random}`,
  };

  const state = {
    userId: null as number | null,
    quizzes: [] as number[],
    questions: [] as number[],
    attempts: [] as number[],
    attemptAnswers: [] as number[],
  };

  const add = (arr: number[], id: any) => {
    if (id && !isNaN(id)) arr.push(Number(id));
  };

  beforeAll(async () => {
    moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    const adminLogin = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        username: 'admin',
        password: 'admin123',
      })
      .expect(200);

    adminToken = adminLogin.body.access_token;
  });

  afterAll(async () => {
    const db = moduleFixture.get(DataSource);

    await db.query('SET FOREIGN_KEY_CHECKS = 0');

    if (state.attemptAnswers.length > 0) {
      await db.query(
        `DELETE FROM attempt_answer WHERE id IN (${state.attemptAnswers.join(',')})`,
      );
    }

    if (state.attempts.length > 0) {
      await db.query(
        `DELETE FROM quiz_attempt WHERE id IN (${state.attempts.join(',')})`,
      );
    }

    if (state.questions.length > 0) {
      await db.query(
        `DELETE FROM question WHERE id IN (${state.questions.join(',')})`,
      );
    }

    if (state.quizzes.length > 0) {
      await db.query(
        `DELETE FROM quiz WHERE id IN (${state.quizzes.join(',')})`,
      );
    }

    if (state.userId) {
      await db.query(`DELETE FROM user WHERE id = ${state.userId}`);
    }

    await db.query('SET FOREIGN_KEY_CHECKS = 1');

    await app.close();
  });

  describe('Authentication Flow', () => {
    it('should login as admin with seeded credentials', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ username: 'admin', password: 'admin123' })
        .expect(200);

      expect(response.body.user.username).toBe('admin');
      expect(response.body.user.role).toBe('admin');
    });

    it('should register a new regular user', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send(testUser)
        .expect(201);

      userToken = res.body.access_token;
      state.userId = res.body.user.id;
    });

    it('should fail to register with duplicate username', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send(testUser)
        .expect(400);
    });

    it('should login with valid credentials', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ username: testUser.username, password: testUser.password })
        .expect(200);
    });

    it('should fail login with invalid credentials', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ username: testUser.username, password: 'wrongpass' })
        .expect(401);
    });

    it('should fail with weak password', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          username: `weak_${random}`,
          password: '123',
          fullName: 'Weak User',
        })
        .expect(400);
    });
  });

  describe('Quiz Management (Admin Only)', () => {
    it('should create a quiz as admin', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/quizzes')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: `Quiz_${random}`,
          description: 'JS quiz',
          timeLimitSeconds: 600,
        })
        .expect(201);

      add(state.quizzes, res.body.id);
    });

    it('should fail to create quiz without auth', async () => {
      await request(app.getHttpServer())
        .post('/api/quizzes')
        .send({ title: 'no' })
        .expect(401);
    });

    it('should fail to create quiz as user', async () => {
      await request(app.getHttpServer())
        .post('/api/quizzes')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'hack' })
        .expect(403);
    });

    it('should get all quizzes as admin', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/quizzes')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.length).toBeGreaterThan(0);
    });

    it('should get quiz by id', async () => {
      const id = state.quizzes[0];

      const res = await request(app.getHttpServer())
        .get(`/api/quizzes/${id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.id).toBe(id);
    });

    it('should update quiz as admin', async () => {
      const id = state.quizzes[0];

      const res = await request(app.getHttpServer())
        .put(`/api/quizzes/${id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ title: `Quiz_Updated_${random}` })
        .expect(200);

      expect(res.body.title).toContain('Updated');
    });

    it('should fail to update quiz as user', async () => {
      await request(app.getHttpServer())
        .put(`/api/quizzes/${state.quizzes[0]}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'hack' })
        .expect(403);
    });

    it('should fail to get non-existent quiz', async () => {
      await request(app.getHttpServer())
        .get('/api/quizzes/999999')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);
    });
  });

  describe('Question Management (Admin Only)', () => {
    it('should create question 1', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/questions')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          questionText: 'What is 2+2?',
          options: ['1', '2', '3', '4'],
          correctOptionIndex: 3,
          quizId: state.quizzes[0],
        })
        .expect(201);

      add(state.questions, res.body.id);
    });

    it('should create question 2', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/questions')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          questionText: 'What is 3+3?',
          options: ['5', '6', '7', '8'],
          correctOptionIndex: 1,
          quizId: state.quizzes[0],
        })
        .expect(201);

      add(state.questions, res.body.id);
    });

    it('should fail to create question with invalid quiz', async () => {
      await request(app.getHttpServer())
        .post('/api/questions')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          questionText: 'Invalid quiz',
          options: ['A', 'B'],
          correctOptionIndex: 0,
          quizId: 999999,
        })
        .expect(404);
    });

    it('should get questions for quiz', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/questions/quiz/${state.quizzes[0]}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.length).toBe(2);
    });

    it('should update question as admin', async () => {
      const q = state.questions[0];

      const res = await request(app.getHttpServer())
        .put(`/api/questions/${q}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ questionText: 'Updated Q1?' })
        .expect(200);

      expect(res.body.questionText).toBe('Updated Q1?');
    });

    it('should fail to update question as user', async () => {
      const q = state.questions[0];

      await request(app.getHttpServer())
        .put(`/api/questions/${q}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ questionText: 'hack' })
        .expect(403);
    });

    it('should fail to delete question as user', async () => {
      const q = state.questions[0];

      await request(app.getHttpServer())
        .delete(`/api/questions/${q}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);
    });
  });

  describe('Quiz Taking (User)', () => {
    it('should start a quiz attempt', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/quiz/${state.quizzes[0]}/attempt/start`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(201);

      add(state.attempts, res.body.attemptId);

      expect(res.body.questions.length).toBe(2);
    });

    it('should submit full answers', async () => {
      const attemptId = state.attempts[0];

      const res = await request(app.getHttpServer())
        .post(`/api/attempt/submit`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          attemptId,
          answers: [
            { questionId: state.questions[0], selectedIndex: 0 },
            { questionId: state.questions[1], selectedIndex: 1 },
          ],
        })
        .expect(200);

      expect(res.body.total).toBe(2);
      expect(res.body.answers.length).toBe(2);
    });

    it('should NOT allow double submit', async () => {
      const attemptId = state.attempts[0];

      await request(app.getHttpServer())
        .post(`/api/attempt/submit`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          attemptId,
          answers: [
            { questionId: state.questions[0], selectedIndex: 0 },
            { questionId: state.questions[1], selectedIndex: 1 },
          ],
        })
        .expect(400);
    });

    it('should accept partial answers now (new logic)', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/quiz/${state.quizzes[0]}/attempt/start`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(201);

      const attemptId = res.body.attemptId;
      add(state.attempts, attemptId);

      await request(app.getHttpServer())
        .post(`/api/attempt/submit`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          attemptId,
          answers: [
            { questionId: state.questions[0], selectedIndex: 0 },
          ],
        })
        .expect(200);
    });

    it('should get attempt history', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/attempts/my')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
      expect(res.body[0]).toHaveProperty('bestScore');
      expect(res.body[0]).toHaveProperty('lastScore');
      expect(res.body[0]).toHaveProperty('averageScore');
    });

    it('should fail to start quiz without auth', async () => {
      await request(app.getHttpServer())
        .post(`/api/quiz/${state.quizzes[0]}/attempt/start`)
        .expect(401);
    });

    it('should fail to start non-existent quiz', async () => {
      await request(app.getHttpServer())
        .post('/api/quiz/999999/attempt/start')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(404);
    });

    it('should allow multiple attempts', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/quiz/${state.quizzes[0]}/attempt/start`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(201);

      add(state.attempts, res.body.attemptId);

      expect(res.body.attemptId).toBeDefined();
    });
  });

  describe('Logout Flow', () => {
    it('should logout successfully', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);
    });

    it('should fail to access protected route after logout', async () => {
      await request(app.getHttpServer())
        .get('/api/attempts/my')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(401);
    });
  });

  describe('Cleanup (Admin Only)', () => {
    it('should delete first question as admin', async () => {
      const q = state.questions[0];

      await request(app.getHttpServer())
        .delete(`/api/questions/${q}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
    });

    it('should delete quiz as admin', async () => {
      const quiz = state.quizzes[0];

      await request(app.getHttpServer())
        .delete(`/api/quizzes/${quiz}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
    });

    it('should fail to delete quiz as user', async () => {
      const quiz = state.quizzes[0];

      await request(app.getHttpServer())
        .delete(`/api/quizzes/${quiz}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(401);
    });

    it('should fail to delete non-existent quiz', async () => {
      await request(app.getHttpServer())
        .delete('/api/quizzes/999999')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);
    });
  });
});
