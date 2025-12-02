import { RequireLogin, UserInfo } from '@/common/custom.decorator';
import { LoginGuard } from '@/common/login.guard';
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
} from '@nestjs/common';
import { IpaasConnectorService } from './ipaas-connector.service';
import { CreateConnectorDto } from './dto/create-connector.dto';
import { DeleteConnectorDto } from './dto/delete-connector.dto';
import { UpdateConnectorDto } from './dto/update-connector.dto';
import { GetConnectorDto } from './dto/get-connector.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { IpaasConnector } from './entities/connector.entity';
import { IpaasConnectorVersion } from './entities/connector-version.entity';
import { Repository } from 'typeorm';

@RequireLogin()
@UseGuards(LoginGuard)
@Controller('ipaas/connector')
export class IpaasConnectorController {
  @InjectRepository(IpaasConnector)
  private readonly ipaasConnectorRepository: Repository<IpaasConnector>;

  @InjectRepository(IpaasConnectorVersion)
  private readonly ipaasConnectorVersionRepository: Repository<IpaasConnectorVersion>;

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

  @Post('publish')
  async publishConnector(
    @UserInfo('userId') userId: number,
    @Body() dto: GetConnectorDto,
  ) {
    const connector =
      await this.ipaasConnectorService.validateConnectorOwnership(
        dto.connectorId,
        userId,
        {
          lastVersion: true,
        },
      );

    if (connector.lastVersion.isPublished) {
      throw new BadRequestException('连接器已发布');
    }

    await this.ipaasConnectorVersionRepository.update(
      connector.lastVersion.id,
      {
        isPublished: true,
      },
    );

    return '连接器发布成功';
  }

  @Get('list')
  async getConnectorList(@UserInfo('userId') userId: number) {
    return this.ipaasConnectorService.getConnectorList(userId);
  }

  @Post('detail')
  async getConnectorDetail(
    @UserInfo('userId') userId: number,
    @Body() dto: GetConnectorDto,
  ) {
    return this.ipaasConnectorService.getConnectorDetail(
      dto.connectorId,
      userId,
    );
  }
}
