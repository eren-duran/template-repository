import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { MigrationService } from './../src/database/migrations/migration.service';
import { MongoService } from './../src/database/mongo.service';
import { setupApp } from './../src/setup-app';

function isCreatedExample(
  value: unknown,
): value is { id: string; name: string } {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const body = value as Record<string, unknown>;
  return (
    typeof body.id === 'string' && body.id.length > 0 && body.name === 'sample'
  );
}

describe('App (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(MongoService)
      .useValue({
        startPriority: 0,
        shutdownPriority: 5,
        load: () => Promise.resolve(),
        shutdown: () => Promise.resolve(),
      })
      .overrideProvider(MigrationService)
      .useValue({
        startPriority: 1,
        shutdownPriority: 4,
        load: () => Promise.resolve(),
        shutdown: () => Promise.resolve(),
      })
      .compile();

    app = moduleFixture.createNestApplication();
    setupApp(app);
    await app.init();
  });

  it('GET /api returns hello', () => {
    return request(app.getHttpServer())
      .get('/api')
      .expect(200)
      .expect('Hello World!');
  });

  it('GET /api/health returns ok', () => {
    return request(app.getHttpServer())
      .get('/api/health')
      .expect(200)
      .expect({ status: 'ok' });
  });

  it('POST /api/examples rejects an empty body', () => {
    return request(app.getHttpServer())
      .post('/api/examples')
      .send({})
      .expect(400);
  });

  it('POST /api/examples creates an item', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/examples')
      .send({ name: 'sample' })
      .expect(201);

    expect(isCreatedExample(response.body)).toBe(true);
  });

  afterEach(async () => {
    await app.close();
  });
});
