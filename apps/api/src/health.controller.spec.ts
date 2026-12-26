import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

describe('HealthController (e2e/integration)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/v1/health returns status ok and mock dev tenant metadata', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200);

    expect(res.body).toMatchObject({
      status: 'ok',
      environment: expect.any(String),
      tenant: {
        resolved: true,
        isMock: true,
      },
    });
    expect(Number.isNaN(Date.parse(res.body.timestamp as string))).toBe(false);
  });

  it('GET /api/v1/unknown-route returns structured 404 from AllExceptionsFilter', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/unknown-route')
      .expect(404);

    expect(res.body).toMatchObject({
      statusCode: 404,
      path: '/api/v1/unknown-route',
    });
  });
});
