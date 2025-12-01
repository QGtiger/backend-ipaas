import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { IpaasConnector } from './connector.entity';

@Entity({
  name: 'ipaas_connector_version',
})
export class IpaasConnectorVersion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    length: 255,
    comment: '连接器名称',
  })
  name: string;

  @Column({
    length: 255,
    comment: '连接器描述',
  })
  description: string;

  @Column({
    length: 255,
    comment: '连接器帮助文档链接',
    nullable: true,
  })
  documentLink?: string; // 连接器帮组文档链接

  @Column({
    length: 255,
    comment: '连接器logo',
  })
  logo: string; // 连接器logo

  @Column({
    comment: '当前连接器版本',
    unique: true,
    nullable: false,
    default: 0,
  })
  version: number; // 当前连接器版本

  @Column({
    comment: '是否发布',
    default: false,
  })
  isPublished: boolean;

  @Column({
    length: 255,
    comment: '发布说明',
    nullable: true,
  })
  pubNote?: string; // 发布说明

  @Column({
    type: 'json',
    comment: '认证协议',
    nullable: true,
  })
  authProtocol?: IpaasAuthProtocol; // 认证协议

  @Column({
    type: 'json',
    comment: '动作列表',
    nullable: true,
  })
  actions?: IpaasAction[]; // 动作列表

  @CreateDateColumn()
  createTime: Date;

  @UpdateDateColumn()
  updateTime: Date;

  @JoinColumn({
    name: 'connectorId',
  })
  @ManyToOne(() => IpaasConnector, {
    // 级联删除
    onDelete: 'CASCADE',
  })
  connector: IpaasConnector;
}
