import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { Role } from '../enums/role.enum';
import { RolesGuard } from './roles.guard';

function contextWithUser(user: unknown): ExecutionContext {
  return {
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
    getHandler: () => null,
    getClass: () => null,
  } as unknown as ExecutionContext;
}

function guardWithRoles(roles: Role[] | undefined): RolesGuard {
  const reflector = {
    getAllAndOverride: () => roles,
  } as unknown as Reflector;
  return new RolesGuard(reflector);
}

describe('RolesGuard', () => {
  it('allows access when no roles are required', () => {
    expect(guardWithRoles(undefined).canActivate(contextWithUser(null))).toBe(true);
  });

  it('allows access when the user has the required role', () => {
    const guard = guardWithRoles([Role.Admin]);
    expect(guard.canActivate(contextWithUser({ role: Role.Admin }))).toBe(true);
  });

  it('throws Forbidden when the user lacks the required role', () => {
    const guard = guardWithRoles([Role.Admin]);
    expect(() => guard.canActivate(contextWithUser({ role: Role.User }))).toThrow(
      ForbiddenException,
    );
  });

  it('throws Forbidden when there is no authenticated user', () => {
    const guard = guardWithRoles([Role.Admin]);
    expect(() => guard.canActivate(contextWithUser(undefined))).toThrow(
      ForbiddenException,
    );
  });
});
