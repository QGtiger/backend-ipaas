import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IpaasConnector } from './entities/connector.entity';
import { Repository } from 'typeorm';
import { IpaasConnectorVersion } from './entities/connector-version.entity';
import { IpaasConnectorAuth } from './entities/connector-auth.entity';
import { nanoid } from 'nanoid';
import { CreateConnectorVersionDto } from './dto/create-connectorversion.dto';

@Injectable()
export class IpaasService {
  @InjectRepository(IpaasConnector)
  private readonly ipaasConnectorRepository: Repository<IpaasConnector>;

  @InjectRepository(IpaasConnectorVersion)
  private readonly ipaasConnectorVersionRepository: Repository<IpaasConnectorVersion>;

  @InjectRepository(IpaasConnectorAuth)
  private readonly ipaasConnectorAuthRepository: Repository<IpaasConnectorAuth>;

  private async createConnector(userId: number) {
    const connector = this.ipaasConnectorRepository.create({
      userId,
      code: nanoid(10),
      currentVersion: 0,
    });
    await this.ipaasConnectorRepository.save(connector);
    return connector;
  }

  private async validateConnector(connectorId: number) {
    const connector = await this.ipaasConnectorRepository.findOne({
      where: { id: connectorId },
    });
    if (!connector) {
      throw new BadRequestException('连接器不存在');
    }
    return connector;
  }

  async createConnectorVersion(
    connectorId: number,
    dto: CreateConnectorVersionDto,
  ) {
    // 先查找 connector 是否存在
    const connector = await this.validateConnector(connectorId);

    const connectorVersion = this.ipaasConnectorVersionRepository.create({
      connector,
      name: dto.name,
      description: dto.description,
      documentLink: dto.documentLink,
      logo: dto.logo,
      // 如果连接器已发布，则版本号为当前版本号加1，否则为当前版本号
      version: connector.isPublished
        ? connector.currentVersion + 1
        : connector.currentVersion,
    });
    await this.ipaasConnectorVersionRepository.save(connectorVersion);
    return connectorVersion;
  }

  async createConnectorWithVersion(
    userId: number,
    dto: CreateConnectorVersionDto,
  ) {
    const connector = await this.createConnector(userId);
    return this.createConnectorVersion(connector.id, dto);
  }

  async getConnectorList(userId: number) {
    const connectors = await this.ipaasConnectorRepository.find({
      where: { userId },
    });
    return connectors;
  }
}
