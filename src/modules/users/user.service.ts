import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
// import { compare, hash } from 'bcrypt'
import { Admin, IUserIds, IUserRefer, User } from 'src/entities';
import { UserSearchDTO, CreateUserDTO, UserDepositDTO, UpdateAgentMemoDTO, UpdateUserBetEnableDTO } from 'src/dto';
import { UserPayload } from 'src/security/payload/user.payload';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AdminLogType, AdminRole, AgentMoneyLogType } from 'src/utils/enums';
import { ErrorCode } from 'src/utils/errorcode';
import { TransactionService } from '../transaction/transaction.service';
import { IUserBuf, userbuf } from 'src/utils/global';
import { AdminLogService } from '../admin_log/admin_log.service';
import { AgentFinanceService } from '../agent_finance/agent_finance.service';
const fs = require('fs');

@Injectable()
export class UserService {
  constructor(
    private readonly agentFinanceService: AgentFinanceService,
    private readonly adminLogService: AdminLogService,
    @InjectModel('User') private userModel: Model<User>,
    @InjectModel('Admin') private adminModel: Model<Admin>,
  ) {
    
  }

  logUserBuf() {
    fs.appendFile('./log.txt', `${new Date().toISOString()} => ${JSON.stringify(userbuf)}\n`, (error: any) => {})
  }

  async getUsers(userpayload: UserPayload, searchDTO: UserSearchDTO): Promise<any> {
    let query: any = {};
    if (userpayload.role == AdminRole.Admin) {
      if (searchDTO.agent_username)
        query.agent_username = searchDTO.agent_username;
    } else {
      query.agent_username = userpayload.username;
    }
    // if (searchDTO.search_type) {
      if (searchDTO.search) {
        query[`$or`] = [
          { username: { $regex: searchDTO.search, $options: 'i' } },
          { nickname: { $regex: searchDTO.search, $options: 'i' } }
        ]
      // }
    }

    let sortQuery: any = {};
    if (searchDTO.sort_type) {
      sortQuery[`${searchDTO.sort_type}`] = searchDTO.sort_order;
    } else {
      sortQuery['createdAt'] = -1;
    }
    const page = searchDTO.page || 1;
    const limit = searchDTO.limit || 10;
    const users =
      userpayload.role == AdminRole.Admin ? await this.userModel.find(query).select('+ids')
      .sort(sortQuery)
      .skip((page - 1) * limit)
      .limit(limit)
      : await this.userModel.find(query)
      .sort(sortQuery)
      .skip((page - 1) * limit)
      .limit(limit);
    const total = await this.userModel.countDocuments(query);
    return {
      total: total,
      users: users,
    };
  }

  async getUserBalance(username: string) {
    const user = await this.userModel.findOne({ username });
    if (!user) {
      throw new HttpException({
        code: ErrorCode.CHECK_USER_FAILED,
        message: `can't find user`,
      }, HttpStatus.BAD_REQUEST);
    }
    return {
      balance: user.balance
    };
  }

  async createUser(userpayload: UserPayload, createUserDTO: CreateUserDTO) {
    if(await this.userModel.countDocuments({agent_username: userpayload.username, username: createUserDTO.username}) > 0) {
      throw new HttpException({
        code: ErrorCode.USERNAME_DDUPLICATED,
        message: 'Username was already taken.',
      }, HttpStatus.BAD_REQUEST);
    }
    const agent = await this.adminModel.findOne({
      username: userpayload.username,
    });

    await this.adminModel.updateOne({ username: userpayload.username }, {
      $inc: {
        user_count: 1,
      }
    });
    let user = await this.saveUser(userpayload.username, createUserDTO.username, createUserDTO.nickname,
      { pbetsw: createUserDTO.username }
    );
    user.ids = null;
    return user;
  }

  async checkUser(userpayload: UserPayload, username: string, nickname: string) {
    const user = await this.userModel.findOne({ username: username }).select("+ids");
    if (!user) {
      return await this.createUser(userpayload, {
        username: username,
        nickname: nickname,
      });
    } else {
      let updateQuery: any = {};
      if (!user.ids) user.ids = new IUserIds();
      if (!user.ids.pbetsw) {
        updateQuery["ids.pbetsw"] = username;
        user.ids.pbetsw = username;
      }
      if (Object.keys(updateQuery).length > 0) {
        await this.userModel.updateOne({ username: username }, { $set: updateQuery });
      }
      return user;
    }
  }

