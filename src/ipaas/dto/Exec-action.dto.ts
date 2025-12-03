import { IsNotEmpty, IsOptional } from 'class-validator';

export class ExecuteActionDto {
  @IsNotEmpty({
    message: '连接器code不能为空',
  })
  connectorCode: string;

  @IsOptional()
  authCode?: string;

  @IsNotEmpty({
    message: '操作code不能为空',
  })
  actionCode: string;

  inputs: Record<string, any>;

  @IsNotEmpty({
    message: '版本号不能为空',
  })
  version: number;
}
