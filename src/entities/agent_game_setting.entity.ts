import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { AdminRole, Provider } from "src/utils/enums";

@Schema({ _id: false })
class IAgent {
    @Prop({ required: true })
    role: AdminRole;

    @Prop({ required: true })
    username: string;
}

@Schema({ timestamps: true, collection: 'agent_game_settings' })
export class AgentGameSetting {
    @Prop({ required: true })
    agent: IAgent;
    
    @Prop({ required: true })
    id: string;
    
    @Prop({ required: true })
    vendor: string;

    @Prop({ required: true })
    provider: Provider;

    @Prop({ default: true })
    active: boolean;

    @Prop({ required: true, default: 0 })
    max_win: number;
}

export const AgentGameSettingSchema = SchemaFactory.createForClass(AgentGameSetting);