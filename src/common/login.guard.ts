import { REQUIRE_LOGIN } from '@/constants/decorator';
import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { Observable } from 'rxjs';

@Injectable()
export class LoginGuard implements CanActivate {
  @Inject(Reflector)
  private readonly reflector: Reflector;

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request: Request = context.switchToHttp().getRequest();

    const requireLoginFlag = this.reflector.getAllAndOverride(REQUIRE_LOGIN, [
      context.getClass(),
      context.getHandler(),
    ]);

    if (!requireLoginFlag) return true;

    // 检查 x-user-id 请求头
    const userIdHeader = request.headers['x-user-id'];

    if (!userIdHeader) {
      throw new UnauthorizedException('请先登录');
    }

    // 处理 userId（可能是 string 或 string[]）
    const userIdStr = Array.isArray(userIdHeader)
      ? userIdHeader[0]
      : userIdHeader;
    const userId = parseInt(userIdStr, 10);

    if (isNaN(userId)) {
      throw new UnauthorizedException('无效的用户ID');
    }

    // 将 user id 设置到 request.user 中
    request.user = {
      userId,
    };

    return true;
  }
}
