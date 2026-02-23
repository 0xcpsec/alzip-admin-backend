import { Module } from '@nestjs/common';
import { TransactionService } from './transaction.service';
import { TransactionController } from './transaction.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { UserTransactionSchema, BetLog, BetLogSchema } from 'src/entities';

@Module({
  imports:[
    MongooseModule.forFeature([
      { name: "UserTransaction", schema: UserTransactionSchema },
      { name: BetLog.name, schema: BetLogSchema },
    ]),
  ],
  controllers: [TransactionController],
  providers: [TransactionService],
  exports: [TransactionService]
})
export class TransactionModule {}
