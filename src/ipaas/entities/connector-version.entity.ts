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

// 类型定义（从 type.d.ts 导入）
type IpaasAction = {
  code: string;
  name: string;
  description: string;
  group: string;
  inputs: Array<any>;
  excuteProtocol: any;
  outputs: Array<any>;
};

@Entity({
  name: 'ipaas_connector_version',
})
export class IpaasConnectorVersion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    comment: '版本号',
    nullable: false,
  })
  version: number; // 版本号

  @Column({
    length: 255,
    comment: '发布说明',
    nullable: true,
  })
  pubNote?: string; // 发布说明

  @Column({
    type: 'json',
    comment: '动作列表',
    nullable: true,
  })
  actions?: IpaasAction[]; // 动作列表

  @Column({
    comment: '是否发布',
    default: false,
  })
  isPublished: boolean; // 该版本是否发布

  @CreateDateColumn()
  createTime: Date;

  @UpdateDateColumn()
  updateTime: Date;

  @Column()
  connectorId: number;

  @JoinColumn({
    name: 'connectorId',
  })
  @ManyToOne(() => IpaasConnector, {
    onDelete: 'CASCADE', // 数据库层面的级联删除
  })
  connector: IpaasConnector;
}
