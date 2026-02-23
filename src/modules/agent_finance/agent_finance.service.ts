import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AgentMoneyLogDTO, CreateDepositDTO, CreateWithdrawDTO, SearchDepositDTO, SearchWithdrawDTO, UpdateDepositDTO, UpdateWithdrawDTO } from 'src/dto';
import { AgentDepositLog, AgentMoneyLog, AgentWithdrawLog } from 'src/entities';
import { UserPayload } from 'src/security/payload/user.payload';
import { AdminLogType, AdminRole, AgentDepositStatus, AgentMoneyLogType, AgentStatus, AgentWithdrawStatus } from 'src/utils/enums';
import { ErrorCode } from 'src/utils/errorcode';
import { Admin } from 'src/entities';
import { checkDirectParent, getStartOfToday } from 'src/utils/general';
import { AdminLogService } from '../admin_log/admin_log.service';
import { GatewayService } from '../socket/gateway.service';
import { SocketMessageCode, SocketMessageEvent } from 'src/utils/messagecode';
import { AuthenticationService } from '../authentication/authentication.service';

@Injectable()
export class AgentFinanceService {
  constructor(
    @InjectModel(AgentDepositLog.name) private depositModel: Model<AgentDepositLog>,
    @InjectModel(AgentWithdrawLog.name) private withdrawModel: Model<AgentWithdrawLog>,
    @InjectModel(AgentMoneyLog.name) private agentmoneylogModel: Model<AgentMoneyLog>,
    @InjectModel(Admin.name) private adminModel: Model<Admin>,
    private authenicationService: AuthenticationService,
    private adminlogService: AdminLogService,
    private gatewayService: GatewayService
  ) {

  }

