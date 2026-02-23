import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"

@Schema({ timestamps: true, collection: 'loginx_vendors' })
export class LoginxVendor {
    @Prop({ required: true })
    name: string;
}

export const LoginxVendorSchema = SchemaFactory.createForClass(LoginxVendor);