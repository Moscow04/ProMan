import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { buildAbility, Action } from '@tektariq/policy';

@Injectable()
export class AbilityGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const action = this.reflector.get<Action>('action', context.getHandler());
    const subject = this.reflector.get<string>('subject', context.getHandler());
    if (!action || !subject) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    const ability = buildAbility({
      id: user.id,
      userId: user.id,
      roles: user.userRoles?.map(ur => ur.role.name) || [],
      isSuperAdmin: user.userRoles?.some(ur => ur.role.name === 'SUPER_ADMIN') || false,
      projectRoles: [],
    });

    return ability.can(action, subject);
  }
}
