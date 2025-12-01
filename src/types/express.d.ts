import type { Request } from 'express';

interface UserInfoFromHeader {
  userId: number;
}

declare module 'express' {
  interface Request {
    user?: UserInfoFromHeader;
  }
}
