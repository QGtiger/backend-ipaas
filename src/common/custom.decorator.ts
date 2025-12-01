import {
  createParamDecorator,
  ExecutionContext,
  SetMetadata,
} from '@nestjs/common';
import { Request } from 'express';
import { REQUIRE_LOGIN } from '@/constants/decorator';

import { UserInfoFromHeader } from '@/types/express';

export const RequireLogin = () => SetMetadata(REQUIRE_LOGIN, true);

export const UserInfo = createParamDecorator(
  (data: keyof UserInfoFromHeader, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<Request>();

    if (!request.user) return null;

    return data ? request.user[data] : request.user;
  },
);
