import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { IpaasAuthService } from './ipaas-auth.service';
import { RequireLogin, UserInfo } from '@/common/custom.decorator';
import { LoginGuard } from '@/common/login.guard';
import { CreateAuthDto } from './dto/create-auth.dto';

@RequireLogin()
@UseGuards(LoginGuard)
@Controller('ipaas/auth')
export class IpaasAuthController {
  constructor(private readonly ipaasAuthService: IpaasAuthService) {}

  @Post('create')
  async createAuth(
    @UserInfo('userId') userId: number,
    @Body() dto: CreateAuthDto,
  ) {
    return this.ipaasAuthService.createConnectorAuth(userId, dto);
  }
}
