import { Controller, Get, UseGuards } from '@nestjs/common';
import { IpaasService } from './ipaas.service';
import { RequireLogin, UserInfo } from '@/common/custom.decorator';
import { LoginGuard } from '@/common/login.guard';

@RequireLogin()
@UseGuards(LoginGuard)
@Controller('ipaas')
export class IpaasController {
  constructor(private readonly ipaasService: IpaasService) {}

  @Get('list')
  async getConnectorList(@UserInfo('userId') userId: number) {
    return this.ipaasService.getConnectorList(userId);
  }
}
