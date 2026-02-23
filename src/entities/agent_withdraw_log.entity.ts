import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AdminRole, AgentWithdrawStatus } from 'src/utils/enums';
import { IAgentRefer } from './admin.entity';

@Schema({
  timestamps: true,
  collection: 'agent_withdraw_logs',
  versionKey: false,
})
export class AgentWithdrawLog {
  @Prop({ required: true })
  username: string;

  @Prop({ required: true })
  role: AdminRole;
  
  @Prop()
  refer: IAgentRefer;

  @Prop({ required: true })
  amount: number;

  @Prop({ enum: AgentWithdrawStatus, required: true, default: AgentWithdrawStatus.New })
  status: AgentWithdrawStatus;

  @Prop({ requied: false })
  processed_at: Date;
}

export const AgentWithdrawLogSchema =
  SchemaFactory.createForClass(AgentWithdrawLog);
