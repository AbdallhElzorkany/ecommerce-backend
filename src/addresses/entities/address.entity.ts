import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity.js';

@Entity('Addresses')
export class AddressEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  street: string;

  @Column()
  city: string;

  @Column()
  governorate: string;

  @Column({ type: 'int' })
  postalCode: number;

  @Column({ default: false })
  isDefault: boolean;

  @ManyToOne(() => UserEntity)
  user: UserEntity;
}
