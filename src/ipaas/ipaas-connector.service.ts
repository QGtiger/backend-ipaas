import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IpaasConnector } from './entities/connector.entity';
import { FindOptionsRelations, Repository } from 'typeorm';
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
    const { connectorId, actions, ...connectorDto } = dto;
    const connector = await this.validateConnectorOwnership(
      connectorId,
      userId,
      {
        lastVersion: true,
      },
    );

    let { lastVersionId } = connector;
    if (dto.actions) {
      const { lastVersion } = connector;
      const {
        isPublished,
        actions: currentActions,
        version = 0,
      } = lastVersion || {};

      if (
        JSON.stringify(actions) !== JSON.stringify(currentActions) ||
        !lastVersion
      ) {
        // 动作列表发生变化
        if (isPublished || !lastVersion) {
          // 新增版本
          const newVersion = this.ipaasConnectorVersionRepository.create({
            connector,
            version: version + 1,
            actions: actions,
          });
          await this.ipaasConnectorVersionRepository.save(newVersion);
          // 更新连接器的最新版本ID
          lastVersionId = newVersion.id;
        } else {
          // 更新版本
          lastVersion.actions = actions;
          await this.ipaasConnectorVersionRepository.save(lastVersion);
        }
      }
    }

    await this.ipaasConnectorRepository.update(connectorId, {
      ...connectorDto,
      lastVersionId,
    });
    return connector;
  }

  /**
   * 查询连接器列表
   */
  async getConnectorList(userId: number) {
    const connectors = await this.ipaasConnectorRepository.find({
      where: { userId },
      order: {
        createTime: 'DESC',
      },
    });
    return connectors;
  }

  /**
   * 查询单个连接器详情（包含版本列表）
   */
  async getConnectorDetail(connectorId: number, userId: number) {
    await this.validateConnectorOwnership(connectorId, userId);
    return this.ipaasConnectorRepository.findOne({
      where: { id: connectorId },
      relations: {
        lastVersion: true,
      },
    });
  }

  async validateConnectorOwnership(
    connectorId: number,
    userId: number,
    relations?: FindOptionsRelations<IpaasConnector>,
  ) {
    const connector = await this.ipaasConnectorRepository.findOne({
      where: { id: connectorId },
      relations,
    });
    if (!connector) {
      throw new NotFoundException('连接器不存在');
    }
    if (connector.userId !== userId) {
      throw new ForbiddenException('无权访问该连接器');
    }
    return connector;
  }

  /**
   * 根据代码验证连接器所有权
   */
  async validateConnectorByCode(
    connectorCode: string,
    relations?: FindOptionsRelations<IpaasConnector>,
  ) {
    const connector = await this.ipaasConnectorRepository.findOne({
      where: { code: connectorCode },
      relations,
    });
    if (!connector) {
      throw new NotFoundException('连接器不存在');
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

  async validateConnectorVersion(
    connectorCode: string,
    version: number,
    relations?: FindOptionsRelations<IpaasConnectorVersion>,
  ) {
    const Connectorversion = await this.ipaasConnectorVersionRepository.findOne(
      {
        where: { connector: { code: connectorCode }, version },
        relations,
      },
    );
    if (!Connectorversion) {
      throw new NotFoundException('连接器或者连接器版本不存在');
    }
    return Connectorversion;
  }
}
