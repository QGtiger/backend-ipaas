import { IsNotEmpty } from 'class-validator';

export class GetConnectorDto {
  @IsNotEmpty({
    message: '连接器ID不能为空',
  })
  connectorId: number;
}
