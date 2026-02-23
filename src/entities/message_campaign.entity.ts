import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { AdminRole, InquityType } from "src/utils/enums";

@Schema({ timestamps: true, collection: 'message_campaigns' })
export class MessageCampaign {
    @Prop({ required: true })
    title: string;
    
    @Prop({ required: true })
    content: string;
    
    @Prop({ required: true })
    count: number;
    
    @Prop({ required: true, default: 0 })
    read_count: number;

    @Prop({ required: true, default: false })
    isdeleted: boolean;
}

export const MessageCampaignSchema = SchemaFactory.createForClass(MessageCampaign);