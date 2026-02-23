import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AgentMoneyLogType } from 'src/utils/enums';
import { IAgentRefer } from './admin.entity';

@Schema({ timestamps: true, collection: 'agent_money_logs', versionKey: false })
export class AgentMoneyLog {
  @Prop({ required: true })
  username: string;

  @Prop()
  refer: IAgentRefer;

  @Prop({ enum: AgentMoneyLogType, required: true })
  type: AgentMoneyLogType;

  @Prop({ required: true })
  amount: number;

  @Prop({ required: true })
  before: number;

  @Prop({ required: true })
  after: number;

  @Prop({ required: true })
  description: string;
}

export const AgentMoneyLogSchema = SchemaFactory.createForClass(AgentMoneyLog);
