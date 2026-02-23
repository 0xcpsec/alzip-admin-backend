import { Module } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Admin, AdminSchema, AgentDepositLog, AgentDepositLogSchema, AgentWithdrawLog, AgentWithdrawLogSchema, Inquiry, InquirySchema, Message, MessageSchema, Statistics, StatisticsSchema, User, UserSchema, UserTransaction, UserTransactionSchema } from 'src/entities';
import { AuthenticationModule } from '../authentication/authentication.module';
import { StatisticsModule } from '../statistics/statistics.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Admin.name, schema: AdminSchema },
      { name: User.name, schema: UserSchema },
      { name: AgentDepositLog.name, schema: AgentDepositLogSchema },
      { name: UserTransaction.name, schema: UserTransactionSchema },
      { name: Statistics.name, schema: StatisticsSchema },
      { name: AgentDepositLog.name, schema: AgentDepositLogSchema },
      { name: AgentWithdrawLog.name, schema: AgentWithdrawLogSchema },
      { name: Inquiry.name, schema: InquirySchema },
      { name: Message.name, schema: MessageSchema },
    ]),
    AuthenticationModule,
    StatisticsModule
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService]
})
export class DashboardModule {}
