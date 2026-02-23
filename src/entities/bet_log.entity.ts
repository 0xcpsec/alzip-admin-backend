import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true, collection: 'bet_logs' })
export class BetLog {
  @Prop({ required: true })
  transactionId: string;

  @Prop({ required: true })
  username: string;

  @Prop({ required: true })
  agent_username: string;

  @Prop({ type: Object, required: false })
  betInfo: Record<string, unknown>;

  @Prop({ required: true })
  status: string;

  @Prop({ type: [String], default: [] })
  transactionIds: string[];
}

export const BetLogSchema = SchemaFactory.createForClass(BetLog);
