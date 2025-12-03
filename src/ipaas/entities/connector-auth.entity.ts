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
  name: 'ipaas_connector_auth',
})
export class IpaasConnectorAuth {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    length: 255,
    comment: '授权名称',
  })
  name: string; // 授权名称

  @Column({
    comment: '授权code',
    unique: true,
    nullable: false,
  })
  code: string;

  @Column({
    type: 'json',
    comment: '授权输入',
  })
  inputs: Record<string, any>; // 授权输入

  @Column({
    type: 'json',
    comment: '授权输出',
  })
  outputs: Record<string, any>; // 授权输出

  @Column()
  connectorId: number;

  @JoinColumn({
    name: 'connectorId',
  })
  @ManyToOne(() => IpaasConnector, {
    onDelete: 'CASCADE', // 数据库层面的级联删除
  })
  connector: IpaasConnector;

  @CreateDateColumn()
  createTime: Date;

  @UpdateDateColumn()
  updateTime: Date;
}
