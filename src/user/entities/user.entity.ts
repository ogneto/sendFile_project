import { RoutePoliciesEnum } from 'src/auth/enum/route-policies.enum';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  public id: string;

  @Column({ type: 'varchar', unique: true })
  public username: string;

  @Column({ type: 'varchar', unique: true })
  public userEmail: string;

  @Column({ type: 'varchar' })
  public userPassword: string;

  @Column({ default: true })
  public active: boolean;

  @CreateDateColumn()
  public createdAt: string;

  @UpdateDateColumn()
  public updatedAt: string;

  @DeleteDateColumn()
  public deletedAt: string;

  @Column({ type: 'simple-array', default: [] })
  routePolicies: RoutePoliciesEnum[];

  @Column({ type: 'simple-array', default: '', nullable: true })
  filesUploaded: string[];
}
