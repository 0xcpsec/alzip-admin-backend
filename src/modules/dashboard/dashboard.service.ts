import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Admin, AgentDepositLog, AgentWithdrawLog, Inquiry, Message, Statistics, User } from 'src/entities';
import { UserPayload } from 'src/security/payload/user.payload';
import { AdminRole, AgentDepositStatus, AgentWithdrawStatus, InquiryStatus, Provider, StatisticsType } from 'src/utils/enums';
import { AuthenticationService } from '../authentication/authentication.service';
import { getStartOfMonth, getStartOfToday } from 'src/utils/general';
import { StatisticsService } from '../statistics/statistics.service';

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Admin.name) private adminModel: Model<Admin>,
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Statistics.name) private statisticModel: Model<Statistics>,
    @InjectModel(AgentDepositLog.name) private depositModel: Model<AgentDepositLog>,
    @InjectModel(AgentWithdrawLog.name) private withdrawModel: Model<AgentWithdrawLog>,
    @InjectModel(Inquiry.name) private inquiryModel: Model<Inquiry>,
    @InjectModel(Message.name) private messageModel: Model<Message>,
    private authenicationService: AuthenticationService,
    private statisticsService: StatisticsService
  ) {}

  async getInfo(userpayload: UserPayload) {
    const agent = await this.adminModel.findOne({ username: userpayload.username });
    if (userpayload.role === AdminRole.Admin) {
      const agentCounts = await this.adminModel.countDocuments({role: { $lt: AdminRole.Admin }});
      const userCounts = await this.userModel.countDocuments();
      const newUserCounts = await this.userModel.countDocuments({createdAt: {$gte: getStartOfToday()}})
      const providerAcounts = await this.authenicationService.getProviders();

      let agentsTotalMoney = 0;
      const agents = await this.adminModel.aggregate([
        {
          $match: { role: {$lt: AdminRole.Admin }},
        },
        {
          $group: { 
            _id: null, 
            money: { $sum: '$money' }
          },
        },
      ]);
      if (agents.length > 0) {
        agentsTotalMoney = agents[0].money
      }

      const statistics = await this.statisticModel.find({ agent_username: userpayload.username, date: {$gte: getStartOfToday(-5)} }).sort({date: -1});
      statistics.splice(0, 0, await this.statisticsService.getTodayStatistics(agent, getStartOfToday(), getStartOfToday(1)));
      statistics.push(await this.statisticsService.getStatisticsPeriod(agent, getStartOfMonth(0), getStartOfMonth(1)));
      statistics.push(await this.statisticsService.getStatisticsPeriod(agent, getStartOfMonth(-1), getStartOfMonth(0)));

      return {
        agentCounts,
        userCounts,
        newUserCounts: newUserCounts,
        agentsTotalMoney,
        providerAcounts,
        statistics: statistics
      };
    } else {
      const userCounts = await this.userModel.countDocuments({
        agent_username: userpayload.username,
      });

      const subAgentsQuery: any = {};
      subAgentsQuery[`refer.agent${userpayload.role}`] = userpayload.username;
      subAgentsQuery['role'] = userpayload.role - 1;

      const agentCounts = await this.adminModel.countDocuments(subAgentsQuery);

      let agentsTotalMoney = 0;
      const agents = await this.adminModel.aggregate([
        {
          $match: subAgentsQuery,
        },
        {
          $group: { 
            _id: null, 
            money: { $sum: '$money' }
          },
        },
      ]);
      if (agents.length > 0) {
        agentsTotalMoney = agents[0].money;
      }

      let usersTotalMoney = 0;
      const users = await this.userModel.aggregate([
        {
          $match: {
            agent_username: userpayload.username,
          },
        },
        {
          $group: { 
            _id: null,
          }
        },
      ]);
      if (users.length > 0) {
        
      }

      const statistics = await this.statisticModel.find({ agent_username: userpayload.username, date: {$gte: getStartOfToday(-5)} }).sort({date: -1});
      statistics.splice(0, 0, await this.statisticsService.getTodayStatistics(agent, getStartOfToday(), getStartOfToday(1)));
      statistics.push(await this.statisticsService.getStatisticsPeriod(agent, getStartOfMonth(0), getStartOfMonth(1)));
      statistics.push(await this.statisticsService.getStatisticsPeriod(agent, getStartOfMonth(-1), getStartOfMonth(0)))

      return {
        agentCounts,
        userCounts,
        agentsTotalMoney,
        usersTotalMoney,
        newUserCounts: await this.userModel.countDocuments({agent_username: userpayload.username, createdAt: {$gte: getStartOfToday()}}),
        statistics: statistics
      };
    }
  }

  async getBadgeInfo(userpayload: UserPayload) {
    if(userpayload.role == AdminRole.Admin) {
      return {
        deposit: {
          new: await this.depositModel.countDocuments({ status: AgentDepositStatus.New, role: AdminRole.Agent8 }),
          pending: await this.depositModel.countDocuments({ status: AgentDepositStatus.Pending, role: AdminRole.Agent8 }),
          finished: await this.depositModel.countDocuments({ status: {$in: [AgentDepositStatus.Success, AgentDepositStatus.Cancel]}, role: AdminRole.Agent8, processed_at: {$gte: getStartOfToday()} })
        },
        withdraw: {
          new: await this.withdrawModel.countDocuments({ status: AgentWithdrawStatus.New, role: AdminRole.Agent8 }),
          pending: await this.withdrawModel.countDocuments({ status: AgentWithdrawStatus.Pending, role: AdminRole.Agent8 }),
          finished: await this.withdrawModel.countDocuments({ status: {$in: [AgentWithdrawStatus.Success, AgentWithdrawStatus.Cancel]}, role: AdminRole.Agent8, processed_at: {$gte: getStartOfToday()} })
        },
        inquiry: {
          new: await this.inquiryModel.countDocuments({ status: InquiryStatus.Pending, isread: false }),
          pending: await this.inquiryModel.countDocuments({ status: InquiryStatus.Pending, isread: true }),
          finished: await this.inquiryModel.countDocuments({ status: InquiryStatus.Answered, updatedAt: {$gte: getStartOfToday()} })
        }
      }
    } else {
      let query: any = {}
      query[`refer.agent${userpayload.role}`] = userpayload.username;
      return {
        deposit: {
          new: await this.depositModel.countDocuments({ status: AgentDepositStatus.New, ...query }),
          pending: await this.depositModel.countDocuments({ status: AgentDepositStatus.Pending, ...query }),
          finished: await this.depositModel.countDocuments({ status: {$in: [AgentDepositStatus.Success, AgentDepositStatus.Cancel]}, ...query, processed_at: {$gte: getStartOfToday()} })
        },
        withdraw: {
          new: await this.withdrawModel.countDocuments({ status: AgentWithdrawStatus.New, ...query }),
          pending: await this.withdrawModel.countDocuments({ status: AgentWithdrawStatus.Pending, ...query }),
          finished: await this.withdrawModel.countDocuments({ status: {$in: [AgentWithdrawStatus.Success, AgentWithdrawStatus.Cancel]}, ...query, processed_at: {$gte: getStartOfToday()} })
        },
        message: await this.messageModel.countDocuments({ 'agent.username': userpayload.username, isread: false })
      }
    }
  }
}
