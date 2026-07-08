import { SetMetadata } from '@nestjs/common';
import { Action } from '@tektariq/policy';

export const CheckPolicies = (action: Action, subject: string) => {
  return (target: any, propertyKey?: string | symbol, descriptor?: PropertyDescriptor) => {
    SetMetadata('action', action)(target, propertyKey, descriptor);
    SetMetadata('subject', subject)(target, propertyKey, descriptor);
  };
};
