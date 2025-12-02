import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IpaasConnector } from './entities/connector.entity';
import { Repository } from 'typeorm';

@Injectable()
export class IpaasExecService {
  @InjectRepository(IpaasConnector)
  private readonly ipaasConnectorRepository: Repository<IpaasConnector>;
}