  async saveUser(agent_username: string, username: string, nickname: string, userInfo: any) {
    let user = await this.userModel.findOne({ agent_username: agent_username, username: username });
    if (!user) {
      user = new this.userModel();
    }

    const agent = await this.adminModel.findOne({ username: agent_username });
    user.agent_username = agent_username;
    user.refer = {
      agent8: agent.refer?.agent8,
      agent7: agent.refer?.agent7,
      agent6: agent.refer?.agent6,
      agent5: agent.refer?.agent5,
      agent4: agent.refer?.agent4,
    } as IUserRefer;
    user.refer[`agent${agent.role}`] = agent.username;
    if (!user.ids) user.ids = new IUserIds();
    if (userInfo.pbetsw) user.ids.pbetsw = userInfo.pbetsw;
    user.username = username;
    user.nickname = nickname;
    user.last_access_at = userInfo.last_access_at;
    await user.save();
    return user;
  }

  async deposit(userpayload: UserPayload, userDepositDTO: UserDepositDTO) {
    const agent = await this.adminModel.findOne({
      username: userpayload.username,
    });
    const user = await this.userModel.findOne({ username: userDepositDTO.username });
    if(!user || user.agent_username != agent.username) {
        throw new HttpException({
            code: ErrorCode.NOT_EXIST_USERNAME,
            message: "can't find user"
        }, HttpStatus.FORBIDDEN);
    }
    if (agent.money < userDepositDTO.amount) {
      throw new HttpException(
        {
          code: ErrorCode.NOT_ENOUGH_BALANCE_AGENT,
          message: 'Agent Not enough balance',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
    if (user.balance + userDepositDTO.amount < 0) {
      throw new HttpException(
        {
          code: ErrorCode.NOT_ENOUGH_BALANCE_USER,
          message: 'User Not enough balance',
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    await this.adminModel.updateOne(
      { username: userpayload.username },
      {
        $inc: {
          money: -userDepositDTO.amount
        },
      },
    );
    await this.userModel.updateOne(
      { username: userDepositDTO.username },
      {
        $inc: {
          balance: userDepositDTO.amount
        },
      },
    );
    let index = userbuf.findIndex((x: IUserBuf) => x.username == userDepositDTO.username);
    if (index > -1) {
      userbuf[index].balance += userDepositDTO.amount;
    }
    // await this.agentFinanceService.createMoneyLog(agent, userDepositDTO.target, userDepositDTO.amount > 0 ? AgentMoneyLogType.AddUserBalance : AgentMoneyLogType.DeductUserBalance, userDepositDTO.amount, agent.money, agent.money - userDepositDTO.amount, `Add/Sub user balance {username=${userDepositDTO.username}}`);
    return true;
  }

  async changeMemo(userpayload: UserPayload, username: string, updateUserMemoDTO: UpdateAgentMemoDTO) {
    const user = await this.userModel.findOne({username: username});
    if(!user || (userpayload.role < AdminRole.Admin && user.refer[`agent${userpayload.role}`] != userpayload.username)) {
      throw new HttpException({
        code: ErrorCode.NOT_FOUND_USER,
        message: "Can't find user."
      }, HttpStatus.BAD_REQUEST);
    }
    await this.userModel.updateOne({username: username}, {
      $set: {
        memo: updateUserMemoDTO.memo
      }
    })
    const agent = await this.adminModel.findOne({ username: userpayload.username });
    await this.adminLogService.createLog(agent, AdminLogType.UpdateUser, `Update user memo {username=${username}}`);
    return true;
  }

  // async changeBetEnable(userpayload: UserPayload, username: string, updateUserBetEnableDTO: UpdateUserBetEnableDTO) {
  //   const user = await this.userModel.findOne({username: username});
  //   if(!user || (userpayload.role < AdminRole.Admin && user.refer[`agent${userpayload.role}`] != userpayload.username)) {
  //     throw new HttpException({
  //       code: ErrorCode.NOT_FOUND_USER,
  //       message: "Can't find user."
  //     }, HttpStatus.BAD_REQUEST);
  //   }
  //   await this.userModel.updateOne({username: username}, {
  //     $set: {
  //       bet_enable: updateUserBetEnableDTO
  //     }
  //   })
  //   const agent = await this.adminModel.findOne({ username: userpayload.username });
  //   await this.adminLogService.createLog(agent, AdminLogType.UpdateUser, `Update user bet enable {username=${username}}`);
  //   return true;
  // }

  async sessionExpire(userpayload: UserPayload, username: string) {
    const user = await this.userModel.findOne({username: username});
    if(!user || (userpayload.role < AdminRole.Admin && user.refer[`agent${userpayload.role}`] != userpayload.username)) {
      throw new HttpException({
        code: ErrorCode.NOT_FOUND_USER,
        message: "Can't find user."
      }, HttpStatus.BAD_REQUEST);
    }
    let index = userbuf.findIndex((x: IUserBuf) => x.username == username);
    if(index < 0) return true;
    userbuf[index].current_game = "";
    return true;
  }
}
