import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as crypto from 'crypto';
import { User, Admin, BetLog, UserTransaction } from 'src/entities';
import { ErrorCode } from 'src/utils/errorcode';
import { Provider, UserTransactionType } from 'src/utils/enums';
import { SeamlessWalletService } from '../seamless_wallet/seamless_wallet.service';

export interface IUserInfo {
  username: string;
  nickname?: string;
  balance?: number;
  agent_username?: string;
  [key: string]: any;
}

@Injectable()
export class ProviderPBetSWService {
  private readonly logger = new Logger(ProviderPBetSWService.name);
  private readonly companyKey: string;
  private readonly apiEndpoint: string;

  constructor(
    @InjectModel('User') private userModel: Model<User>,
    @InjectModel(Admin.name) private adminModel: Model<Admin>,
    @InjectModel(BetLog.name) private betLogModel: Model<BetLog>,
    @InjectModel(UserTransaction.name) private userTransactionModel: Model<UserTransaction>,
    private configService: ConfigService,
    private seamlessWallet: SeamlessWalletService,
  ) {
    this.companyKey = this.configService.get<string>('PBETSW_COMPANY_KEY', '504265745357');
    this.apiEndpoint = this.configService.get<string>('PBETSW_API_ENDPOINT', 'http://localhost:8080');
  }

  /**
   * Resolves agent endpoint URL and credentials from user token.
   * Returns null if token is invalid or user's agent has no API endpoint URL.
   */
  private async resolveContextFromToken(
    token: string,
  ): Promise<
    | { agentEndpointUrl: string; companyKey: string; username: string; agent_username?: string }
    | { error: 'invalid_token' | 'no_agent' | 'no_endpoint'; username?: string }
  > {
    const user = await this.parseUserToken(token);
    if (!user) {
      this.logger.warn('resolveContextFromToken failed: invalid_token');
      return { error: 'invalid_token' };
    }
    if (!user.agent_username) {
      this.logger.warn(
        `resolveContextFromToken failed: no_agent (username=${user.username})`,
      );
      return { error: 'no_agent', username: user.username };
    }
    const agent = await this.adminModel
      .findOne({ username: user.agent_username })
      .select('agent_api_endpoint_url')
      .lean();
    if (!agent?.agent_api_endpoint_url) {
      this.logger.warn(
        `resolveContextFromToken failed: no_endpoint (username=${user.username}, agent=${user.agent_username})`,
      );
      return { error: 'no_endpoint', username: user.username };
    }
    this.logger.debug(
      `resolveContextFromToken ok: username=${user.username} agent=${user.agent_username}`,
    );
    return {
      agentEndpointUrl: agent.agent_api_endpoint_url,
      companyKey: this.companyKey,
      username: user.username,
      agent_username: user.agent_username,
    };
  }

  private async requireContext(
    token: string,
  ): Promise<{ agentEndpointUrl: string; companyKey: string; username: string; agent_username?: string }> {
    const result = await this.resolveContextFromToken(token);
    if ('error' in result) {
      const messages: Record<string, string> = {
        invalid_token: 'Invalid or expired token',
        no_agent: `User "${result.username ?? '?'}" has no agent (agent_username) assigned`,
        no_endpoint: `Agent for user "${result.username ?? '?'}" has no API endpoint URL configured`,
      };
      const msg = messages[result.error];
      this.logger.warn(`requireContext rejected: ${result.error} -> ${msg}`);
      throw new HttpException(
        { message: msg },
        HttpStatus.BAD_REQUEST,
      );
    }
    return result;
  }

  /**
   * Generates a signed user token containing username and vendor.
   */
  generateUserToken(username: string, vendor: string): string {
    const payload = {
      username,
      vendor,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour
    };
    const payloadStr = JSON.stringify(payload);
    const payloadB64 = Buffer.from(payloadStr, 'utf8').toString('base64url');
    const signature = crypto
      .createHmac('sha256', this.companyKey)
      .update(payloadB64)
      .digest('base64url');
    return `${payloadB64}.${signature}`;
  }

