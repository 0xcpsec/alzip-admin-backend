import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { Provider } from "src/utils/enums";

@Schema({ _id: false })
export class IGameLangs {
    @Prop({ required: true })
    ko: string;
}

@Schema({ timestamps: true, collection: 'games' })
export class Game {
    @Prop({ required: true })
    title: string;
    
    @Prop({ required: true })
    type: string;
    
    @Prop({ required: true })
    id: string;
    
    @Prop({ required: true })
    vendor: string;
    
    @Prop({ required: false })
    thumbnail: string;

    @Prop({ required: true, default: 0 })
    rank: number;

    @Prop({ required: false })
    langs: IGameLangs;

    @Prop({ required: false })
    game_provider: string;

    @Prop({ required: true, select: false })
    provider: Provider;

    @Prop({ default: true })
    active: boolean;
}

export const GameSchema = SchemaFactory.createForClass(Game);