import { Module } from '@nestjs/common';
import { GameService } from './game.service';
import { GameController } from './game.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { GameSchema, LobbySchema, VendorSchema, UserSchema, AdminSchema, AgentGameSettingSchema } from 'src/entities';
import { AdminLogModule } from '../admin_log/admin_log.module';
import { ProviderPBetSWModule } from '../provider_pbetsw/provider_pbetsw.module';
import { UserModule } from '../users/user.module';

@Module({
  imports:[
    MongooseModule.forFeature([
      { name: "Admin", schema: AdminSchema },
      { name: "User", schema: UserSchema },
      { name: "Vendor", schema: VendorSchema },
      { name: "Lobby", schema: LobbySchema },
      { name: "Game", schema: GameSchema },
      { name: "AgentGameSetting", schema: AgentGameSettingSchema },
    ]),
    ProviderPBetSWModule,
    UserModule,
    AdminLogModule
  ],
  controllers: [GameController],
  providers: [GameService]
})
export class GameModule {}
