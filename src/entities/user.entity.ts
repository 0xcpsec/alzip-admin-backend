import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { UserStatus } from "src/utils/enums";

@Schema({ _id: false })
export class IUserIds {
    @Prop({ required: false })
    pbetsw: string;
}

@Schema({ _id: false })
export class IUserOnline {
    @Prop({ default: false })
    honor: boolean;
}

@Schema({ _id: false })
export class IUserBetCheck {
    @Prop({ required: true, default: false })
    live: boolean;

    @Prop({ required: true, default: false })
    slot: boolean;
}

export class IUserRefer {
    @Prop({ required: false })
    agent8: string;
    
    @Prop({ required: false })
    agent7: string;
    
    @Prop({ required: false })
    agent6: string;
    
    @Prop({ required: false })
    agent5: string;
    
    @Prop({ required: false })
    agent4: string;
    
    @Prop({ required: false })
    agent3: string;
}

@Schema({ timestamps: true, collection: 'users', versionKey: false })
export class User {
    @Prop({ required: true, select: false })
    ids: IUserIds;

    @Prop({ required: true })
    agent_username: string;

    @Prop({ required: true })
    refer: IUserRefer;

    @Prop({ required: true })
    username: string;

    @Prop({ required: false })
    nickname: string;

    // @Prop({ required: true })
    // country: string;

    // @Prop({ required: true })
    // currency_code: string;

    // @Prop({ required: false })
    // token: string;

    @Prop({ required: true, default: 0 })
    balance: number;

    @Prop({ required: false })
    last_access_at: Date;

    // @Prop({ default: new IUserBetCheck() })
    // bet_check: IUserBetCheck;

    @Prop({ default: 0 })
    today_bet: number;

    @Prop({ default: 0 })
    month_bet: number;

    @Prop({ default: 0 })
    total_bet: number;

    @Prop({ default: 0 })
    today_win: number;

    @Prop({ default: 0 })
    month_win: number;

    @Prop({ default: 0 })
    total_win: number;

    @Prop({ default: new IUserOnline(), select: false })
    online: IUserOnline;

    @Prop({ default: UserStatus.ACTIVE })
    status: UserStatus;

    @Prop({ type: String, default: "" })
    memo: string
}

export const UserSchema = SchemaFactory.createForClass(User);