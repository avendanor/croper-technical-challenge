import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';

import { Role } from '../common/enums/role.enum';
import { AuthService } from './auth.service';
import { User, UserSchema } from './schemas/user.schema';

describe('AuthService (integration · in-memory MongoDB)', () => {
  let mongod: MongoMemoryServer;
  let moduleRef: TestingModule;
  let service: AuthService;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    moduleRef = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongod.getUri(), { connectionName: 'auth' }),
        MongooseModule.forFeature(
          [{ name: User.name, schema: UserSchema }],
          'auth',
        ),
        JwtModule.register({ secret: 'test-secret', signOptions: { expiresIn: '1h' } }),
      ],
      providers: [AuthService],
    }).compile();

    service = moduleRef.get(AuthService);
  });

  afterAll(async () => {
    await moduleRef.close();
    await mongod.stop();
  });

  it('registers a user, returns a token and hides the password', async () => {
    const res = await service.register({
      email: 'admin@agro.com',
      password: 'secret123',
      role: Role.Admin,
    });

    expect(res.accessToken).toEqual(expect.any(String));
    expect(res.user).toMatchObject({ email: 'admin@agro.com', role: Role.Admin });
    expect((res.user as Record<string, unknown>)['password']).toBeUndefined();
  });

  it('rejects a duplicate email with Conflict', async () => {
    await expect(
      service.register({ email: 'admin@agro.com', password: 'secret123' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('logs in with valid credentials', async () => {
    const res = await service.login({ email: 'admin@agro.com', password: 'secret123' });
    expect(res.accessToken).toEqual(expect.any(String));
    expect(res.user.email).toBe('admin@agro.com');
  });

  it('rejects invalid credentials with Unauthorized', async () => {
    await expect(
      service.login({ email: 'admin@agro.com', password: 'wrong-pass' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
