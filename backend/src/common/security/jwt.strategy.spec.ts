import { ConfigService } from '@nestjs/config';

import { JwtStrategy } from './jwt.strategy';

describe('JwtStrategy', () => {
  const config = { get: () => 'test-secret' } as unknown as ConfigService;
  const strategy = new JwtStrategy(config);

  it('maps the JWT payload to the request user', () => {
    const user = strategy.validate({
      sub: 'user-1',
      email: 'admin@agro.com',
      role: 'admin',
    });

    expect(user).toEqual({
      userId: 'user-1',
      email: 'admin@agro.com',
      role: 'admin',
    });
  });
});
