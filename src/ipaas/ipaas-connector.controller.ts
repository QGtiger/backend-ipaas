import { RequireLogin, UserInfo } from '@/common/custom.decorator';
import { LoginGuard } from '@/common/login.guard';
import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { IpaasConnectorService } from './ipaas-connector.service';
import { CreateConnectorDto } from './dto/create-connector.dto';
import { DeleteConnectorDto } from './dto/delete-connector.dto';
import { UpdateConnectorDto } from './dto/update-connector.dto';

@RequireLogin()
@UseGuards(LoginGuard)
@Controller('ipaas/connector')
export class IpaasConnectorController {
  constructor(private readonly ipaasConnectorService: IpaasConnectorService) {}

  @Post('create')
  async createConnector(
    @UserInfo('userId') userId: number,
    @Body() dto: CreateConnectorDto,
  ) {
    return this.ipaasConnectorService.createConnector(userId, dto);
  }

  @Post('delete')
  async deleteConnector(
    @UserInfo('userId') userId: number,
    @Body()
    dto: DeleteConnectorDto,
  ) {
    return this.ipaasConnectorService.deleteConnector(dto.connectorId, userId);
  }

  @Post('update')
  async updateConnector(
    @UserInfo('userId') userId: number,
    @Body() dto: UpdateConnectorDto,
  ) {
    return this.ipaasConnectorService.updateConnector(userId, dto);
  }

  // @Get('list')
  // async getConnectorList(@UserInfo('userId') userId: number) {
  //   return this.ipaasConnectorService.getConnectorList(userId);
  // }
}
