import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { AdminRole, InquityType } from "src/utils/enums";

@Schema({ _id: false })
class IAgent {
    @Prop({ required: true })
    username: string;

    @Prop({ required: true })
    role: AdminRole;
}

@Schema({ timestamps: true, collection: 'messages' })
export class Message {
    @Prop({ required: true })
    agent: IAgent;

    @Prop({ required: true })
    title: string;
    
    @Prop({ required: true })
    content: string;

    @Prop({ required: true, default: false })
    isread: boolean;

    @Prop({ required: true, default: false })
    isdeleted: boolean;
}

export const MessageSchema = SchemaFactory.createForClass(Message);