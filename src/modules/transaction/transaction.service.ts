import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
// import { compare, hash } from 'bcrypt'
import { UserPayload } from 'src/security/payload/user.payload';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AdminRole, UserTransactionType } from 'src/utils/enums';
import { ErrorCode } from 'src/utils/errorcode';
import { UserTransaction, BetLog } from 'src/entities';
import { SearchTransactionDTO } from 'src/dto';

@Injectable()
export class TransactionService {
  constructor(
    @InjectModel('UserTransaction') private userTransactionModel: Model<UserTransaction>,
    @InjectModel(BetLog.name) private betLogModel: Model<BetLog>,
  ) {}

  async getTransactionLog(userpayload: UserPayload, searchDTO: SearchTransactionDTO) {
    if(!searchDTO.from && !searchDTO.to) {
      searchDTO.to = new Date().getTime();
      searchDTO.from = searchDTO.to - 3600 * 1000;
    } else if(!searchDTO.from) {
      searchDTO.from = searchDTO.to - 3600 * 1000;
    } else if(!searchDTO.to) {
      searchDTO.to = searchDTO.from + 3600 * 1000;
    }
    
    if (searchDTO.to - searchDTO.from > 3600 * 1000) {
      throw new HttpException(
        {
          code: ErrorCode.TRANSACTION_TIME_RANGE_OVERFLOW,
          message: 'The time range should not be longer than 1 hour.',
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    let query: any = {};
    if (userpayload.role == AdminRole.Admin) {
      if(searchDTO.provider) query.provider = searchDTO.provider;
      if(searchDTO.agent_username) query.agent_username = searchDTO.agent_username;
    } else {
      query.agent_username = userpayload.username;
    }

    if (searchDTO.search) query[`${searchDTO.search_type}`] = { $regex: searchDTO.search, $options: 'i' }
    if (searchDTO.username) query['user.username'] = searchDTO.username;
    const page = searchDTO.page || 1;
    const limit = searchDTO.limit || 100;
    query.processed_at = { $gte: new Date(searchDTO.from), $lte: new Date(searchDTO.to) };
    const transactions = userpayload.role === AdminRole.Admin ? await this.userTransactionModel.find(query).select('+provider')
      .sort({ processed_at: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
    : await this.userTransactionModel.find(query)
      .sort({ processed_at: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    const total = await this.userTransactionModel.countDocuments(query);
    return {
      total: total,
      transactions: transactions,
    };
  }

  async getBetLog(userpayload: UserPayload, searchDTO: SearchTransactionDTO) {
    if (!searchDTO.from && !searchDTO.to) {
      searchDTO.to = new Date().getTime();
      searchDTO.from = searchDTO.to - 3600 * 1000;
    } else if (!searchDTO.from) {
      searchDTO.from = searchDTO.to - 3600 * 1000;
    } else if (!searchDTO.to) {
      searchDTO.to = searchDTO.from + 3600 * 1000;
    }

    if (searchDTO.to - searchDTO.from > 3600 * 1000) {
      throw new HttpException(
        {
          code: ErrorCode.TRANSACTION_TIME_RANGE_OVERFLOW,
          message: 'The time range should not be longer than 1 hour.',
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    const query: Record<string, unknown> = {};
    if (userpayload.role === AdminRole.Admin) {
      if (searchDTO.agent_username) query.agent_username = searchDTO.agent_username;
    } else {
      query.agent_username = userpayload.username;
    }

    if (searchDTO.username) query.username = searchDTO.username;
    query.createdAt = {
      $gte: new Date(searchDTO.from),
      $lte: new Date(searchDTO.to),
    };

    const page = searchDTO.page || 1;
    const limit = searchDTO.limit || 100;

    const [bets, total] = await Promise.all([
      this.betLogModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      this.betLogModel.countDocuments(query),
    ]);

    const allTransactionIds = [
      ...new Set(bets.flatMap((b) => (b.transactionIds || []))),
    ];
    const userTransactions = await this.userTransactionModel
      .find({ _id: { $in: allTransactionIds } })
      .lean();
    const txMap = new Map(
      userTransactions.map((t) => [t._id.toString(), t]),
    );

    const betsWithTransactions = bets.map((bet) => ({
      ...bet,
      transactions: (bet.transactionIds || []).map((id) => txMap.get(id)).filter(Boolean),
    }));

    return {
      total,
      bets: betsWithTransactions,
    };
  }

  async getBetDetails(userPayload: UserPayload, roundId: string) {
    const query: any = {};
    query['details.round'] = roundId;
    const transactions = await this.userTransactionModel
      .find(query)
      .select('+provider');

    let data = null;
    if(!!transactions[0].external && !!transactions[0].external.detail && !!transactions[0].external.detail.data) {
      data = transactions[0].external.detail.data;
      if(transactions[0].external.detail.data.gameType == 'baccarat' && data.result?.player?.cards?.length === 3) {
        const lastCard = data.result.player.cards[2];
        data.result.player.cards.pop();
        data.result.player.cards.unshift(lastCard);
      }
    }

    const winTransactions = transactions.filter(
      (t) => t.type === UserTransactionType.Win,
    );
    const betTransactions = transactions.filter(
      (t) => t.type === UserTransactionType.Bet,
    );
    const relatedTransactions = [...winTransactions, ...betTransactions].map(
      (t) => {
        return {
          id: t.id,
          amount: t.amount,
          before: t.before,
          processed_at: t.processed_at,
          refer_id: t.referer_id,
          type: t.type,
        };
      },
    );

    return {
      data: data,
      processed_at: transactions[0].processed_at,
      relatedTransactions,
      user: transactions[0].user,
      agent_username: transactions[0].agent_username,
      provider: transactions[0].provider,
    };
  }
}
