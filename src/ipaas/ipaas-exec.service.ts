import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IpaasConnector } from './entities/connector.entity';
import { Repository } from 'typeorm';
import { IpaasConnectorAuth } from './entities/connector-auth.entity';
import { IpaasConnectorService } from './ipaas-connector.service';
import { IpaasAuthService } from './ipaas-auth.service';
import { executeByProtocol } from './utils';
import { ExecuteActionDto } from './dto/Exec-action.dto';

@Injectable()
export class IpaasExecService {
  @Inject(IpaasConnectorService)
  private readonly ipaasConnectorService: IpaasConnectorService;

  @Inject(IpaasAuthService)
  private readonly ipaasAuthService: IpaasAuthService;

  @InjectRepository(IpaasConnector)
  private readonly ipaasConnectorRepository: Repository<IpaasConnector>;

  @InjectRepository(IpaasConnectorAuth)
  private readonly ipaasConnectorAuthRepository: Repository<IpaasConnectorAuth>;

  async executeAction(opts: ExecuteActionDto) {
    const { connectorCode, authCode, actionCode, inputs, version } = opts;
    const { actions } =
      await this.ipaasConnectorService.validateConnectorVersion(
        connectorCode,
        version,
      );

    const action = actions.find((action) => action.code === actionCode);
    if (!action) {
      throw new BadRequestException('执行操作不存在');
    }

    const auth = await this.ipaasAuthService.getConnectorAuth({
      connectorCode,
      authCode,
    });

    // 封装上下文
    const context = {
      params: inputs,
      property: {
        auth: {
          inputs: auth.inputs,
          outputs: auth.outputs,
        },
      },
    };

    return executeByProtocol({
      context,
      protocol: action.excuteProtocol,
    });
  }
}
