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
    type: 'json',
    comment: '授权输入',
  })
  inputs: Record<string, any>; // 授权输入

  @Column({
    type: 'json',
    comment: '授权输出',
  })
  outputs: Record<string, any>; // 授权输出

  @JoinColumn({
    name: 'connectorId',
  })
  @ManyToOne(() => IpaasConnector, {
    // 级联删除
    onDelete: 'CASCADE',
  })
  connector: IpaasConnector;

  @CreateDateColumn()
  createTime: Date;

  @UpdateDateColumn()
  updateTime: Date;
}
