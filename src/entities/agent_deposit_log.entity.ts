import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AdminRole, AgentDepositStatus } from 'src/utils/enums';
import { IAgentRefer } from './admin.entity';

@Schema({
  timestamps: true,
  collection: 'agent_deposit_logs',
  versionKey: false,
})
export class AgentDepositLog {
  @Prop({ required: true })
  username: string;

  @Prop({ required: true })
  role: AdminRole;
  
  @Prop()
  refer: IAgentRefer;

  @Prop({ required: true })
  amount: number;

  @Prop({ required: true })
  commission: number;

  @Prop({ enum: AgentDepositStatus, required: true, default: AgentDepositStatus.New })
  status: AgentDepositStatus;

  @Prop({ required: false })
  processed_at: Date;
}

export const AgentDepositLogSchema = SchemaFactory.createForClass(AgentDepositLog);
