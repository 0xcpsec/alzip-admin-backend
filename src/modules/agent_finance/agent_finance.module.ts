import { Module } from '@nestjs/common';
import { AgentFinanceService } from './agent_finance.service';
import { AgentFinanceController } from './agent_finance.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { AgentDepositLog, AgentDepositLogSchema, AgentMoneyLog, AgentMoneyLogSchema, AgentWithdrawLog, AgentWithdrawLogSchema } from 'src/entities';
import { Admin, AdminSchema } from 'src/entities';
import { GatewayModule } from '../socket/gateway.module';
import { AdminLogModule } from '../admin_log/admin_log.module';
import { AuthenticationModule } from '../authentication/authentication.module';
@Module({
  imports:[
    MongooseModule.forFeature([
      { name: AgentDepositLog.name, schema: AgentDepositLogSchema },
      { name: AgentWithdrawLog.name, schema: AgentWithdrawLogSchema },
      { name: AgentMoneyLog.name, schema: AgentMoneyLogSchema },
      { name: Admin.name, schema: AdminSchema }
    ]),
    AuthenticationModule,
    AdminLogModule,
    GatewayModule
  ],
  controllers: [AgentFinanceController],
  providers: [AgentFinanceService],
  exports: [AgentFinanceService]
})
export class AgentFinanceModule {}
