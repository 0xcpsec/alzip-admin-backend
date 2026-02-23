import { Module } from '@nestjs/common';
import { SeamlessWalletService } from './seamless_wallet.service';

@Module({
  providers: [SeamlessWalletService],
  exports: [SeamlessWalletService],
})
export class SeamlessWalletModule {}
