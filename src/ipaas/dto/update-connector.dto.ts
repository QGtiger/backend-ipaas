import { IsNotEmpty, IsOptional } from 'class-validator';
import { CreateConnectorDto } from './create-connector.dto';
import { PartialType } from '@nestjs/mapped-types';

export class UpdateConnectorDto extends PartialType(CreateConnectorDto) {
  @IsNotEmpty({
    message: '连接器ID不能为空',
  })
  connectorId: number;

  @IsOptional()
  actions?: IpaasAction[]; // 动作列表
}
