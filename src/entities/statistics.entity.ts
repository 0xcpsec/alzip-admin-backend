import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AdminRole, StatisticsType } from 'src/utils/enums';

@Schema({
  timestamps: true,
  collection: 'statistics',
  versionKey: false,
})
export class Statistics {
  @Prop({ enum: StatisticsType, required: true })
  type: StatisticsType;

  @Prop({ required: true })
  agent_username: string;

  @Prop({ required: true })
  role: AdminRole;

  @Prop({ required: true, default: 0 })
  new_agent: number;

  @Prop({ required: true, default: 0 })
  new_user: number;

  @Prop({ required: true, default: 0 })
  bet: number;

  @Prop({ required: true, default: 0 })
  win: number;

  @Prop({ required: true, default: 0 })
  profit: number;

  @Prop({ required: true, default: 0 })
  my_deposit: number;

  @Prop({ required: true, default: 0 })
  my_withdraw: number;

  @Prop({ required: true, default: 0 })
  child_deposit: number;

  @Prop({ required: true, default: 0 })
  child_withdraw: number;

  @Prop({ required: true })
  date: Date;
}

export const StatisticsSchema = SchemaFactory.createForClass(Statistics);
