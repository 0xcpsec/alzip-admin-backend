import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { Provider } from "src/utils/enums";

@Schema({ timestamps: true, collection: 'lobbies' })
export class Lobby {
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

    @Prop({ required: true })
    provider: Provider;
}

export const LobbySchema = SchemaFactory.createForClass(Lobby);