  /**
   * getGameUrl(username, vendor, game_id) - game_id is not used.
   * Returns URL composed by API_ENDPOINT and the user token.
   */
  async getGameUrl(
    username: string,
    _nickname: string,
    _game_id: string,
    vendor: string,
    _ip?: string,
    _platform?: string,
  ): Promise<{ success: boolean; code?: number; link?: string }> {
    try {
      const token = this.generateUserToken(username, vendor);
      const url = `${this.apiEndpoint}?token=${encodeURIComponent(token)}`;
      this.logger.log(`getGameUrl success: username=${username} vendor=${vendor}`);
      return {
        success: true,
        code: 0,
        link: url,
      };
    } catch (err) {
      this.logger.error(
        `getGameUrl failed: username=${username} vendor=${vendor} - ${err instanceof Error ? err.message : String(err)}`,
      );
      return {
        success: false,
        code: ErrorCode.GET_GAME_URL_FAILED,
      };
    }
  }

  /**
   * Analyses the user token: gets username from token and returns all user info.
   */
  async parseUserToken(token: string): Promise<IUserInfo | null> {
    try {
      const parts = token?.split('.');
      if (!parts || parts.length !== 2) {
        const received =
          token == null
            ? 'missing'
            : typeof token !== 'string'
              ? `type=${typeof token}`
              : token === ''
                ? 'empty'
                : `length=${token.length} parts=${parts?.length ?? 0}`;
        this.logger.warn(
          `parseUserToken: bad format (expected 2 parts), received: ${received}`,
        );
        return null;
      }
      const [payloadB64, signature] = parts;
      const expectedSig = crypto
        .createHmac('sha256', this.companyKey)
        .update(payloadB64)
        .digest('base64url');
      if (signature !== expectedSig) {
        this.logger.warn('parseUserToken: invalid signature');
        return null;
      }
      const payloadStr = Buffer.from(payloadB64, 'base64url').toString('utf8');
      const payload = JSON.parse(payloadStr) as {
        username: string;
        vendor: string;
        iat: number;
        exp: number;
      };
      const now = Math.floor(Date.now() / 1000);
      if (payload.exp != null && payload.exp < now) {
        this.logger.warn(
          `parseUserToken: token expired (exp=${payload.exp}, now=${now}, username=${payload.username})`,
        );
        return null;
      }
      const user = await this.userModel
        .findOne({ username: payload.username })
        .select('+ids')
        .lean();
      if (!user) {
        this.logger.debug(
          `parseUserToken: user not in DB, returning payload only (username=${payload.username})`,
        );
        return {
          username: payload.username,
          vendor: payload.vendor,
        };
      }
      return {
        username: user.username,
        nickname: user.nickname,
        balance: user.balance,
        agent_username: user.agent_username,
        refer: user.refer,
        last_access_at: user.last_access_at,
        status: user.status,
        ids: user.ids,
      } as IUserInfo;
    } catch (err) {
      this.logger.warn(
        `parseUserToken: parse error - ${err instanceof Error ? err.message : String(err)}`,
      );
      return null;
    }
  }

  /** Seamless Wallet: get balance. */
  async getBalance(
    token: string,
    productType: number,
    gameType: number,
    gpid?: number,
  ): Promise<Record<string, unknown>> {
    const ctx = await this.requireContext(token);
    this.logger.log(
      `GetBalance request: username=${ctx.username} productType=${productType} gameType=${gameType} gpid=${gpid ?? 'n/a'}`,
    );
    try {
      const result = await this.seamlessWallet.getBalance(
        ctx.agentEndpointUrl,
        ctx.companyKey,
        ctx.username,
        productType,
        gameType,
        gpid,
      );
      this.logger.log(`GetBalance response: username=${ctx.username} result=${JSON.stringify(result)}`);
      return result;
    } catch (err) {
      this.logger.error(
        `GetBalance failed: username=${ctx.username} - ${err instanceof Error ? err.message : String(err)}`,
      );
      throw err;
    }
  }

