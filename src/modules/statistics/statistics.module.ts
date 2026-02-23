import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Admin, AdminSchema, AgentDepositLog, AgentDepositLogSchema, AgentWithdrawLog, AgentWithdrawLogSchema, Statistics, StatisticsSchema, User, UserSchema, UserTransaction, UserTransactionSchema } from "src/entities";
import { StatisticsController } from "./statistics.controller";
import { StatisticsService } from "./statistics.service";

@Module({
    imports: [MongooseModule.forFeature([
        { name: User.name, schema: UserSchema },
        { name: Admin.name, schema: AdminSchema },
        { name: AgentDepositLog.name, schema: AgentDepositLogSchema },
        { name: AgentWithdrawLog.name, schema: AgentWithdrawLogSchema },
        { name: UserTransaction.name, schema: UserTransactionSchema },
        { name: Statistics.name, schema: StatisticsSchema }
    ])],
    controllers: [StatisticsController],
    providers: [StatisticsService],
    exports: [StatisticsService]
})
export class StatisticsModule {}