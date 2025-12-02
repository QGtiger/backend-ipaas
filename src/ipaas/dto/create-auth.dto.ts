import { IsNotEmpty } from 'class-validator';

export class CreateAuthDto {
  @IsNotEmpty({
    message: '授权名称不能为空',
  })
  name: string;

  @IsNotEmpty({
    message: '授权输入不能为空',
  })
  inputs: Record<string, any>;

  @IsNotEmpty({
    message: 'connectorCode不能为空',
  })
  connectorCode: string;
}
