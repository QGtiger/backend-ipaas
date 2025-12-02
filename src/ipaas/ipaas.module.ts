import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IpaasConnector } from './entities/connector.entity';
import { IpaasConnectorVersion } from './entities/connector-version.entity';
import { IpaasConnectorAuth } from './entities/connector-auth.entity';
import { IpaasConnectorController } from './ipaas-connector.controller';
import { IpaasConnectorService } from './ipaas-connector.service';
import { IpaasExecController } from './ipaas-exec.controller';
import { IpaasExecService } from './ipaas-exec.service';
import { IpaasAuthController } from './ipaas-auth.controller';
import { IpaasAuthService } from './ipaas-auth.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      IpaasConnector,
      IpaasConnectorVersion,
      IpaasConnectorAuth,
    ]),
  ],
  controllers: [
    IpaasConnectorController,
    IpaasExecController,
    IpaasAuthController,
  ],
  providers: [IpaasConnectorService, IpaasExecService, IpaasAuthService],
})
export class IpaasModule {}