  /** Seamless Wallet: deduct. */
  async deduct(
    token: string,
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
    betInfo?: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const ctx = await this.requireContext(token);
    const agent_username = ctx.agent_username ?? '';
    this.logger.log(
      `Deduct request: username=${ctx.username} amount=${amount} transferCode=${transferCode} transactionId=${transactionId} productType=${productType} gameType=${gameType}`,
    );

    // Store bet_log with status 'waiting' before calling deduct
    await this.betLogModel.create({
      transactionId,
      username: ctx.username,
      agent_username,
      betInfo: betInfo ?? {},
      status: 'waiting',
      transactionIds: [],
    });

    try {
      const result = await this.seamlessWallet.deduct(
        ctx.agentEndpointUrl,
        ctx.companyKey,
        ctx.username,
        amount,
        transferCode,
        transactionId,
        betTime,
        productType,
        gameType,
        gameRoundId,
        gamePeriodId,
        orderDetail,
        playerIp,
        gameTypeName,
        newGameType,
        gameId,
        gpid,
        extraInfo,
        seamlessGameExtraInfo,
      );
      this.logger.log(
        `Deduct response: username=${ctx.username} transferCode=${transferCode} result=${JSON.stringify(result)}`,
      );

      // Success: store deduct in user_transactions, update bet_log to 'running' and add transaction id
      const user = await this.userModel
        .findOne({ username: ctx.username })
        .select('+ids nickname refer balance')
        .lean();
      const beforeBalance = result.Balance as number + amount; 
      const deductTransaction = await this.userTransactionModel.create({
        provider: Provider.PBetSW,
        id: transactionId,
        type: UserTransactionType.Bet,
        amount,
        before: beforeBalance,
        status: 'success',
        details: {
          id: transactionId,
          round: "fffff", // gameRoundId ?? transferCode,
          title: orderDetail,
          vendor: 'pbetsw',
        },
        processed_at: new Date(),
        user: {
          username: ctx.username,
          nickname: user?.nickname ?? ctx.username,
          ids: user?.ids ?? { pbetsw: '' },
          refer: user?.refer ?? ({} as any),
        },
        agent_username,
      });
      const deductId = (deductTransaction as any)._id?.toString?.() ?? transactionId;

      await this.betLogModel.updateOne(
        { transactionId, username: ctx.username },
        { $set: { status: 'running' }, $push: { transactionIds: deductId } },
      );

      return result;
    } catch (err) {
      this.logger.error(
        `Deduct failed: username=${ctx.username} transferCode=${transferCode} - ${err instanceof Error ? err.message : String(err)}`,
      );
      // Failure: update bet_log status to 'void'
      await this.betLogModel.updateOne(
        { transactionId, username: ctx.username },
        { $set: { status: 'void' } },
      );
      throw err;
    }
  }

  /** Seamless Wallet: settle. */
  async settle(
    token: string,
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
    const ctx = await this.requireContext(token);
    this.logger.log(
      `Settle request: username=${ctx.username} transferCode=${transferCode} winLoss=${winLoss} resultType=${resultType} productType=${productType} gameType=${gameType}`,
    );
    try {
      const result = await this.seamlessWallet.settle(
        ctx.agentEndpointUrl,
        ctx.companyKey,
        ctx.username,
        transferCode,
        winLoss,
        resultType,
        resultTime,
        commissionStake,
        gameResult,
        productType,
        gameType,
        isCashOut,
        gpid,
        extraInfo,
        seamlessGameExtraInfo,
      );
      this.logger.log(
        `Settle response: username=${ctx.username} transferCode=${transferCode} result=${JSON.stringify(result)}`,
      );
      return result;
    } catch (err) {
      this.logger.error(
        `Settle failed: username=${ctx.username} transferCode=${transferCode} - ${err instanceof Error ? err.message : String(err)}`,
      );
      throw err;
    }
  }

