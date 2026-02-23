import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { TemplateType } from "src/utils/enums";

@Schema({ timestamps: true, collection: 'templates' })
export class Template {
    @Prop({ required: true })
    type: TemplateType;
    
    @Prop({ required: true })
    title: string;
    
    @Prop({ required: true })
    content: string;
}

export const TemplateSchema = SchemaFactory.createForClass(Template);