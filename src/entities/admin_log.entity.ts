import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import {
  AdminLogType,
  AdminRole,
  ApiType,
  Provider,
} from 'src/utils/enums';
import { IAgentRefer } from './admin.entity';

@Schema({ _id: false })
export class IAdmin {
  @Prop({ required: true })
  role: AdminRole;

  @Prop({ required: true })
  username: string

  @Prop({ required: false })
  refer: IAgentRefer;
}

@Schema({ timestamps: true, collection: 'admin_logs', versionKey: false })
export class AdminLog {
  @Prop({ required: true })
  user: IAdmin;

  @Prop({ enum: AdminLogType, required: true })
  type: AdminLogType;

  @Prop({ required: true })
  description: string;
}

export const AdminLogSchema =
  SchemaFactory.createForClass(AdminLog);
