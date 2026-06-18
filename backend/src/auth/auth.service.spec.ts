import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';

import { Role } from '../common/enums/role.enum';
import { AuthService } from './auth.service';

describe('AuthService (unit)', () => {
  let service: AuthService;
  let model: {
    exists: jest.Mock;
    create: jest.Mock;
    findOne: jest.Mock;
  };
  const jwt = { sign: jest.fn().mockReturnValue('signed.jwt.token') };

  beforeEach(() => {
    model = { exists: jest.fn(), create: jest.fn(), findOne: jest.fn() };
    service = new AuthService(model as never, jwt as unknown as JwtService);
  });

  describe('register', () => {
    it('rejects with Conflict when the email already exists', async () => {
      model.exists.mockResolvedValue({ _id: 'x' });

      await expect(
        service.register({ email: 'a@b.com', password: 'secret123' } as never),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('hashes the password and returns an access token', async () => {
      model.exists.mockResolvedValue(null);
      model.create.mockResolvedValue({
        _id: { toString: () => '1' },
        email: 'a@b.com',
        name: '',
        role: Role.User,
      });

      const res = await service.register({
        email: 'a@b.com',
        password: 'secret123',
      } as never);

      const created = model.create.mock.calls[0][0];
      expect(created.password).not.toBe('secret123');
      await expect(bcrypt.compare('secret123', created.password)).resolves.toBe(true);
      expect(res.accessToken).toBe('signed.jwt.token');
      expect(res.user.email).toBe('a@b.com');
    });
  });

  describe('login', () => {
    const mockFindOne = (user: unknown) =>
      model.findOne.mockReturnValue({
        select: () => ({ exec: () => Promise.resolve(user) }),
      });

    it('rejects with Unauthorized when the user does not exist', async () => {
      mockFindOne(null);

      await expect(
        service.login({ email: 'a@b.com', password: 'secret123' } as never),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('rejects with Unauthorized when the password is wrong', async () => {
      const password = await bcrypt.hash('correct-pass', 10);
      mockFindOne({ _id: { toString: () => '1' }, email: 'a@b.com', role: Role.User, password });

      await expect(
        service.login({ email: 'a@b.com', password: 'wrong-pass' } as never),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('returns an access token for valid credentials', async () => {
      const password = await bcrypt.hash('secret123', 10);
      mockFindOne({
        _id: { toString: () => '1' },
        email: 'a@b.com',
        name: 'Admin',
        role: Role.Admin,
        password,
      });

      const res = await service.login({
        email: 'a@b.com',
        password: 'secret123',
      } as never);

      expect(res.accessToken).toBe('signed.jwt.token');
      expect(res.user.role).toBe(Role.Admin);
    });
  });
});
