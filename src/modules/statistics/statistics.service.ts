import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Cron } from '@nestjs/schedule';
import * as moment from 'moment-timezone';
import { Model } from 'mongoose';
import { SearchStatisticsDTO } from 'src/dto';
import { Admin, AgentDepositLog, AgentWithdrawLog, Statistics, User, UserTransaction } from 'src/entities';
import { UserPayload } from 'src/security/payload/user.payload';
import { AdminRole, AgentDepositStatus, AgentWithdrawStatus, StatisticsType } from 'src/utils/enums';
import { getStartOfMonth, getStartOfToday } from 'src/utils/general';

@Injectable()
export class StatisticsService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Admin.name) private adminModel: Model<Admin>,
    @InjectModel(AgentDepositLog.name) private depositModel: Model<AgentDepositLog>,
    @InjectModel(AgentWithdrawLog.name) private withdrawModel: Model<AgentWithdrawLog>,
    @InjectModel(UserTransaction.name) private userTransactionModel: Model<UserTransaction>,
    @InjectModel(Statistics.name) private statisticsModel: Model<Statistics>
  ) {
    // this.calcDailyStatistics()
    // this.handleCron()
  }

  @Cron('0 0 0 * * *', {
    // every day
    timeZone: 'Asia/Seoul',
  })
  async handleCron() {
    await this.formatTodayInfo();
    await this.calcDailyStatistics();
    if (moment().startOf('day').date() == 1) await this.calcMonthlyStatistics();
  }

  async calcDailyStatistics() {
    const end = getStartOfToday();
    const start = getStartOfToday(-1);
    start.setDate(end.getDate() - 1);

    const agents = await this.adminModel.find({});
    for (let i = 0; i < agents.length; i++) {
      const statistics = await this.getTodayStatistics(agents[i], start, end);
      await statistics.save();
    }
    const dblimitTime = new Date(end);
    dblimitTime.setDate(end.getDate() - 7); // remove old transactions, 7 days ago
    await this.userTransactionModel.deleteMany({
      processed_at: { $lt: dblimitTime },
    });
  }

  async formatTodayInfo() {
    try {
      await this.adminModel.updateMany({},
        {
          $set: {
            today_deposit: 0,
            today_withdraw: 0,
            today_bet: 0,
            today_win: 0,
          },
        },
      );
    } catch(error: any) {
      console.log("1111111111", error);
      throw error;
    }

    try{
      await this.userModel.updateMany({},
        {
          $set: {
            today_bet: 0,
            today_win: 0,
          },
        },
      );
    } catch(error: any) {
      console.log("222222222", error);
      throw error;
    }
  }

  async calcMonthlyStatistics() {
    moment.tz.setDefault('Asia/Seoul');
    const end = moment().startOf('month').toDate();
    const start = new Date(end);
    start.setMonth(end.getMonth() - 1);

    const agents = await this.adminModel.find({});
    for (let i = 0; i < agents.length; i++) {
      const statistics = new this.statisticsModel();
      statistics.type = StatisticsType.Monthly;
      const monthlyStatistics = await this.getStatisticsPeriod(agents[i], start, end);
      statistics.agent_username = agents[i].username;
      statistics.role = agents[i].role;
      statistics.new_agent = monthlyStatistics.new_agent;        
      statistics.new_user = monthlyStatistics.new_user;
      statistics.bet = monthlyStatistics.bet;
      statistics.win = monthlyStatistics.win;
      statistics.profit = monthlyStatistics.profit
      statistics.my_deposit = monthlyStatistics.my_deposit;
      statistics.my_withdraw = monthlyStatistics.my_withdraw;
      statistics.child_deposit = monthlyStatistics.child_deposit;
      statistics.child_withdraw = monthlyStatistics.child_withdraw;
      statistics.date = start;
      await statistics.save();
    }
    await this.adminModel.updateMany(
      {},
      {
        $set: {
          month_deposit: 0,
          month_withdraw: 0,
          month_bet: 0,
          month_win: 0,
        },
      },
    );
    await this.userModel.updateMany(
      {},
      {
        $set: {
          month_bet: 0,
          month_win: 0,
        },
      },
    );
  }

  async getNewAgentCount(agent: Admin, start: Date, end: Date) {
    let query: any = { createdAt: { $gte: start, $lt: end } };
    if (agent.role < AdminRole.Admin)
      query[`refer.agent${agent.role}`] = agent.username;
    return await this.adminModel.countDocuments(query);
  }

  async getNewUserCount(agent: Admin, start: Date, end: Date) {
    let query: any = { createdAt: { $gte: start, $lt: end } };
    if (agent.role < AdminRole.Admin)
      query[`refer.agent${agent.role}`] = agent.username;
    return await this.userModel.countDocuments(query);
  }

  async getStatisticsPeriod(agent: Admin, start: Date, end: Date) {
    let query: any = {
      agent_username: agent.username,
      type: StatisticsType.Daily,
      date: { $gte: start, $lt: end },
    }
    if(!!start || !!end) query.date = {} as any;
    if(!!start) query.date['$gte'] = start;
    if(!!end) query.date['$lt'] = end;
    const dailyStatisticsList = await this.statisticsModel.aggregate([
      {
        $match: query
      },
      {
        $group: {
          _id: null,
          new_agent: { $sum: '$new_agent' },
          new_user: { $sum: '$new_user' },
          deposit: { $sum: '$deposit' },
          bet: { $sum: '$bet' },
          win: { $sum: '$win' },
          profit: { $sum: '$profit' },
          my_deposit: { $sum: '$my_deposit' },
          my_withdraw: { $sum: '$my_withdraw' },
          child_deposit: { $sum: '$child_deposit' },
          child_withdraw: { $sum: '$child_withdraw' },
        },
      },
    ]);

    const statistics = new this.statisticsModel({
      type: StatisticsType.Daily,
      agent_username: agent.username,
      role: agent.role,
      new_agent: dailyStatisticsList.length > 0 ? dailyStatisticsList[0].new_agent : 0,
      new_user: dailyStatisticsList.length > 0 ? dailyStatisticsList[0].new_user : 0,
      bet: dailyStatisticsList.length > 0 ? dailyStatisticsList[0].bet : 0,
      win: dailyStatisticsList.length > 0 ? dailyStatisticsList[0].win : 0,
      profit: dailyStatisticsList.length > 0 ? dailyStatisticsList[0].profit : 0,
      my_deposit: dailyStatisticsList.length > 0 ? dailyStatisticsList[0].my_deposit : 0,
      my_withdraw: dailyStatisticsList.length > 0 ? dailyStatisticsList[0].my_withdraw : 0,
      child_deposit: dailyStatisticsList.length > 0 ? dailyStatisticsList[0].child_deposit : 0,
      child_withdraw: dailyStatisticsList.length > 0 ? dailyStatisticsList[0].child_withdraw : 0,
      date: start
    })
    if(start <= new Date() && end > new Date()) return this.addTodayStatistics(agent, statistics);
    else return statistics;
  }

  async getTodayStatistics(agent: Admin, start: Date, end: Date) {
    const statistics = new this.statisticsModel();
    statistics.type = StatisticsType.Daily;
    statistics.agent_username = agent.username;
    statistics.role = agent.role;
    statistics.new_agent = await this.getNewAgentCount(agent, start, end);
    statistics.new_user = await this.getNewUserCount(agent, start, end);
    statistics.date = start;
    const todayCainoBetWin = await this.getTodayCasinoBetWin(agent, start, end);
    const todayAgentProfit = await this.getTodayAgentProfit(agent, start, end);
    statistics.bet = todayCainoBetWin.bet;
    statistics.win = todayCainoBetWin.win;
    statistics.profit = todayAgentProfit;
    const myFinance = await this.getTodayMyFinance(agent, start, end);
    const childFinance = await this.getTodayChildFinance(agent, start, end);
    statistics.my_deposit = myFinance.deposit;
    statistics.my_withdraw = myFinance.withdraw;
    statistics.child_deposit = childFinance.deposit;
    statistics.child_withdraw = childFinance.withdraw;
    return statistics;
  }

  async addTodayStatistics(agent, statistics: Statistics) {
    const todayStatistics = await this.getTodayStatistics(agent, getStartOfToday(), getStartOfToday(1));
    return new this.statisticsModel({
      type: StatisticsType.Daily,
      agent_username: agent.username,
      role: agent.role,
      new_agent: statistics.new_agent + todayStatistics.new_agent,
      new_user: statistics.new_user + todayStatistics.new_user,
      bet: statistics.bet + todayStatistics.bet,
      win: statistics.win + todayStatistics.win,
      profit: statistics.profit + todayStatistics.profit,
      my_deposit: statistics.my_deposit + todayStatistics.my_deposit,
      my_withdraw: statistics.my_withdraw + todayStatistics.my_withdraw,
      child_deposit: statistics.child_deposit + todayStatistics.child_deposit,
      child_withdraw: statistics.child_withdraw + todayStatistics.child_withdraw,
      date: getStartOfMonth()
    });
  }

  async getTodayCasinoBetWin(agent: Admin, start: Date, end: Date) {
    let query: any = { processed_at: { $gte: start, $lt: end } };
    if (agent.role < AdminRole.Admin) {
      query[`user.refer.agent${agent.role}`] = agent.username;
      query[`user.refer.agent${agent.role - 1}`] = null;
    }
    const betQuery = { ...query, type: 'bet' };
    const betRows = await this.userTransactionModel.aggregate([
      { $match: betQuery },
      { $group: { _id: null, sum: { $sum: '$amount' } } }
    ]);
    const winQuery = { ...query, type: 'win' };
    const winRows = await this.userTransactionModel.aggregate([
      { $match: winQuery },
      { $group: { _id: null, sum: { $sum: '$amount' } } }
    ]);
    const totalBet = betRows.length > 0 ? -betRows[0].sum : 0;
    const totalWin = winRows.length > 0 ? winRows[0].sum : 0;
    return {
      bet: totalBet,
      win: totalWin
    };
  }

  async getTodayAgentProfit(agent: Admin, start: Date, end: Date): Promise<number> {
    return 0;
  }

  async getTodayMyFinance(agent: Admin, start: Date, end: Date) {
    let query1: any = {
      username: agent.username,
      approvedAt: { $gte: start, $lt: end },
      status: AgentDepositStatus.Success,
    };
    const data = {
      deposit: 0,
      withdraw: 0
    }
    const deposits = await this.depositModel.find(query1);
    // for(let i = 0 ; i < deposits.length ; i ++) {
    //   if(deposits[i].target == AgentFinanceTarget.Alzip) data.alzip_deposit += deposits[i].cash;
    // }

    let query2: any = {
      username: agent.username,
      approvedAt: { $gte: start, $lt: end },
      status: AgentWithdrawStatus.Success,
    };
    const withdraws = await this.withdrawModel.find(query2);
    for(let i = 0 ; i < withdraws.length ; i ++) {
      data.withdraw += withdraws[i].amount;
    }
    return data;
  }

  async getTodayChildFinance(agent: Admin, start: Date, end: Date) {
    let query1: any = {
      approvedAt: { $gte: start, $lt: end },
      status: AgentDepositStatus.Success,
    };
    if (agent.role == AdminRole.Admin) query1['refer.agent8'] = null;
    else {
      query1[`refer.agent${agent.role}`] = agent.username;
      query1[`refer.agent${agent.role + 1}`] = null;
    }
    const deposits = await this.depositModel.find(query1);
    const data = {
      deposit: 0,
      withdraw: 0
    }
    // for(let i = 0 ; i < deposits.length ; i ++) {
    //   if(deposits[i].target == AgentFinanceTarget.Alzip) data.alzip_deposit += deposits[i].cash;
    // }

    let query2: any = {
      approvedAt: { $gte: start, $lt: end },
      status: AgentWithdrawStatus.Success,
    };
    if (agent.role == AdminRole.Admin) query2['refer.agent8'] = null;
    else {
      query2[`refer.agent${agent.role}`] = agent.username;
      query2[`refer.agent${agent.role + 1}`] = null;
    }
    const withdraws = await this.withdrawModel.find(query2);
    for(let i = 0 ; i < withdraws.length ; i ++) {
      data.withdraw += withdraws[i].amount;
    }
    return data;
  }

  async getStatistics(searchDTO: SearchStatisticsDTO, userpayload: UserPayload) {
    const page = searchDTO.page || 1;
    const limit = searchDTO.limit || 10;
    const query: any = {};
    query['type'] = searchDTO.type;

    if(!searchDTO.from) searchDTO.from = getStartOfMonth().getTime();
    
    if(!!searchDTO.from || !!searchDTO.to) query.date = {} as any;
    if(!!searchDTO.from) query.date['$gte'] = new Date(searchDTO.from);
    if(!!searchDTO.to) query.date['$lte'] = new Date(searchDTO.to);
    query['agent_username'] = userpayload.username;
    const statistics = await this.statisticsModel.find(query)
    .sort({ date: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

    const total = await this.statisticsModel.countDocuments(query);

    const agent = await this.adminModel.findOne({ username: userpayload.username });
    const start = !!searchDTO.from ? new Date(searchDTO.from) : null;
    const end = !!searchDTO.from ? new Date(searchDTO.from) : null;
    const sumInfo = await this.getStatisticsPeriod(agent, start, end)

    return {
      statistics: statistics,
      total: total,
      sum: sumInfo
    }
  }
}
