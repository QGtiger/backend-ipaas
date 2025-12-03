import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IpaasConnectorAuth } from './entities/connector-auth.entity';
import { Repository } from 'typeorm';
import { CreateAuthDto } from './dto/create-auth.dto';
import { IpaasConnector } from './entities/connector.entity';
import { IpaasConnectorVersion } from './entities/connector-version.entity';
import { IpaasConnectorService } from './ipaas-connector.service';
import axios from 'axios';
import { executeScript, parseObject, parseTemplate } from './utils';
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

    // 构造上下文
    const context = {
      params: inputs,
    };

    const outputs = await new Promise((resolve) => {
      const { excuteProtocol } = authProtocol;
      if (excuteProtocol.mode === 'http') {
        resolve(
          this.executeHttpProtocol({
            context,
            httpProtocol: excuteProtocol.httpModeConfig,
          }),
        );
      } else if (excuteProtocol.mode === 'code') {
        resolve(
          executeScript(excuteProtocol.codeModeConfig.script, {
            context,
          }),
        );
      } else {
        throw new BadRequestException('不支持的执行模式');
      }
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

  async executeHttpProtocol(opts: {
    context: Record<string, any>;
    httpProtocol: ExcuteInfer['httpModeConfig'];
  }) {
    const { context, httpProtocol } = opts;
    const { url, method, params, headers, body, hooks } = httpProtocol;

    const requestConfig = await new Promise((resolve) => {
      const config = {
        url: parseTemplate(url, context) + '',
        method: method.toUpperCase(),
        params: parseObject(params, context),
        headers: parseObject(headers, context),
        data: parseObject(body, context),
      };
      if (hooks?.pre) {
        resolve(
          executeScript(hooks.pre, {
            opts: {
              context,
              request: config,
            },
          }),
        );
      } else {
        resolve(config);
      }
    });

    const response = await axios(requestConfig);

    const responseData = await new Promise((resolve) => {
      if (hooks?.post) {
        resolve(
          executeScript(hooks.post, {
            opts: {
              context,
              response,
            },
          }),
        );
      } else {
        resolve(response.data);
      }
    });

    return responseData;
  }
}
