import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProviderPBetSWService } from './provider_pbetsw.service';
import { ProviderPBetSWController } from './provider_pbetsw.controller';
import { UserSchema, Admin, AdminSchema, BetLog, BetLogSchema, UserTransaction, UserTransactionSchema } from 'src/entities';
import { SeamlessWalletModule } from '../seamless_wallet/seamless_wallet.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'User', schema: UserSchema },
      { name: Admin.name, schema: AdminSchema },
      { name: BetLog.name, schema: BetLogSchema },
      { name: UserTransaction.name, schema: UserTransactionSchema },
    ]),
    SeamlessWalletModule,
  ],
  providers: [ProviderPBetSWService],
  exports: [ProviderPBetSWService],
  controllers: [ProviderPBetSWController],
})
export class ProviderPBetSWModule {}
