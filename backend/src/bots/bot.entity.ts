import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../users/user.entity';

export type BotStatus = 'draft' | 'published';

@Entity('bots')
export class Bot {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  owner!: User;

  @Index()
  @Column({ type: 'varchar', length: 80 })
  slug!: string;

  @Column({ type: 'varchar', length: 120 })
  personaName!: string;

  @Column({ type: 'varchar', length: 120 })
  personaProfession!: string;

  @Column({ type: 'text', nullable: true })
  personaDescription?: string | null;

  @Column({ type: 'text', nullable: true })
  personaPhotoUrl?: string | null;

  @Column({ type: 'varchar', length: 120 })
  serviceName!: string;

  @Column({ type: 'text', nullable: true })
  serviceDescription?: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  serviceCategory?: string | null;

  @Column({ type: 'text' })
  prompt!: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  mcpServers!: string[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  ragDocuments!: Array<{ id: string; filename: string; mimeType: string; size: number }>;

  @Column({ type: 'varchar', length: 20, default: 'draft' })
  status!: BotStatus;

  @Column({ type: 'varchar', length: 255, nullable: true })
  publicUrl?: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

