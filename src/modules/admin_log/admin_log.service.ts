import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SearchAdminLogDTO } from 'src/dto';
import { Admin } from 'src/entities';
import { AdminLog } from 'src/entities/admin_log.entity';
import { UserPayload } from 'src/security/payload/user.payload';
import { AdminLogType, AdminRole } from 'src/utils/enums';
import { ErrorCode } from 'src/utils/errorcode';

@Injectable()
export class AdminLogService {
  protected readonly logger = new Logger(AdminLogService.name);
  constructor(
    @InjectModel(AdminLog.name) private readonly adminLogModel: Model<AdminLog>,
  ) {}

  async createLog(admin: Admin, type: AdminLogType, description: string) {
    const log = new this.adminLogModel();
    log.type = type;
    log.description = description;
    log.user = {
      role: admin.role,
      username: admin.username,
      refer: admin.refer
    }
    await log.save();
  }

  async getLogs(userplayload: UserPayload, searchDTO: SearchAdminLogDTO) {
    const page = searchDTO.page || 1;
    const limit = searchDTO.limit || 10;
    const query: any = {};

    if (userplayload.role === AdminRole.Admin) {
      if (searchDTO.agent_username) query['updatedby.username'] = searchDTO.agent_username;
    } else {
      if (searchDTO.agent_username) {
        query['updatedby.username'] = searchDTO.agent_username;
      } else {
        query['updatedby.username'] = userplayload.username;
      }
    }

    if (searchDTO.type) {
      query['type'] = searchDTO.type;
    }

    query.createdAt = {} as any;    
    if(searchDTO.from) query.createdAt["$gte"] = new Date(searchDTO.from);
    if(searchDTO.to) query.createdAt["$lte"] = new Date(searchDTO.to);

    const logs = await this.adminLogModel
      .find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    const total = await this.adminLogModel.countDocuments(query);

    return {
      logs: logs,
      total: total,
    };
  }
}
