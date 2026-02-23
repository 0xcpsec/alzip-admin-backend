import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AdminRole, AgentStatus, Provider } from 'src/utils/enums';

@Schema({ _id: false })
export class IAgentRefer {
  @Prop({ required: false })
  agent8: string;
  
  @Prop({ required: false })
  agent7: string;
  
  @Prop({ required: false })
  agent6: string;
  
  @Prop({ required: false })
  agent5: string;
  
  @Prop({ required: false })
  agent4: string;
}

@Schema({ _id: false })
export class IAgentVendor {
  @Prop({ required: true })
  vendor: string;

  @Prop({ required: true })
  provider: Provider;
}

@Schema({ timestamps: true, collection: 'admins', versionKey: false })
export class Admin {
  @Prop({ required: true })
  role: AdminRole;

  @Prop({ required: true })
  username: string;

  @Prop({ required: true })
  nickname: string;

  @Prop({ required: true, select: false })
  password: string;

  @Prop({ required: true, select: false })
  withdrawal_password: string;

  @Prop({ required: true })
  phone: string;

  @Prop({ required: true })
  bank_name: string;

  @Prop({ required: true })
  bank_owner: string;

  @Prop({ required: true })
  bank_account: string;

  @Prop({ required: true })
  refer: IAgentRefer;

  @Prop({ required: true })
  commission: number;

  @Prop({ required: true })
  api_key: string;

  @Prop({ required: false })
  agent_api_endpoint_url?: string;

  @Prop({ required: true, default: AgentStatus.Active })
  status: AgentStatus;

  @Prop({ required: true, default: 0 })
  money: number;

  @Prop({ required: true, default: [] as IAgentVendor[] })
  vendors: IAgentVendor[];

  @Prop({ required: false })
  memo: string;

  @Prop({ default: 0 })
  user_count: number;

  @Prop({ default: 0 })
  today_deposit: number;

  @Prop({ default: 0 })
  month_deposit: number;

  @Prop({ default: 0 })
  total_deposit: number;

  @Prop({ default: 0 })
  today_withdraw: number;

  @Prop({ default: 0 })
  month_withdraw: number;

  @Prop({ default: 0 })
  total_withdraw: number;

  @Prop({ default: 0 })
  today_bet: number;

  @Prop({ default: 0 })
  month_bet: number;

  @Prop({ default: 0 })
  total_bet: number;

  @Prop({ default: 0 })
  today_win: number;

  @Prop({ default: 0 })
  month_win: number;

  @Prop({ default: 0 })
  total_win: number;
}

export const AdminSchema = SchemaFactory.createForClass(Admin);
