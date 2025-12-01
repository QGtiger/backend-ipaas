import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IpaasConnector } from './entities/connector.entity';
import { IpaasConnectorVersion } from './entities/connector-version.entity';
import { IpaasConnectorAuth } from './entities/connector-auth.entity';
import { IpaasConnectorController } from './ipaas-connector.controller';
import { IpaasConnectorService } from './ipaas-connector.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      IpaasConnector,
      IpaasConnectorVersion,
      IpaasConnectorAuth,
    ]),
  ],
  controllers: [IpaasConnectorController],
  providers: [IpaasConnectorService],
})
export class IpaasModule {}
