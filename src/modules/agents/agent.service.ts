import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
// import { compare, hash } from 'bcrypt'
import { Admin, IAgentRefer, IAgentVendor } from 'src/entities';
import { CreateAgentDTO, AgentSearchDto, UpdateAgentCommissionDTO, AgentManualChargeDTO, UpdateAgentStatusDTO, UpdateAgentMemoDTO, UpdateAgentPasswordDTO, UpdateAgentVendorsDTO, UpdateAgentWithdrawalPasswordDTO, UpdateAgentBankDTO, UpdateAgentPhoneDTO } from 'src/dto';
import { AdminLogType, AdminRole, AgentMoneyLogType, Provider } from 'src/utils/enums';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ErrorCode } from 'src/utils/errorcode';
import { checkDirectParent, generateAPIKey } from 'src/utils/general';
import { UserPayload } from 'src/security/payload/user.payload';
import { AdminLogService } from '../admin_log/admin_log.service';
import { SettingService } from '../setting/setting.service';
import { AgentFinanceService } from '../agent_finance/agent_finance.service';

@Injectable()
export class AgentService {
  constructor(
    @InjectModel('Admin') private adminModel: Model<Admin>,
    private readonly agentFinanceService: AgentFinanceService,
    private readonly adminLogService: AdminLogService,
    private readonly settingService: SettingService,
  ) {
    
  }


  async getAgents(userpayload: UserPayload, searchDTO: AgentSearchDto) {
    const page = searchDTO.page || 1;
    const limit = searchDTO.limit || 10;

    let query: any = { role: { $lt: userpayload.role } };
    if(!!searchDTO.search) {
      query.username = { $regex: searchDTO.search, $options: 'i' }
    }

    if(searchDTO.status) query.status = searchDTO.status;

    if (userpayload.role !== AdminRole.Admin) {
      query[`refer.agent${userpayload.role}`] = userpayload.username;
    }
    if (searchDTO.parent_username) {
      const parent = await this.adminModel.findOne({username: searchDTO.parent_username});
      query[`refer.agent${parent.role}`] = searchDTO.parent_username;
    }

    const agents = await this.adminModel.find(query)
    .select({ api_key: false })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

    const total = await this.adminModel.countDocuments(query);

    return {
      agents: agents,
      total: total,
    };
  }

  async doubleCheck(key: string, value: string) {
    let query: any = {}
    query[key] = value;
    return await this.adminModel.countDocuments(query) == 0;
  }

