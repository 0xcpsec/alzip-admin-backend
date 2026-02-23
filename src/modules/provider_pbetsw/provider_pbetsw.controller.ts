import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { Public } from 'src/security/decorators/public.decorator';
import { ProviderPBetSWService } from './provider_pbetsw.service';

@Controller('pbetsw')
export class ProviderPBetSWController {
  constructor(private readonly providerPBetSWService: ProviderPBetSWService) {}

  @Public()
  @Post('GetBalance')
  async getBalance(
    @Query('token') token: string,
    @Body() body: { productType: number; gameType: number; gpid?: number },
  ) {
    return this.providerPBetSWService.getBalance(
      token,
      body.productType,
      body.gameType,
      body.gpid,
    );
  }

  @Public()
  @Post('Deduct')
  async deduct(
    @Query('token') token: string,
    @Body()
    body: {
      amount: number;
      transferCode: string;
      transactionId: string;
      betTime: string;
      productType: number;
      gameType: number;
      gameRoundId?: string;
      gamePeriodId?: string;
      orderDetail?: string;
      playerIp?: string;
      gameTypeName?: string;
      newGameType?: number;
      gameId?: number;
      gpid?: number;
      extraInfo?: Record<string, unknown>;
      seamlessGameExtraInfo?: Record<string, unknown>;
      betInfo?: Record<string, unknown>;
    },
  ) {
    return this.providerPBetSWService.deduct(
      token,
      body.amount,
      body.transferCode,
      body.transactionId,
      body.betTime,
      body.productType,
      body.gameType,
      body.gameRoundId,
      body.gamePeriodId,
      body.orderDetail,
      body.playerIp,
      body.gameTypeName,
      body.newGameType,
      body.gameId,
      body.gpid,
      body.extraInfo,
      body.seamlessGameExtraInfo,
      body.betInfo,
    );
  }

  @Public()
  @Post('Settle')
  async settle(
    @Query('token') token: string,
    @Body()
    body: {
      transferCode: string;
      winLoss: number;
      resultType: number;
      resultTime: string;
      commissionStake: number;
      gameResult: string;
      productType: number;
      gameType: number;
      isCashOut: boolean;
      gpid?: number;
      extraInfo?: Record<string, unknown>;
      seamlessGameExtraInfo?: Record<string, unknown>;
    },
  ) {
    return this.providerPBetSWService.settle(
      token,
      body.transferCode,
      body.winLoss,
      body.resultType,
      body.resultTime,
      body.commissionStake,
      body.gameResult,
      body.productType,
      body.gameType,
      body.isCashOut,
      body.gpid,
      body.extraInfo,
      body.seamlessGameExtraInfo,
    );
  }

  @Public()
  @Post('Rollback')
  async rollback(
    @Query('token') token: string,
    @Body()
    body: {
      transferCode: string;
      productType: number;
      gameType: number;
      gpid?: number;
      extraInfo?: Record<string, unknown>;
    },
  ) {
    return this.providerPBetSWService.rollback(
      token,
      body.transferCode,
      body.productType,
      body.gameType,
      body.gpid,
      body.extraInfo,
    );
  }

  @Public()
  @Post('Cancel')
  async cancel(
    @Query('token') token: string,
    @Body()
    body: {
      transferCode: string;
      productType: number;
      gameType: number;
      isCancelAll: boolean;
      transactionId?: string;
      gpid?: number;
      extraInfo?: Record<string, unknown>;
    },
  ) {
    return this.providerPBetSWService.cancel(
      token,
      body.transferCode,
      body.productType,
      body.gameType,
      body.isCancelAll,
      body.transactionId,
      body.gpid,
      body.extraInfo,
    );
  }

  @Public()
  @Post('Bonus')
  async bonus(
    @Query('token') token: string,
    @Body()
    body: {
      amount: number;
      bonusTime: string;
      productType: number;
      gameType: number;
      transferCode: string;
      transactionId: string;
      isGameProviderPromotion?: boolean;
      newGameType?: number;
      gameId?: number;
      gpid?: number;
      seamlessGameExtraInfo?: Record<string, unknown>;
      bonusProvider?: string;
    },
  ) {
    return this.providerPBetSWService.bonus(
      token,
      body.amount,
      body.bonusTime,
      body.productType,
      body.gameType,
      body.transferCode,
      body.transactionId,
      body.isGameProviderPromotion,
      body.newGameType,
      body.gameId,
      body.gpid,
      body.seamlessGameExtraInfo,
      body.bonusProvider,
    );
  }

  @Public()
  @Post('GetBetStatus')
  async getBetStatus(
    @Query('token') token: string,
    @Body()
    body: {
      productType: number;
      gameType: number;
      transferCode: string;
      transactionId: string;
      gpid?: number;
    },
  ) {
    return this.providerPBetSWService.getBetStatus(
      token,
      body.productType,
      body.gameType,
      body.transferCode,
      body.transactionId,
      body.gpid,
    );
  }
}
