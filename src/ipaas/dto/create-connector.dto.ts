import { IsNotEmpty, IsUrl, IsOptional } from 'class-validator';

export class CreateConnectorDto {
  @IsNotEmpty({
    message: '连接器名称不能为空',
  })
  name: string;

  @IsNotEmpty({
    message: '连接器描述不能为空',
  })
  description: string;

  @IsUrl(
    {
      protocols: ['http', 'https'],
    },
    {
      message: 'logo必须是一个URL',
    },
  )
  logo: string;

  @IsOptional()
  @IsUrl(
    {
      protocols: ['http', 'https'],
    },
    {
      message: '帮助文档链接必须是一个URL',
    },
  )
  documentLink?: string;

  @IsOptional()
  authProtocol?: IpaasAuthProtocol;
}