  /** Seamless Wallet: rollback. */
  async rollback(
    token: string,
    transferCode: string,
    productType: number,
    gameType: number,
    gpid?: number,
    extraInfo?: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const ctx = await this.requireContext(token);
    this.logger.log(
      `Rollback request: username=${ctx.username} transferCode=${transferCode} productType=${productType} gameType=${gameType}`,
    );
    try {
      const result = await this.seamlessWallet.rollback(
        ctx.agentEndpointUrl,
        ctx.companyKey,
        ctx.username,
        transferCode,
        productType,
        gameType,
        gpid,
        extraInfo,
      );
      this.logger.log(
        `Rollback response: username=${ctx.username} transferCode=${transferCode} result=${JSON.stringify(result)}`,
      );
      return result;
    } catch (err) {
      this.logger.error(
        `Rollback failed: username=${ctx.username} transferCode=${transferCode} - ${err instanceof Error ? err.message : String(err)}`,
      );
      throw err;
    }
  }

  /** Seamless Wallet: cancel. */
  async cancel(
    token: string,
    transferCode: string,
    productType: number,
    gameType: number,
    isCancelAll: boolean,
    transactionId?: string,
    gpid?: number,
    extraInfo?: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const ctx = await this.requireContext(token);
    this.logger.log(
      `Cancel request: username=${ctx.username} transferCode=${transferCode} isCancelAll=${isCancelAll} productType=${productType} gameType=${gameType}`,
    );
    try {
      const result = await this.seamlessWallet.cancel(
        ctx.agentEndpointUrl,
        ctx.companyKey,
        ctx.username,
        transferCode,
        productType,
        gameType,
        isCancelAll,
        transactionId,
        gpid,
        extraInfo,
      );
      this.logger.log(
        `Cancel response: username=${ctx.username} transferCode=${transferCode} result=${JSON.stringify(result)}`,
      );
      return result;
    } catch (err) {
      this.logger.error(
        `Cancel failed: username=${ctx.username} transferCode=${transferCode} - ${err instanceof Error ? err.message : String(err)}`,
      );
      throw err;
    }
  }

  /** Seamless Wallet: bonus. */
  async bonus(
    token: string,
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
    const ctx = await this.requireContext(token);
    this.logger.log(
      `Bonus request: username=${ctx.username} amount=${amount} transferCode=${transferCode} transactionId=${transactionId} productType=${productType} gameType=${gameType}`,
    );
    try {
      const result = await this.seamlessWallet.bonus(
        ctx.agentEndpointUrl,
        ctx.companyKey,
        ctx.username,
        amount,
        bonusTime,
        productType,
        gameType,
        transferCode,
        transactionId,
        isGameProviderPromotion,
        newGameType,
        gameId,
        gpid,
        seamlessGameExtraInfo,
        bonusProvider,
      );
      this.logger.log(
        `Bonus response: username=${ctx.username} transferCode=${transferCode} result=${JSON.stringify(result)}`,
      );
      return result;
    } catch (err) {
      this.logger.error(
        `Bonus failed: username=${ctx.username} transferCode=${transferCode} - ${err instanceof Error ? err.message : String(err)}`,
      );
      throw err;
    }
  }

  /** Seamless Wallet: get bet status. */
  async getBetStatus(
    token: string,
    productType: number,
    gameType: number,
    transferCode: string,
    transactionId: string,
    gpid?: number,
  ): Promise<Record<string, unknown>> {
    const ctx = await this.requireContext(token);
    this.logger.log(
      `GetBetStatus request: username=${ctx.username} transferCode=${transferCode} transactionId=${transactionId} productType=${productType} gameType=${gameType}`,
    );
    try {
      const result = await this.seamlessWallet.getBetStatus(
        ctx.agentEndpointUrl,
        ctx.companyKey,
        ctx.username,
        productType,
        gameType,
        transferCode,
        transactionId,
        gpid,
      );
      this.logger.log(
        `GetBetStatus response: username=${ctx.username} transferCode=${transferCode} result=${JSON.stringify(result)}`,
      );
      return result;
    } catch (err) {
      this.logger.error(
        `GetBetStatus failed: username=${ctx.username} transferCode=${transferCode} - ${err instanceof Error ? err.message : String(err)}`,
      );
      throw err;
    }
  }
}
