import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IpaasConnectorAuth } from './entities/connector-auth.entity';
import { Repository } from 'typeorm';
import { CreateAuthDto } from './dto/create-auth.dto';
import { IpaasConnector } from './entities/connector.entity';
import { IpaasConnectorVersion } from './entities/connector-version.entity';
import { IpaasConnectorService } from './ipaas-connector.service';
import { executeByProtocol } from './utils';
import { nanoid } from 'nanoid';

@Injectable()
export class IpaasAuthService {
  @InjectRepository(IpaasConnector)
  private readonly ipaasConnectorRepository: Repository<IpaasConnector>;

  @InjectRepository(IpaasConnectorVersion)
  private readonly ipaasConnectorVersionRepository: Repository<IpaasConnectorVersion>;

  @InjectRepository(IpaasConnectorAuth)
  private readonly ipaasConnectorAuthRepository: Repository<IpaasConnectorAuth>;

  @Inject(IpaasConnectorService)
  private readonly ipaasConnectorService: IpaasConnectorService;

  async validateConnectorAuth(opts: {
    connectorCode: string;
    authCode: string;
  }) {
    const { connectorCode, authCode } = opts;
    const auth = await this.ipaasConnectorAuthRepository.findOne({
      where: { code: authCode, connector: { code: connectorCode } },
      relations: {
        connector: true,
      },
    });
    if (!auth) {
      throw new BadRequestException('授权不存在');
    }
    return auth;
  }

  async getConnectorAuth(opts: { connectorCode: string; authCode: string }) {
    const { connectorCode, authCode } = opts;
    const auth = await this.validateConnectorAuth({ connectorCode, authCode });
    const { tokenConfig } = auth.connector.authProtocol;

    if (tokenConfig.isAutoRefresh) {
      if (tokenConfig.activeTimesMs) {
        const now = Date.now();
        if (now - auth.updateTime.getTime() > tokenConfig.activeTimesMs) {
          // 刷新token
          const outputs = await this.generateOutputs({
            authProtocol: auth.connector.authProtocol,
            inputs: auth.inputs,
          });
          // 更新授权输出
          await this.ipaasConnectorAuthRepository.update(auth.id, {
            outputs,
          });
          // 重新获取授权
          return this.validateConnectorAuth({ connectorCode, authCode });
        }
      }
    }

    return auth;
  }

  async generateOutputs(opts: {
    authProtocol: IpaasAuthProtocol;
    inputs: Record<string, any>;
  }): Promise<IpaasConnectorAuth['outputs']> {
    const { authProtocol, inputs } = opts;
    switch (authProtocol.type) {
      case 'app_key':
        return {};
      case 'session_auth':
        return this.generateSessionAuthOutputs({
          inputs,
          authProtocol,
        });
      case 'none':
        throw new BadRequestException('该连接器无需认证');
      default:
        throw new BadRequestException('该连接器不支持的认证类型');
    }
  }

  private generateSessionAuthOutputs(opts: {
    inputs: Record<string, any>;
    authProtocol: IpaasAuthProtocol;
  }) {
    return new Promise((resolve) => {
      const { inputs, authProtocol } = opts;
      const context = {
        params: inputs,
      };
      const { excuteProtocol } = authProtocol;

      resolve(
        executeByProtocol({
          context,
          protocol: excuteProtocol,
        }),
      );
    });
  }

  async createConnectorAuth(
    userId: number,
    { connectorCode, inputs, name }: CreateAuthDto,
  ) {
    const { authProtocol, id: connectorId } =
      await this.ipaasConnectorService.validateConnectorByCode(connectorCode);

    switch (authProtocol.type) {
      case 'app_key':
        return this.createAppKeyAuth({
          name,
          inputs,
          connectorId,
        });
      case 'session_auth':
        return this.createSessionAuth({
          name,
          inputs,
          connectorId,
          authProtocol,
        });
      case 'none':
        throw new BadRequestException('该连接器无需认证');
      default:
        throw new BadRequestException('该连接器不支持的认证类型');
    }
  }

  async createAppKeyAuth(opts: {
    name: string;
    inputs: Record<string, any>;
    connectorId: number;
  }) {
    const { name, inputs = {}, connectorId } = opts;
    const auth = this.ipaasConnectorAuthRepository.create({
      name,
      inputs,
      outputs: {},
      connectorId,
      code: nanoid(10),
    });
    await this.ipaasConnectorAuthRepository.save(auth);
    return auth;
  }

  async createSessionAuth(opts: {
    name: string;
    inputs: Record<string, any>;
    authProtocol: IpaasAuthProtocol;
    connectorId: number;
  }) {
    const { name, inputs, authProtocol, connectorId } = opts;

    const outputs = await this.generateSessionAuthOutputs({
      inputs,
      authProtocol,
    });

    const auth = this.ipaasConnectorAuthRepository.create({
      name,
      inputs,
      outputs,
      connectorId,
      code: nanoid(10),
    });

    await this.ipaasConnectorAuthRepository.save(auth);
    return auth;
  }
}
