import { Module } from '@nestjs/common';
import { IpaasController } from './ipaas.controller';
import { IpaasService } from './ipaas.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IpaasConnector } from './entities/connector.entity';
import { IpaasConnectorVersion } from './entities/connector-version.entity';
import { IpaasConnectorAuth } from './entities/connector-auth.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      IpaasConnector,
      IpaasConnectorVersion,
      IpaasConnectorAuth,
    ]),
  ],
  controllers: [IpaasController],
  providers: [IpaasService],
})
export class IpaasModule {}
