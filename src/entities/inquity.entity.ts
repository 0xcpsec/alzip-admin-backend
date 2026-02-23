import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { AdminRole, InquiryStatus, InquityType } from "src/utils/enums";

@Schema({ _id: false })
class IAgent {
    @Prop({ required: true })
    username: string;

    @Prop({ required: true })
    role: AdminRole;
}

@Schema({ timestamps: true, collection: 'inquiries' })
export class Inquiry {
    @Prop({ required: true })
    agent: IAgent;

    @Prop({ required: true })
    title: string;
    
    @Prop({ required: true })
    type: InquityType;
    
    @Prop({ required: true })
    content: string;

    @Prop({ required: false })
    answer: string;

    @Prop({ required: true, default: InquiryStatus.Pending })
    status: InquiryStatus;
    
    @Prop({ required: true, default: false })
    isread: boolean;

    @Prop({ required: true, default: false })
    isdeleted: boolean;
}

export const InquirySchema = SchemaFactory.createForClass(Inquiry);