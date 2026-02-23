import { Module } from '@nestjs/common';
import { AgentService } from './agent.service';
import { AgentController } from './agent.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { AdminSchema } from 'src/entities';
import { AuthenticationModule } from '../authentication/authentication.module';
import { AdminLogModule } from '../admin_log/admin_log.module';
import { SettingModule } from '../setting/setting.module';
import { AgentFinanceModule } from '../agent_finance/agent_finance.module';
@Module({
  imports:[
    MongooseModule.forFeature([
      { name: "Admin", schema: AdminSchema }
    ]),
    AgentFinanceModule,
    AuthenticationModule,
    AdminLogModule,
    SettingModule,
  ],
  controllers: [AgentController],
  providers: [AgentService],
  exports: [AgentService]
})
export class AgentModule {}
