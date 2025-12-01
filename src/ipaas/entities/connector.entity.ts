import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { IpaasConnectorVersion } from './connector-version.entity';
import { IpaasConnectorAuth } from './connector-auth.entity';

@Entity({
  name: 'ipaas_connector',
})
export class IpaasConnector {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    length: 255,
    unique: true,
    comment: '连接器代码',
  })
  code: string; // 连接器代码

  @Column({
    length: 255,
    comment: '连接器名称',
  })
  name: string; // 连接器名称

  @Column({
    length: 255,
    comment: '连接器描述',
  })
  description: string; // 连接器描述

  @Column({
    length: 255,
    comment: '连接器logo',
  })
  logo: string; // 连接器logo

  @Column({
    length: 255,
    comment: '连接器帮助文档链接',
    nullable: true,
  })
  documentLink?: string; // 连接器帮助文档链接

  @Column({
    type: 'json',
    comment: '认证协议',
    nullable: true,
  })
  authProtocol?: IpaasAuthProtocol; // 认证协议

  @Column({
    comment: '用户ID',
    nullable: false,
  })
  userId: number;

  @Column({
    comment: '状态',
    nullable: false,
    default: 1,
  })
  status: 1 | 2 | 3; // 1: 未发布 2: 已发布 3: 已编辑未发布

  @Column({
    comment: '最新版本ID',
    nullable: true,
    default: null,
  })
  lastVersionId: number;

  @JoinColumn({
    name: 'lastVersionId',
  })
  @OneToOne(() => IpaasConnectorVersion, (version) => version.connector, {
    cascade: true,
  })
  lastVersion: IpaasConnectorVersion;

  /**
   * 连接器版本列表
   */
  @OneToMany(() => IpaasConnectorVersion, (version) => version.connector, {
    cascade: true, // TypeORM 层面的级联删除
  })
  versions: IpaasConnectorVersion[]; // 连接器版本列表

  /**
   * 连接器认证列表
   */
  @OneToMany(() => IpaasConnectorAuth, (auth) => auth.connector, {
    cascade: true, // TypeORM 层面的级联删除
  })
  auths: IpaasConnectorAuth[]; // 连接器认证列表

  @CreateDateColumn()
  createTime: Date;

  @UpdateDateColumn()
  updateTime: Date;
}