  async createAgent(userpayload: UserPayload, createAgentDTO: CreateAgentDTO) {
    // check username double
    if (await this.adminModel.countDocuments({ username: createAgentDTO.username }) > 0) {
      throw new HttpException(
        {
          code: ErrorCode.DUPLICATED_USERNAME,
          message: 'Username is already exist',
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    // check commision valid
    const parent = await this.adminModel.findOne({ username: userpayload.username });
    if(!this.commissionCheck(parent, createAgentDTO.commission)) {
      throw new HttpException(
        {
          code: ErrorCode.INVALID_COMMISSION,
          message: 'Invalid commission',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
    const setting = await this.settingService.getSetting();
    const agent = new this.adminModel();
    agent.role = this.getRole(userpayload.role);
    agent.username = createAgentDTO.username;
    agent.nickname = createAgentDTO.nickname;
    agent.phone = createAgentDTO.phone;
    agent.password = createAgentDTO.password;
    agent.bank_name = createAgentDTO.bank_name;
    agent.bank_owner = createAgentDTO.bank_owner;
    agent.bank_account = createAgentDTO.bank_account;
    agent.withdrawal_password = createAgentDTO.withdrawal_password;
    agent.refer = {
      agent8: parent.refer?.agent8,
      agent7: parent.refer?.agent7,
      agent6: parent.refer?.agent6,
      agent5: parent.refer?.agent5,
      agent4: parent.refer?.agent4,
    } as IAgentRefer;
    parent.role < AdminRole.Admin &&
      (agent.refer[`agent${parent.role}`] = parent.username);
    // agent.prefix = createAgentDTO.prefix;
    agent.commission = createAgentDTO.commission;
    agent.api_key = generateAPIKey();
    agent.memo = createAgentDTO.memo;
    agent.agent_api_endpoint_url = createAgentDTO.agent_api_endpoint_url;
    if(agent.role == AdminRole.Agent8) agent.vendors = setting.default_vendors;
    else agent.vendors = parent.vendors;

    await this.adminLogService.createLog(parent, AdminLogType.CreateAgent, `Created agent {username=${createAgentDTO.username}}`);
    return await agent.save();
  }

  async updateAgentCommission(userpayload: UserPayload, username: string, updateAgentCommissionDTO: UpdateAgentCommissionDTO) {
    const admin = await this.adminModel.findOne({ username: userpayload.username });
    const agent = await this.adminModel.findOne({ username: username });
    if(!agent || (userpayload.role < AdminRole.Admin && agent.refer[`agent${userpayload.role}`] != userpayload.username)) {
      throw new HttpException({
        code: ErrorCode.NOT_FOUND_AGENT,
        message: "Can't find agent"
      }, HttpStatus.BAD_REQUEST);
    }
    if(userpayload.role < AdminRole.Admin && !checkDirectParent(userpayload.role, agent.role)) {
      throw new HttpException(
        {
          code: ErrorCode.AGENT_UPDATE_ROLE_PERMISSION,
          message: 'You can update only direct sub agents.',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
    const parent = (userpayload.role == AdminRole.Admin && !checkDirectParent(userpayload.role, agent.role)) ? await this.adminModel.findOne({ username: agent.refer[`agent${agent.role+1}`]}) : admin;
    if(!this.commissionCheck(parent, updateAgentCommissionDTO.commission)) {
      throw new HttpException(
        {
          code: ErrorCode.INVALID_COMMISSION,
          message: 'Invalid commission',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
    await this.adminModel.updateOne({ username: username }, {
      $set: {
        commission: updateAgentCommissionDTO.commission
      }
    });
    await this.adminLogService.createLog(admin, AdminLogType.UpdateAgent, `Update agent commission {username=${username}, commission=${updateAgentCommissionDTO.commission}}`);
    return true;
  }

  async manualCharge(userpayload: UserPayload, username: string, agentManualChargeDTO: AgentManualChargeDTO) {
    const parent = await this.adminModel.findOne({ username: userpayload.username });
    const agent = await this.adminModel.findOne({ username: username });
    if(!agent || (userpayload.role < AdminRole.Admin && agent.refer[`agent${userpayload.role}`] != userpayload.username)) {
      throw new HttpException({
        code: ErrorCode.NOT_FOUND_AGENT,
        message: "Can't find agent"
      }, HttpStatus.BAD_REQUEST);
    }
    if(!checkDirectParent(userpayload.role, agent.role)) {
      throw new HttpException(
        {
          code: ErrorCode.AGENT_UPDATE_ROLE_PERMISSION,
          message: 'You can update only direct sub agents.',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
    if(agentManualChargeDTO.amount > 0) {
      if(userpayload.role < AdminRole.Admin) {
        if(parent.money - agentManualChargeDTO.amount < 0) {
          throw new HttpException(
            {
              code: ErrorCode.NOT_ENOUGH_BALANCE,
              message: 'Not enough balance.',
            },
            HttpStatus.BAD_REQUEST,
          );
        }
      }
    } else {
      if(agent.money + agentManualChargeDTO.amount < 0) {
        throw new HttpException(
          {
            code: ErrorCode.NOT_ENOUGH_SUB_BALANCE,
            message: 'Not enough balance.',
          },
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    await this.adminModel.updateOne({ username: username }, {
      $inc: {
        money: agentManualChargeDTO.amount
      }
    });
    // await this.agentFinanceService.createDepositLog(agent, agentManualChargeDTO.amount, AgentDepositStatus.Success);
    await this.agentFinanceService.createMoneyLog(agent, AgentMoneyLogType.AdminManualChargeReceive, agentManualChargeDTO.amount, agent.money, agent.money+ agentManualChargeDTO.amount, `Admim manual charge received`);
    if(userpayload.role < AdminRole.Admin) {
      await this.adminModel.updateOne({ username: userpayload.username }, {
        $inc: {
          money: -agentManualChargeDTO.amount
        }
      });
      await this.agentFinanceService.createMoneyLog(parent, AgentMoneyLogType.AdminManualChargeAward, -agentManualChargeDTO.amount, parent.money, parent.money - agentManualChargeDTO.amount, `Admim manual charge award`);
    }
    await this.adminLogService.createLog(parent, AdminLogType.UpdateAgent, `Manual ${agentManualChargeDTO.amount > 0 ? 'charge' : 'deduct'} {username=${username}}`);
    return {
      money: agent.money + agentManualChargeDTO.amount
    }
  }

  async updateAgentStatus(userpayload: UserPayload, username: string, updateAgentStatusDTO: UpdateAgentStatusDTO) {
    const agent = await this.adminModel.findOne({ username: username })
    if(!agent || (userpayload.role < AdminRole.Admin && agent.refer[`agent${userpayload.role}`] != userpayload.username)) {
      throw new HttpException({
        code: ErrorCode.NOT_FOUND_AGENT,
        message: "Can't find agent"
      }, HttpStatus.BAD_REQUEST);
    }
    if(!checkDirectParent(userpayload.role, agent.role)) {
      throw new HttpException(
        {
          code: ErrorCode.AGENT_UPDATE_ROLE_PERMISSION,
          message: 'You can update only direct sub agents.',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
    const parent = await this.adminModel.findOne({ username: userpayload.username });
    await this.adminModel.updateOne({ username: username }, {
      $set: {
        status: updateAgentStatusDTO.status
      }
    });
    await this.adminLogService.createLog(parent, AdminLogType.UpdateAgent, `Update agent status {username=${username}, status=${updateAgentStatusDTO.status}}`)
    return true;
  }

  async updateAgentMemo(userpayload: UserPayload, username: string, updateAgentMemoDTO: UpdateAgentMemoDTO) {
    const agent = await this.adminModel.findOne({ username: username })
    if(!agent || (userpayload.role < AdminRole.Admin && agent.refer[`agent${userpayload.role}`] != userpayload.username)) {
      throw new HttpException({
        code: ErrorCode.NOT_FOUND_AGENT,
        message: "Can't find agent"
      }, HttpStatus.BAD_REQUEST);
    }
    if(!checkDirectParent(userpayload.role, agent.role)) {
      throw new HttpException(
        {
          code: ErrorCode.AGENT_UPDATE_ROLE_PERMISSION,
          message: 'You can update only direct sub agents.',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
    const parent = await this.adminModel.findOne({ username: userpayload.username });
    await this.adminModel.updateOne({ username: username }, {
      $set: {
        memo: updateAgentMemoDTO.memo
      }
    });
    await this.adminLogService.createLog(parent, AdminLogType.UpdateAgent, `Update agent memo {username=${username}, memo=${updateAgentMemoDTO.memo}}`)
    return true;
  }
  async updateAgentPhone(userpayload: UserPayload, username: string, updateAgentPhoneDTO: UpdateAgentPhoneDTO) {
    const agent = await this.adminModel.findOne({ username: username })
    if(!agent || (userpayload.role < AdminRole.Admin && agent.refer[`agent${userpayload.role}`] != userpayload.username)) {
      throw new HttpException({
        code: ErrorCode.NOT_FOUND_AGENT,
        message: "Can't find agent"
      }, HttpStatus.BAD_REQUEST);
    }
    if(!checkDirectParent(userpayload.role, agent.role)) {
      throw new HttpException(
        {
          code: ErrorCode.AGENT_UPDATE_ROLE_PERMISSION,
          message: 'You can update only direct sub agents.',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
    const parent = await this.adminModel.findOne({ username: userpayload.username });
    await this.adminModel.updateOne({ username: username }, {
      $set: {
        phone: updateAgentPhoneDTO.phone
      }
    });
    await this.adminLogService.createLog(parent, AdminLogType.UpdateAgent, `Update agent phone {username=${username}}`)
    return true;
  }

  async updateAgentBank (userpayload: UserPayload, username: string, updateAgentBankDTO: UpdateAgentBankDTO) {
    const agent = await this.adminModel.findOne({ username: username })
    if(!agent || (userpayload.role < AdminRole.Admin && agent.refer[`agent${userpayload.role}`] != userpayload.username)) {
      throw new HttpException({
        code: ErrorCode.NOT_FOUND_AGENT,
        message: "Can't find agent"
      }, HttpStatus.BAD_REQUEST);
    }
    if(!checkDirectParent(userpayload.role, agent.role)) {
      throw new HttpException(
        {
          code: ErrorCode.AGENT_UPDATE_ROLE_PERMISSION,
          message: 'You can update only direct sub agents.',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
    const parent = await this.adminModel.findOne({ username: userpayload.username });
    await this.adminModel.updateOne({ username: username }, {
      $set: {
        bank_name: updateAgentBankDTO.bank_name,
        bank_owner: updateAgentBankDTO.bank_owner,
        bank_account: updateAgentBankDTO.bank_name
      }
    });
    await this.adminLogService.createLog(parent, AdminLogType.UpdateAgent, `Update agent bank {username=${username}}`)
    return true;
  }

  async updateAgentPassword(userpayload: UserPayload, username: string, updateAgentPasswordDTO: UpdateAgentPasswordDTO) {
    const agent = await this.adminModel.findOne({ username: username })
    if(!agent || (userpayload.role < AdminRole.Admin && agent.refer[`agent${userpayload.role}`] != userpayload.username)) {
      throw new HttpException({
        code: ErrorCode.NOT_FOUND_AGENT,
        message: "Can't find agent"
      }, HttpStatus.BAD_REQUEST);
    }
    if(userpayload.role < AdminRole.Admin && !checkDirectParent(userpayload.role, agent.role)) {
      throw new HttpException(
        {
          code: ErrorCode.AGENT_UPDATE_ROLE_PERMISSION,
          message: 'You can update only direct sub agents.',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
    const parent = await this.adminModel.findOne({ username: userpayload.username });
    await this.adminModel.updateOne({ username: username }, {
      $set: {
        password: updateAgentPasswordDTO.password
      }
    });
    await this.adminLogService.createLog(parent, AdminLogType.UpdateAgent, `Update agent password {username=${username}}`)
    return true;
  }

  async updateAgentWithdrawalPassword(userpayload: UserPayload, username: string, updateAgentWithdrawalPasswordDTO: UpdateAgentWithdrawalPasswordDTO) {
    const agent = await this.adminModel.findOne({ username: username })
    if(!agent || (userpayload.role < AdminRole.Admin && agent.refer[`agent${userpayload.role}`] != userpayload.username)) {
      throw new HttpException({
        code: ErrorCode.NOT_FOUND_AGENT,
        message: "Can't find agent"
      }, HttpStatus.BAD_REQUEST);
    }
    if(userpayload.role < AdminRole.Admin && !checkDirectParent(userpayload.role, agent.role)) {
      throw new HttpException(
        {
          code: ErrorCode.AGENT_UPDATE_ROLE_PERMISSION,
          message: 'You can update only direct sub agents.',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
    const parent = await this.adminModel.findOne({ username: userpayload.username });
    await this.adminModel.updateOne({ username: username }, {
      $set: {
        withdrawal_password: updateAgentWithdrawalPasswordDTO.withdrawal_password
      }
    });
    await this.adminLogService.createLog(parent, AdminLogType.UpdateAgent, `Update agent withdrawal password {username=${username}}`)
    return true;
  }

  async updateAgentVendorList(userpayload: UserPayload, username: string, updateAgentVendorsDTO: UpdateAgentVendorsDTO) {
    const admin = await this.adminModel.findOne({username: userpayload.username});
    const agent = await this.adminModel.findOne({username: username});
    if(!agent || (userpayload.role < AdminRole.Admin && agent.refer[`agent${userpayload.role}`] != userpayload.username)) {
      throw new HttpException({
        code: ErrorCode.NOT_FOUND_AGENT,
        message: "Can't find agent"
      }, HttpStatus.BAD_REQUEST);
    }
    if(userpayload.role < AdminRole.Admin && !checkDirectParent(userpayload.role, agent.role)) {
      throw new HttpException(
        {
          code: ErrorCode.AGENT_UPDATE_ROLE_PERMISSION,
          message: 'You can update only direct sub agents.',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
    const agentVendors = [] as IAgentVendor[];
    const providers = [] as Provider[];
    const keys = Object.keys(Provider);
    for(let i = 0 ; i < keys.length ; i ++) {
      providers.push(Provider[keys[i]]);
    }
    for(let i = 0 ; i < updateAgentVendorsDTO.vendors.length ; i ++) {
      if(providers.indexOf(updateAgentVendorsDTO.vendors[i].provider as Provider) < 0) continue;
      agentVendors.push({
        vendor: updateAgentVendorsDTO.vendors[i].vendor,
        provider: updateAgentVendorsDTO.vendors[i].provider as Provider
      })
    }
    await this.adminModel.updateOne({ username: username }, {
      $set: {
        vendors: agentVendors
      }
    });
    if(updateAgentVendorsDTO.apply_subs) {
      let findQuery: any = {};
      findQuery[`refer.agent${agent.role}`] = agent.username;
      await this.adminModel.updateMany(findQuery, {
        $set: {
          vendors: agentVendors
        }
      })
    }
    await this.adminLogService.createLog(admin, AdminLogType.UpdateAgent, `Update agent vendors {username=${username}, apply_subs=${updateAgentVendorsDTO.apply_subs == true}}`);
    return agentVendors;
  }















  private commissionCheck(
    parent: Admin,
    childCommission: number,
  ): boolean {
    return parent.commission <= childCommission;
  }

  async getAgentByApiKey(api_key: string) {
    return await this.adminModel.findOne({ api_key: api_key });
  }

  getRole(role: AdminRole): AdminRole | null {
    if (role <= AdminRole.Agent3) {
      return null;
    }
    if (role === AdminRole.Admin) {
      return AdminRole.Agent8;
    } else {
      return role - 1;
    }
  }
}
