import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IAgentVendor } from "./admin.entity";

@Schema({ versionKey: false, collection: 'settings' })
export class Setting {
    @Prop({ required: true, default: [] as IAgentVendor[] })
    default_vendors: IAgentVendor[];

    @Prop({ required: true, default: [] })
    admin_ips: string[];
}

export const SettingSchema = SchemaFactory.createForClass(Setting);