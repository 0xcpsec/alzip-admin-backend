import { Injectable } from '@nestjs/common';
import axios from 'axios';

const HEADERS = { 'Content-Type': 'application/json; charset=UTF-8' };

@Injectable()
export class SeamlessWalletService {
  private baseUrl(url: string): string {
    return url.replace(/\/+$/, '') || url;
  }

  private async post(
    agentEndpointUrl: string,
    path: string,
    body: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const url = `${this.baseUrl(agentEndpointUrl)}${path.startsWith('/') ? path : `/${path}`}`;
    const { data } = await axios.post(url, body, {
      headers: HEADERS,
      timeout: 30000,
    });
    return data as Record<string, unknown>;
  }

  async getBalance(
    agentEndpointUrl: string,
    companyKey: string,
    username: string,
    productType: number,
    gameType: number,
    gpid?: number,
  ): Promise<Record<string, unknown>> {
    const body: Record<string, unknown> = {
      CompanyKey: companyKey,
      Username: username,
      ProductType: productType,
      GameType: gameType,
    };
    if (gpid !== undefined) body.Gpid = gpid;
    return this.post(agentEndpointUrl, '/GetBalance', body);
  }

  async deduct(
    agentEndpointUrl: string,
    companyKey: string,
    username: string,
    amount: number,
    transferCode: string,
    transactionId: string,
    betTime: string,
    productType: number,
    gameType: number,
    gameRoundId?: string,
    gamePeriodId?: string,
    orderDetail?: string,
    playerIp?: string,
    gameTypeName?: string,
    newGameType?: number,
    gameId?: number,
    gpid?: number,
    extraInfo?: Record<string, unknown>,
    seamlessGameExtraInfo?: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const body: Record<string, unknown> = {
      CompanyKey: companyKey,
      Username: username,
      Amount: amount,
      TransferCode: transferCode,
      TransactionId: transactionId,
      BetTime: betTime,
      ProductType: productType,
      GameType: gameType,
    };
    if (gameRoundId !== undefined) body.GameRoundId = gameRoundId;
    if (gamePeriodId !== undefined) body.GamePeriodId = gamePeriodId;
    if (orderDetail !== undefined) body.OrderDetail = orderDetail;
    if (playerIp !== undefined) body.PlayerIp = playerIp;
    if (gameTypeName !== undefined) body.GameTypeName = gameTypeName;
    if (newGameType !== undefined) body.NewGameType = newGameType;
    if (gameId !== undefined) body.GameId = gameId;
    if (gpid !== undefined) body.Gpid = gpid;
    if (extraInfo !== undefined) body.ExtraInfo = extraInfo;
    if (seamlessGameExtraInfo !== undefined) body.SeamlessGameExtraInfo = seamlessGameExtraInfo;
    return this.post(agentEndpointUrl, '/Deduct', body);
  }

  async settle(
    agentEndpointUrl: string,
    companyKey: string,
    username: string,
    transferCode: string,
    winLoss: number,
    resultType: number,
    resultTime: string,
    commissionStake: number,
    gameResult: string,
    productType: number,
    gameType: number,
    isCashOut: boolean,
    gpid?: number,
    extraInfo?: Record<string, unknown>,
    seamlessGameExtraInfo?: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const body: Record<string, unknown> = {
      CompanyKey: companyKey,
      Username: username,
      TransferCode: transferCode,
      WinLoss: winLoss,
      ResultType: resultType,
      ResultTime: resultTime,
      CommissionStake: commissionStake,
      GameResult: gameResult,
      ProductType: productType,
      GameType: gameType,
      IsCashOut: isCashOut,
    };
    if (gpid !== undefined) body.Gpid = gpid;
    if (extraInfo !== undefined) body.ExtraInfo = extraInfo;
    if (seamlessGameExtraInfo !== undefined) body.SeamlessGameExtraInfo = seamlessGameExtraInfo;
    return this.post(agentEndpointUrl, '/Settle', body);
  }

  async rollback(
    agentEndpointUrl: string,
    companyKey: string,
    username: string,
    transferCode: string,
    productType: number,
    gameType: number,
    gpid?: number,
    extraInfo?: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const body: Record<string, unknown> = {
      CompanyKey: companyKey,
      Username: username,
      TransferCode: transferCode,
      ProductType: productType,
      GameType: gameType,
    };
    if (gpid !== undefined) body.Gpid = gpid;
    if (extraInfo !== undefined) body.ExtraInfo = extraInfo;
    return this.post(agentEndpointUrl, '/Rollback', body);
  }

  async cancel(
    agentEndpointUrl: string,
    companyKey: string,
    username: string,
    transferCode: string,
    productType: number,
    gameType: number,
    isCancelAll: boolean,
    transactionId?: string,
    gpid?: number,
    extraInfo?: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const body: Record<string, unknown> = {
      CompanyKey: companyKey,
      Username: username,
      TransferCode: transferCode,
      ProductType: productType,
      GameType: gameType,
      IsCancelAll: isCancelAll,
    };
    if (transactionId !== undefined) body.TransactionId = transactionId;
    if (gpid !== undefined) body.Gpid = gpid;
    if (extraInfo !== undefined) body.ExtraInfo = extraInfo;
    return this.post(agentEndpointUrl, '/Cancel', body);
  }

  async bonus(
    agentEndpointUrl: string,
    companyKey: string,
    username: string,
    amount: number,
    bonusTime: string,
    productType: number,
    gameType: number,
    transferCode: string,
    transactionId: string,
    isGameProviderPromotion?: boolean,
    newGameType?: number,
    gameId?: number,
    gpid?: number,
    seamlessGameExtraInfo?: Record<string, unknown>,
    bonusProvider?: string,
  ): Promise<Record<string, unknown>> {
    const body: Record<string, unknown> = {
      CompanyKey: companyKey,
      Username: username,
      Amount: amount,
      BonusTime: bonusTime,
      ProductType: productType,
      GameType: gameType,
      TransferCode: transferCode,
      TransactionId: transactionId,
    };
    if (isGameProviderPromotion !== undefined) body.IsGameProviderPromotion = isGameProviderPromotion;
    if (newGameType !== undefined) body.NewGameType = newGameType;
    if (gameId !== undefined) body.GameId = gameId;
    if (gpid !== undefined) body.Gpid = gpid;
    if (seamlessGameExtraInfo !== undefined) body.SeamlessGameExtraInfo = seamlessGameExtraInfo;
    if (bonusProvider !== undefined) body.BonusProvider = bonusProvider;
    return this.post(agentEndpointUrl, '/Bonus', body);
  }

  async getBetStatus(
    agentEndpointUrl: string,
    companyKey: string,
    username: string,
    productType: number,
    gameType: number,
    transferCode: string,
    transactionId: string,
    gpid?: number,
  ): Promise<Record<string, unknown>> {
    const body: Record<string, unknown> = {
      CompanyKey: companyKey,
      Username: username,
      ProductType: productType,
      GameType: gameType,
      TransferCode: transferCode,
      TransactionId: transactionId,
    };
    if (gpid !== undefined) body.Gpid = gpid;
    return this.post(agentEndpointUrl, '/GetBetStatus', body);
  }
}
