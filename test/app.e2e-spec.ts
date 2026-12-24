import { execSync } from 'child_process';
import { rmSync } from 'fs';
import { join } from 'path';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('Products (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    // Base SQLite propia de las pruebas, para no tocar dev.db (*.db está en .gitignore)
    process.env.DATABASE_URL = 'file:./test-e2e.db';
    rmSync(join(__dirname, '../prisma/test-e2e.db'), { force: true });
    execSync('npx prisma migrate deploy', { env: process.env, stdio: 'pipe' });

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    // Misma configuración que main.ts
    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();
  }, 60000);

  afterAll(async () => {
    await app?.close();
  });

  const api = () => request(app.getHttpServer());

  it('crea, edita y borra un producto', async () => {
    const { body } = await api()
      .post('/api/products')
      .send({ name: 'Mesa', price: 10 })
      .expect(201);
    await api()
      .patch(`/api/products/${body.id}`)
      .send({ price: 20 })
      .expect(200);
    const { body: editado } = await api()
      .get(`/api/products/${body.id}`)
      .expect(200);
    expect(editado).toMatchObject({ name: 'Mesa', price: 20 });
    await api().delete(`/api/products/${body.id}`).expect(200);
    await api().get(`/api/products/${body.id}`).expect(404);
  });

  it('responde 400 si los datos o el id no son válidos', async () => {
    await api().post('/api/products').send({ name: 'Silla' }).expect(400);
    await api()
      .post('/api/products')
      .send({ name: 'Silla', price: 'caro' })
      .expect(400);
    await api().patch('/api/products/1').send({ name: null }).expect(400);
    await api().get('/api/products/abc').expect(400);
    await api().get('/api/products').expect(200, []);
  });

  it('responde 400 si el id es demasiado grande', async () => {
    for (const id of ['99999999999999999999', '-99999999999999999999']) {
      await api().get(`/api/products/${id}`).expect(400);
      await api().patch(`/api/products/${id}`).send({ price: 1 }).expect(400);
      await api().delete(`/api/products/${id}`).expect(400);
    }
  });

  it('responde 404 al editar o borrar un id inexistente', async () => {
    await api().patch('/api/products/999').send({ price: 1 }).expect(404);
    await api().delete('/api/products/999').expect(404);
  });

  it('responde 409 si el nombre ya existe', async () => {
    await api()
      .post('/api/products')
      .send({ name: 'Lámpara', price: 5 })
      .expect(201);
    const { body } = await api()
      .post('/api/products')
      .send({ name: 'Cama', price: 50 })
      .expect(201);
    await api()
      .post('/api/products')
      .send({ name: 'Lámpara', price: 5 })
      .expect(409);
    await api()
      .patch(`/api/products/${body.id}`)
      .send({ name: 'Lámpara' })
      .expect(409);
  });
});
