import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { Provider } from "src/utils/enums";

@Schema({ _id: false })
class IBalance {
    @Prop({required: true})
    type: string;

    @Prop({required: true})
    balance: number;
}

@Schema({ timestamps: true, collection: 'provider_accounts' })
export class ProviderAccount {
    @Prop({ required: true })
    provider: Provider;

    @Prop({ required: true })
    id: number;

    @Prop({ required: false })
    username: string;

    @Prop({ required: false })
    nickame: string;

    @Prop({ required: true })
    balance: number;

    @Prop({ required: true, default: [] })
    balances: IBalance[];

    @Prop({ required: true })
    commission: number;

    @Prop({ default: 0 })
    free: number;
}

export const ProviderAccountSchema = SchemaFactory.createForClass(ProviderAccount);