  async requestDeposit(userpayload: UserPayload, createDepositDTO: CreateDepositDTO) {
    // check pending status
    if (await this.depositModel.countDocuments({ username: userpayload.username, status: { $in: [AgentDepositStatus.Pending, AgentDepositStatus.New] } }) > 0) {
      throw new HttpException(
        {
          code: ErrorCode.EXIST_PENDING_DEPOSIT,
          message: 'There is pending deposit request.',
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    const agent = await this.adminModel.findOne({
      username: userpayload.username,
    });

    const newLog = new this.depositModel();
    newLog.username = agent.username;
    newLog.role = agent.role;
    newLog.refer = agent.refer;
    newLog.amount = Math.floor(createDepositDTO.cash * 100 / agent.commission);
    newLog.commission = agent.commission;
    await newLog.save();
    await this.adminlogService.createLog(agent, AdminLogType.RequestDeposit, `Request deposit {_id=${newLog._id.toString()}}`);
    if(agent.role == AdminRole.Agent8) {
      this.gatewayService.sendMessage('admin', SocketMessageEvent, {
        code: SocketMessageCode.Badge,
        badge: {
          deposit: {
            new: await this.depositModel.countDocuments({ status: AgentDepositStatus.New, role: AdminRole.Agent8 }),
            pending: await this.depositModel.countDocuments({ status: AgentDepositStatus.Pending, role: AdminRole.Agent8 }),
            finished: await this.depositModel.countDocuments({ status: {$in: [AgentDepositStatus.Success, AgentDepositStatus.Cancel]}, role: AdminRole.Agent8, processed_at: {$gte: getStartOfToday()} })
          }
        }
      })
    } else {
      const parent = await this.adminModel.findOne({ username: agent.refer[`agent${agent.role + 1}`]});
      let query: any = {}
      query[`refer.agent${userpayload.role}`] = userpayload.username;
      this.gatewayService.sendMessage(`agent_${parent.role}_${parent.username}`, SocketMessageEvent, {
        code: SocketMessageCode.Badge,
        badge: {
          deposit: {
            new: await this.depositModel.countDocuments({ status: AgentDepositStatus.New, ...query }),
            pending: await this.depositModel.countDocuments({ status: AgentDepositStatus.Pending, ...query }),
            finished: await this.depositModel.countDocuments({ status: {$in: [AgentDepositStatus.Success, AgentDepositStatus.Cancel]}, ...query, processed_at: {$gte: getStartOfToday()} })
          }
        }
      })
    }
    return newLog;
  }

  async getDepositLog(user: UserPayload, searchDTO: SearchDepositDTO) {
    const page = searchDTO.page || 1;
    const limit = searchDTO.limit || 10;
    const query: any = {};

    if(!!searchDTO.username) {
      query['username'] = { $regex: searchDTO.username, $options: 'i'};
    }
    if(user.role == AdminRole.Admin) {
      query.role = AdminRole.Agent8;
    } else {
      query[`refer.agent${user.role}`] = user.username;
    }
    
    if(!!searchDTO.from || !!searchDTO.to) {
      query.createdAt = {} as any;    
      if(!!searchDTO.from) query.createdAt["$gte"] = new Date(searchDTO.from);
      if(!!searchDTO.to) query.createdAt["$lte"] = new Date(searchDTO.to);
    }
    
    const logs = await this.depositModel
      .find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await this.depositModel.countDocuments(query);

    return {
      logs: logs,
      total: total,
    };
  }

  async getSelfDepositLog(user: UserPayload, searchDTO: SearchDepositDTO) {
    const page = searchDTO.page || 1;
    const limit = searchDTO.limit || 10;
    const query: any = {};
    query['username'] = user.username;
    if(!!searchDTO.from || !!searchDTO.to) {
      query.createdAt = {} as any;    
      if(searchDTO.from) query.createdAt["$gte"] = new Date(searchDTO.from);
      if(searchDTO.to) query.createdAt["$lt"] = new Date(searchDTO.to);
    }

    const logs = await this.depositModel
      .find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await this.depositModel.countDocuments(query);

    return {
      logs: logs,
      total: total,
    };
  }

  async updateDeposit(userpayload: UserPayload, id: string, updateDepositDTO: UpdateDepositDTO) {
    const deposit = await this.depositModel.findById(id);
    if (!deposit || (deposit.status != AgentDepositStatus.Pending && deposit.status != AgentDepositStatus.New)) {
      throw new HttpException(
        {
          code: ErrorCode.NOT_EXSIT_DEPOSIT,
          message: 'Not exsit deposit',
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    const agent = await this.adminModel.findOne({ username: deposit.username });
    if(!checkDirectParent(userpayload.role, agent.role)) {
      throw new HttpException(
        {
          code: ErrorCode.NOT_EXSIT_DEPOSIT,
          message: 'Not exsit deposit',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
    if(updateDepositDTO.status === AgentDepositStatus.Pending) {
      if(deposit.status != AgentDepositStatus.New) {
        throw new HttpException(
          {
            code: ErrorCode.NOT_EXSIT_DEPOSIT,
            message: 'Not exsit deposit',
          },
          HttpStatus.BAD_REQUEST,
        );
      }
      await this.depositModel.findByIdAndUpdate(id, {
        $set: {
          status: updateDepositDTO.status
        },
      });
    } else if(updateDepositDTO.status === AgentDepositStatus.Success) {
      // update deposit status
      if(userpayload.role == AdminRole.Admin) {
        const rows = await this.adminModel.aggregate([
          {
            $match: {
              role: AdminRole.Agent8,
              status: AgentStatus.Active
            }
          },
          {
            $group: {
              _id: null,
              money: { $sum: "$money" }
            }
          }
        ]);
        const providers = await this.authenicationService.getProviders(userpayload);
        const providerBalance = providers.pbetsw?.balance ?? 0;
        if (rows[0] && rows[0].money + deposit.amount > providerBalance) {
          throw new HttpException(
            {
              code: ErrorCode.NOT_ENOUGH_BALANCE,
              message: `not enough money`,
            },
            HttpStatus.BAD_REQUEST,
          );
        }
      } else {
        const parent = await this.adminModel.findOne({ username: userpayload.username });
        if (parent.money < deposit.amount) {
          throw new HttpException(
            {
              code: ErrorCode.NOT_ENOUGH_BALANCE,
              message: `not enough money`,
            },
            HttpStatus.BAD_REQUEST,
          );
        }

        // minus my money
        await this.adminModel.updateOne({ username: userpayload.username }, {
          $inc: {
            money: -deposit.amount
          },
        });
        // await this.createMoneyLog(parent, deposit.target, AgentMoneyLogType.ApproveDeposit, deposit.amount, parent.money, parent.money + deposit.amount, `Approve deposit request`);
      }

      // plus selected agent money
      await this.adminModel.updateOne({ username: deposit.username }, {
        $inc: {
          money: deposit.amount,
          today_deposit: deposit.amount,
          month_deposit: deposit.amount,
          total_deposit: deposit.amount,
        }
      });
      // await this.createMoneyLog(agent, deposit.target, AgentMoneyLogType.Deposit, deposit.amount, agent.money, agent.money + deposit.amount, `Deposit {deposit_id=${deposit._id.toString()}}`);
      await this.depositModel.findByIdAndUpdate(id, {
        $set: {
          status: updateDepositDTO.status,
          processed_at: new Date()
        },
      });
    } else if(updateDepositDTO.status === AgentDepositStatus.Cancel) {
      await this.depositModel.findByIdAndUpdate(id, {
        $set: {
          status: updateDepositDTO.status,
          processed_at: new Date()
        },
      });
    } else {
      throw new HttpException(
        {
          code: ErrorCode.INVALID_DEPOSIT_STATUS,
          message: 'invalid deposit status',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
    const parent = await this.adminModel.findOne({ username: userpayload.username });
    await this.adminlogService.createLog(parent, AdminLogType.UpdateDeposit, `Update deposit status {_id=${deposit._id.toString()}, status=${updateDepositDTO.status}}`);
    if(agent.role == AdminRole.Agent8) {
      this.gatewayService.sendMessage('admin', SocketMessageEvent, {
        code: SocketMessageCode.Badge,
        badge: {
          deposit: {
            new: await this.depositModel.countDocuments({ status: AgentDepositStatus.New, role: AdminRole.Agent8 }),
            pending: await this.depositModel.countDocuments({ status: AgentDepositStatus.Pending, role: AdminRole.Agent8 }),
            finished: await this.depositModel.countDocuments({ status: {$in: [AgentDepositStatus.Success, AgentDepositStatus.Cancel]}, role: AdminRole.Agent8, processed_at: {$gte: getStartOfToday()} })
          }
        }
      })
    } else {
      const parent = await this.adminModel.findOne({ username: agent.refer[`agent${agent.role + 1}`]});
      let query: any = {}
      query[`refer.agent${userpayload.role}`] = userpayload.username;
      this.gatewayService.sendMessage(`agent_${parent.role}_${parent.username}`, SocketMessageEvent, {
        code: SocketMessageCode.Badge,
        badge: {
          deposit: {
            new: await this.depositModel.countDocuments({ status: AgentDepositStatus.New, ...query }),
            pending: await this.depositModel.countDocuments({ status: AgentDepositStatus.Pending, ...query }),
            finished: await this.depositModel.countDocuments({ status: {$in: [AgentDepositStatus.Success, AgentDepositStatus.Cancel]}, ...query, processed_at: {$gte: getStartOfToday()} })
          }
        }
      })
    }
    return true;
  }

  async requestWithdraw(userpayload: UserPayload, createWithdrawDTO: CreateWithdrawDTO) {
    if (await this.withdrawModel.countDocuments({ username: userpayload.username, status: { $in: [AgentWithdrawStatus.Pending, AgentWithdrawStatus.New] } }) > 0) {
      throw new HttpException(
        {
          code: ErrorCode.EXIST_PENDING_DEPOSIT,
          message: 'please check deposit status',
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    const agent = await this.adminModel.findOne({
      username: userpayload.username,
    });
    
    const newLog = new this.withdrawModel();
    newLog.username = agent.username;
    newLog.role = agent.role;
    newLog.refer = agent.refer;
    newLog.amount = createWithdrawDTO.amount;
    await newLog.save();
    await this.adminlogService.createLog(agent, AdminLogType.RequestWithdraw, `Request withdraw {_id=${newLog._id.toString()}}`);
    if(agent.role == AdminRole.Agent8) {
      this.gatewayService.sendMessage('admin', SocketMessageEvent, {
        code: SocketMessageCode.Badge,
        badge: {
          withdraw: {
            new: await this.withdrawModel.countDocuments({ status: AgentWithdrawStatus.New, role: AdminRole.Agent8 }),
            pending: await this.withdrawModel.countDocuments({ status: AgentWithdrawStatus.Pending, role: AdminRole.Agent8 }),
            finished: await this.withdrawModel.countDocuments({ status: {$in: [AgentWithdrawStatus.Success, AgentWithdrawStatus.Cancel]}, role: AdminRole.Agent8, processed_at: {$gte: getStartOfToday()} })
          }
        }
      })
    } else {
      const parent = await this.adminModel.findOne({ username: agent.refer[`agent${agent.role + 1}`]});
      let query: any = {}
      query[`refer.agent${userpayload.role}`] = userpayload.username;
      this.gatewayService.sendMessage(`agent_${parent.role}_${parent.username}`, SocketMessageEvent, {
        code: SocketMessageCode.Badge,
        badge: {
          withdraw: {
            new: await this.withdrawModel.countDocuments({ status: AgentWithdrawStatus.New, ...query }),
            pending: await this.withdrawModel.countDocuments({ status: AgentWithdrawStatus.Pending, ...query }),
            finished: await this.withdrawModel.countDocuments({ status: {$in: [AgentWithdrawStatus.Success, AgentWithdrawStatus.Cancel]}, ...query, processed_at: {$gte: getStartOfToday()} })
          }
        }
      })
    }
    return true;
  }

  async getWithdrawLog(user: UserPayload, searchDTO: SearchWithdrawDTO) {
    const page = searchDTO.page || 1;
    const limit = searchDTO.limit || 10;
    const query: any = {};

    if(!!searchDTO.username) {
      query['username'] = { $regex: searchDTO.username, $options: 'i'};
    }
    if(user.role == AdminRole.Admin) {
      query.role = AdminRole.Agent8;
    } else {
      query[`refer.agent${user.role}`] = user.username;
    }
    
    if(!!searchDTO.from || !!searchDTO.to) {
      query.createdAt = {} as any;    
      if(!!searchDTO.from) query.createdAt["$gte"] = new Date(searchDTO.from);
      if(!!searchDTO.to) query.createdAt["$lte"] = new Date(searchDTO.to);
    }
    
    const logs = await this.withdrawModel
      .find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await this.withdrawModel.countDocuments(query);

    return {
      logs: logs,
      total: total,
    };
  }

  async getSelfWithdrawLog(user: UserPayload, searchDTO: SearchWithdrawDTO) {
    const page = searchDTO.page || 1;
    const limit = searchDTO.limit || 10;
    const query: any = {};
    query['username'] = user.username;
    if(!!searchDTO.from || !!searchDTO.to) {
      query.createdAt = {} as any;    
      if(searchDTO.from) query.createdAt["$gte"] = new Date(searchDTO.from);
      if(searchDTO.to) query.createdAt["$lt"] = new Date(searchDTO.to);
    }

    const logs = await this.withdrawModel
      .find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await this.withdrawModel.countDocuments(query);

    return {
      logs: logs,
      total: total,
    };
  }

  async updateWithdraw(userpayload: UserPayload, id: string, updateWithdrawDTO: UpdateWithdrawDTO) {
    const withdraw = await this.withdrawModel.findById(id);
    if (!withdraw || (withdraw.status != AgentWithdrawStatus.Pending && withdraw.status != AgentWithdrawStatus.New)) {
      throw new HttpException(
        {
          code: ErrorCode.NOT_EXSIT_WITHDRAW,
          message: 'Not exsit withdraw',
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    const agent = await this.adminModel.findOne({ username: withdraw.username });
    if(!checkDirectParent(userpayload.role, agent.role)) {
      throw new HttpException(
        {
          code: ErrorCode.NOT_EXSIT_WITHDRAW,
          message: 'Not exsit withdraw',
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    if(updateWithdrawDTO.status == AgentWithdrawStatus.Pending) {
      if(withdraw.status != AgentWithdrawStatus.New) {
        throw new HttpException(
          {
            code: ErrorCode.NOT_EXSIT_WITHDRAW,
            message: 'Not exsit withdraw',
          },
          HttpStatus.BAD_REQUEST,
        );
      }
      await this.withdrawModel.findByIdAndUpdate(id, {
        $set: {
          status: updateWithdrawDTO.status
        }
      });
    } else if(updateWithdrawDTO.status == AgentWithdrawStatus.Success) {
      await this.withdrawModel.findByIdAndUpdate(id, {
        $set: {
          status: updateWithdrawDTO.status,
          processed_at: new Date()
        }
      });
      await this.adminModel.updateOne({ username: withdraw.username }, {
        $inc: {
          today_withdraw: withdraw.amount,
          month_withdraw: withdraw.amount,
          total_withdraw: withdraw.amount,
        }
      })
      return true;
    } else if(updateWithdrawDTO.status == AgentWithdrawStatus.Cancel) {
      await this.withdrawModel.findByIdAndUpdate(id, {
        $set: {
          status: updateWithdrawDTO.status
        }
      });
      return true;
    } else {
      throw new HttpException(
        {
          code: ErrorCode.INVALID_WITHDRAW_STATUS,
          message: 'invalid withdraw status.',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
    await this.adminlogService.createLog(agent, AdminLogType.UpdateWithdraw, `Request withdraw {_id=${withdraw._id.toString()}, status=${updateWithdrawDTO.status}}`);
    if(agent.role == AdminRole.Agent8) {
      this.gatewayService.sendMessage('admin', SocketMessageEvent, {
        code: SocketMessageCode.Badge,
        badge: {
          withdraw: {
            new: await this.withdrawModel.countDocuments({ status: AgentWithdrawStatus.New, role: AdminRole.Agent8 }),
            pending: await this.withdrawModel.countDocuments({ status: AgentWithdrawStatus.Pending, role: AdminRole.Agent8 }),
            finished: await this.withdrawModel.countDocuments({ status: {$in: [AgentWithdrawStatus.Success, AgentWithdrawStatus.Cancel]}, role: AdminRole.Agent8, processed_at: {$gte: getStartOfToday()} })
          }
        }
      })
    } else {
      const parent = await this.adminModel.findOne({ username: agent.refer[`agent${agent.role + 1}`]});
      let query: any = {}
      query[`refer.agent${userpayload.role}`] = userpayload.username;
      this.gatewayService.sendMessage(`agent_${parent.role}_${parent.username}`, SocketMessageEvent, {
        code: SocketMessageCode.Badge,
        badge: {
          withdraw: {
            new: await this.withdrawModel.countDocuments({ status: AgentWithdrawStatus.New, ...query }),
            pending: await this.withdrawModel.countDocuments({ status: AgentWithdrawStatus.Pending, ...query }),
            finished: await this.withdrawModel.countDocuments({ status: {$in: [AgentWithdrawStatus.Success, AgentWithdrawStatus.Cancel]}, ...query, processed_at: {$gte: getStartOfToday()} })
          }
        }
      })
    }
  }

  async getAgentMoneyLog(user: UserPayload, searchDTO: AgentMoneyLogDTO) {
    const page = searchDTO.page || 1;
    const limit = searchDTO.limit || 10;
    const query: any = {};

    if (searchDTO.username) {
      query['username'] = { $regex: searchDTO.username, $options: 'i'};
    }
    if (user.role === AdminRole.Admin) {
      query[`refer`] = null;
    } else {
      query[`refer.agent${user.role}`] = user.username;
    }
    
    if(!!searchDTO.from || !!searchDTO.to) {
      query.createdAt = {} as any;    
      if(searchDTO.from) query.createdAt["$gte"] = new Date(searchDTO.from);
      if(searchDTO.to) query.createdAt["$lt"] = new Date(searchDTO.to);
    }
    const logs = await this.agentmoneylogModel.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
    const total = await this.agentmoneylogModel.countDocuments(query);
    return {
      logs: logs,
      total: total,
    };
  }

  async createMoneyLog(agent: Admin, type: AgentMoneyLogType, amount: number, before: number, after: number, description: string) {
    const newLog = new this.agentmoneylogModel();
    newLog.username = agent.username;
    newLog.refer = agent.refer;
    newLog.type = type;
    newLog.amount = amount;
    newLog.before = before;
    newLog.after = after;
    newLog.description = description;
    newLog.save();
  }
}
