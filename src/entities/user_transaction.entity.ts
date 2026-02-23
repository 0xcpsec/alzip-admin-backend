import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { Provider, UserTransactionType } from "src/utils/enums";
import { IUserIds, IUserRefer } from "./user.entity";

@Schema({_id: false})
class IUserTransactionDetail {
    @Prop({ required: true })
    id: string; // table id

    @Prop({ required: false })
    type: string;

    @Prop({ required: true })
    round: string;

    @Prop({ required: false })
    title: string;

    @Prop({ required: false })
    vendor: string;
}

@Schema({ _id: false })
export class IUserTransactionUser {
    @Prop({ requied: true })
    username: string;

    @Prop({ required: true })
    nickname: string;

    @Prop({ required: true })
    ids: IUserIds;

    @Prop({ required: true })
    refer: IUserRefer;
}

// @Schema({ _id: false })
// class IUserTransactionExternal {
//     @Prop({ required: false })
//     link: string;
// }

@Schema({ timestamps: true, collection: 'user_transactions' })
export class UserTransaction {
    @Prop({ required: true, select: false })
    provider: Provider;

    @Prop({ required: true })
    id: string;

    @Prop({ required: true })
    type: UserTransactionType;

    @Prop({ required: true })
    amount: number;

    @Prop({ required: true })
    before: number;

    @Prop({ required: false })
    status: string;

    @Prop({ required: false })
    details: IUserTransactionDetail;

    @Prop({ required: true })
    processed_at: Date;

    @Prop({ required: false })
    referer_id: string;

    @Prop({ required: true })
    user: IUserTransactionUser;

    @Prop({ required: true })
    agent_username: string;

    @Prop({ type: Object, required: false })
    external: any;
}

export const UserTransactionSchema = SchemaFactory.createForClass(UserTransaction);