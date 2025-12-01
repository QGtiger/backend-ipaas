import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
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
    comment: '用户ID',
    nullable: false,
  })
  userId: number;

  // 是否发布
  @Column({
    comment: '是否发布',
    nullable: false,
    default: false,
  })
  isPublished: boolean;

  @Column({
    comment: '当前连接器版本ID',
    nullable: false,
    default: 0,
  })
  currentVersion: number; // 当前连接器版本

  @OneToMany(() => IpaasConnectorVersion, (version) => version.connector)
  versions: IpaasConnectorVersion[]; // 连接器版本列表

  @OneToMany(() => IpaasConnectorAuth, (auth) => auth.connector)
  auths: IpaasConnectorAuth[]; // 连接器认证列表

  @CreateDateColumn()
  createTime: Date;

  @UpdateDateColumn()
  updateTime: Date;
}
