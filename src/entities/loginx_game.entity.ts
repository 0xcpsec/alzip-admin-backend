import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { LoginxProvider } from "src/utils/enums";

@Schema({ timestamps: true, collection: 'loginx_games' })
export class LoginxGame {
    @Prop({ required: true })
    provider: LoginxProvider;

    @Prop({ required: true })
    vendorid: string;
    
    @Prop({ required: true })
    gameid: number;
    
    @Prop({ required: true })
    name: string;
    
    @Prop({ required: true })
    symbol: string;
    
    @Prop({ required: true })
    icon: string;
}

export const LoginxGameSchema = SchemaFactory.createForClass(LoginxGame);