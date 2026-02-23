import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"

@Schema({ _id: false })
class IVendorName {
    @Prop({ required: false })
    pbetsw: string;
}

@Schema({ versionKey: false, collection: 'vendors' })
export class Vendor {
    @Prop({ required: true })
    vendor: string;
    
    @Prop({ required: true })
    name: IVendorName;

    // @Prop({ required: false })
    // img: string;
}

export const VendorSchema = SchemaFactory.createForClass(Vendor);