import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IpaasConnector } from './entities/connector.entity';
import { Repository } from 'typeorm';
import { IpaasConnectorVersion } from './entities/connector-version.entity';
import { IpaasConnectorAuth } from './entities/connector-auth.entity';
import { nanoid } from 'nanoid';
import { CreateConnectorDto } from './dto/create-connector.dto';
import { UpdateConnectorDto } from './dto/update-connector.dto';

@Injectable()
export class IpaasConnectorService {
  @InjectRepository(IpaasConnector)
  private readonly ipaasConnectorRepository: Repository<IpaasConnector>;

  @InjectRepository(IpaasConnectorVersion)
  private readonly ipaasConnectorVersionRepository: Repository<IpaasConnectorVersion>;

  @InjectRepository(IpaasConnectorAuth)
  private readonly ipaasConnectorAuthRepository: Repository<IpaasConnectorAuth>;

  // ==================== 连接器 CRUD ====================

  /**
   * 创建连接器
   */
  async createConnector(userId: number, dto: CreateConnectorDto) {
    const connector = this.ipaasConnectorRepository.create({
      userId,
      code: nanoid(10),
      ...dto,
    });
    await this.ipaasConnectorRepository.save(connector);
    return connector;
  }

  /**
   * 删除连接器（级联删除所有版本和认证）
   */
  async deleteConnector(connectorId: number, userId: number) {
    const connector = await this.validateConnectorOwnership(
      connectorId,
      userId,
    );

    await this.ipaasConnectorRepository.remove(connector);
    return '连接器删除成功';
  }

  /**
   * 更新连接器
   */
  async updateConnector(userId: number, dto: UpdateConnectorDto) {
    const { connectorId } = dto;
    const connector = await this.validateConnectorOwnership(
      connectorId,
      userId,
    );

    console.log('connector', connector);

    let { lastVersionId } = connector;
    if (dto.actions) {
      const { lastVersion } = connector;
      const { isPublished, actions, version = 0 } = lastVersion || {};

      if (
        JSON.stringify(actions) !== JSON.stringify(dto.actions) ||
        !lastVersion
      ) {
        // 动作列表发生变化
        if (isPublished || !lastVersion) {
          // 新增版本
          const newVersion = this.ipaasConnectorVersionRepository.create({
            connector,
            version: version + 1,
            actions: dto.actions,
          });
          await this.ipaasConnectorVersionRepository.save(newVersion);
          // 更新连接器的最新版本ID
          lastVersionId = newVersion.id;
        } else {
          // 更新版本
          lastVersion.actions = dto.actions;
          await this.ipaasConnectorVersionRepository.save(lastVersion);
        }
      }
    }

    this.ipaasConnectorRepository.merge(connector, {
      ...dto,
      lastVersionId,
    });

    await this.ipaasConnectorRepository.save(connector);
    return connector;
  }

  /**
   * 查询连接器列表
   */
  async getConnectorList(userId: number) {
    const connectors = await this.ipaasConnectorRepository.find({
      where: { userId },
      relations: {
        versions: true,
      },
      order: {
        createTime: 'DESC',
      },
    });
    return connectors;
  }

  /**
   * 查询单个连接器详情（包含版本列表）
   */
  async getConnectorById(connectorId: number, userId: number) {
    await this.validateConnectorOwnership(connectorId, userId);
    const connectorWithVersions = await this.ipaasConnectorRepository.findOne({
      where: { id: connectorId },
      relations: {
        versions: true,
      },
      order: {
        versions: {
          version: 'DESC',
        },
      },
    });
    return connectorWithVersions;
  }

  private async validateConnector(connectorId: number) {
    const connector = await this.ipaasConnectorRepository.findOne({
      where: { id: connectorId },
      relations: {
        lastVersion: true,
      },
    });
    if (!connector) {
      throw new NotFoundException('连接器不存在');
    }
    return connector;
  }

  private async validateConnectorOwnership(
    connectorId: number,
    userId: number,
  ) {
    const connector = await this.validateConnector(connectorId);
    if (connector.userId !== userId) {
      throw new ForbiddenException('无权访问该连接器');
    }
    return connector;
  }

  /**
   * 查询连接器的所有版本
   */
  async getConnectorVersions(connectorId: number, userId: number) {
    await this.validateConnectorOwnership(connectorId, userId);
    const versions = await this.ipaasConnectorVersionRepository.find({
      where: { connector: { id: connectorId } },
      order: { version: 'DESC' },
    });
    return versions;
  }
}
