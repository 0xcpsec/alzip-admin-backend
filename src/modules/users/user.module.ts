import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { AdminSchema, UserSchema } from 'src/entities';
import { TransactionModule } from '../transaction/transaction.module';
import { AdminLogModule } from '../admin_log/admin_log.module';
import { AgentFinanceModule } from '../agent_finance/agent_finance.module';

@Module({
  imports:[
    MongooseModule.forFeature([
      { name: "User", schema: UserSchema },
      { name: "Admin", schema: AdminSchema }
    ]),
    AgentFinanceModule,
    TransactionModule,
    AdminLogModule,
  ],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService]
})
export class UserModule {}
