import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AnswerInquiryDTO, CreateInquiryDTO, CreateTemplateDTO, DefaultSearchDTO, GetTemplateDTO, UpdateDefaultVendorsDTO, UpdateTemplateDTO } from 'src/dto';
import { Admin, IAgentVendor, Inquiry, Message, MessageCampaign, Template } from 'src/entities';
import { UserPayload } from 'src/security/payload/user.payload';
import { AdminLogType, AdminRole, InquiryStatus, Provider } from 'src/utils/enums';
import { AdminLogService } from '../admin_log/admin_log.service';
import { ErrorCode } from 'src/utils/errorcode';
import { GatewayService } from '../socket/gateway.service';
import { SocketMessageCode, SocketMessageEvent } from 'src/utils/messagecode';
import { getStartOfToday } from 'src/utils/general';

@Injectable()
export class CustomerService {
  constructor(
    @InjectModel(Admin.name) private adminModel: Model<Admin>,
    @InjectModel(Inquiry.name) private inquiryModel: Model<Inquiry>,
    @InjectModel(Message.name) private messageModel: Model<Message>,
    @InjectModel(MessageCampaign.name) private messagecampaignModel: Model<MessageCampaign>,
    @InjectModel(Template.name) private templateModel: Model<Template>,
    private adminLogService: AdminLogService,
    private gatewayService: GatewayService
  ) {

  }

  async getInquiries(userpayload: UserPayload, searchDTO: DefaultSearchDTO) {
    const page = searchDTO.page || 1;
    const limit = searchDTO.limit || 10;
    let query: any = {};
    if(userpayload.role < AdminRole.Admin) {
      query["agent.username"] = userpayload.username;
      query.isdeleted = false;
    }
    const inquiries = await this.inquiryModel.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    const ids = [] as string[];
    for(let i = 0 ; i < inquiries.length ; i ++) {
      if(inquiries[i].isread) continue;
      ids.push(inquiries[i]._id.toString())
    }
    if(userpayload.role == AdminRole.Admin) {
      await this.inquiryModel.updateMany({_id: {$in: ids}}, {
        $set: {
          isread: true
        }
      });
    }
    if(ids.length > 0) this.gatewayService.sendMessage('admin', SocketMessageEvent, {
      code: SocketMessageCode.Badge,
      badge: {
        inquiry: {
          new: await this.inquiryModel.countDocuments({ status: InquiryStatus.Pending, isread: false }),
          pending: await this.inquiryModel.countDocuments({ status: InquiryStatus.Pending, isread: true }),
          finished: await this.inquiryModel.countDocuments({ status: InquiryStatus.Answered, updatedAt: {$gte: getStartOfToday()} })
        }
      }
    });
    const total = await this.inquiryModel.countDocuments(query);
    return {
      inquiries: inquiries,
      total: total
    }
  }

  async createInquiry(userpayload: UserPayload, createInquiryDTO: CreateInquiryDTO) {
    const agent = await this.adminModel.findOne({ username: userpayload.username});
    const inquiry = await this.inquiryModel.create({
      agent: {
        role: userpayload.role,
        username: userpayload.username
      },
      type: createInquiryDTO.type,
      title: createInquiryDTO.title,
      content: createInquiryDTO.content
    });
    this.gatewayService.sendMessage('admin', SocketMessageEvent, {
      code: SocketMessageCode.Badge,
      badge: {
        inquiry: {
          new: await this.inquiryModel.countDocuments({ status: InquiryStatus.Pending, isread: false }),
          pending: await this.inquiryModel.countDocuments({ status: InquiryStatus.Pending, isread: true }),
          finished: await this.inquiryModel.countDocuments({ status: InquiryStatus.Answered, updatedAt: {$gte: getStartOfToday()} })
        }
      }
    });
    await this.adminLogService.createLog(agent, AdminLogType.CreateInquiry, `Create inquiry {_id=${inquiry._id.toString()}}`);
    return inquiry;
  }

  async answerInquiry(userpayload: UserPayload, id: string, answerInquiryDTO: AnswerInquiryDTO) {
    const admin = await this.adminModel.findOne({ username: userpayload.username });
    const inquiry = await this.inquiryModel.findById(id);
    if(!inquiry || inquiry.status != InquiryStatus.Pending) {
      throw new HttpException({
        code: ErrorCode.NOT_FOUND_INQUIRY,
        message: "Can't find inquiry"
      }, HttpStatus.BAD_REQUEST);
    }
    await this.inquiryModel.findByIdAndUpdate(id, {
      $set: {
        answer: answerInquiryDTO.answer,
        status: InquiryStatus.Answered,
      }
    });
    this.gatewayService.sendMessage('admin', SocketMessageEvent, {
      code: SocketMessageCode.Badge,
      badge: {
        inquiry: {
          new: await this.inquiryModel.countDocuments({ status: InquiryStatus.Pending, isread: false }),
          pending: await this.inquiryModel.countDocuments({ status: InquiryStatus.Pending, isread: true }),
          finished: await this.inquiryModel.countDocuments({ status: InquiryStatus.Answered, updatedAt: {$gte: getStartOfToday()} })
        }
      }
    });
    await this.adminLogService.createLog(admin, AdminLogType.AnswerInquiry, `Answer inquiry {_id=${inquiry._id.toString()}}`);
    return true;
  }

  async getTemplates(userpayload: UserPayload, searchDTO: GetTemplateDTO) {
    let query: any = {type: searchDTO.type};
    if(searchDTO.search) query.title = {$regex: searchDTO.search, $options: 'i'};
    const page = searchDTO.page || 1;
    const limit = searchDTO.limit || 10;
    const templates = await this.templateModel.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    const total = await this.templateModel.countDocuments(query);
    return {
      templates: templates,
      total: total
    }
  }

  async createTemplate(userpayload: UserPayload, createTemplateDTO: CreateTemplateDTO) {
    const template = await this.templateModel.create({
      type: createTemplateDTO.type,
      title: createTemplateDTO.title,
      content: createTemplateDTO.content
    });
    const admin = await this.adminModel.findOne({ username: userpayload.username });
    await this.adminLogService.createLog(admin, AdminLogType.CreateTemplate, `Create template {_id=${template._id.toString()}}`);
    return template;
  }

  async updateTemplate(userpayload: UserPayload, id: string, updateTemplateDTO: UpdateTemplateDTO) {
    await this.templateModel.findByIdAndUpdate(id, {
      $set: {
        title: updateTemplateDTO.title,
        content: updateTemplateDTO.content
      }
    });
    const admin = await this.adminModel.findOne({ username: userpayload.username });
    await this.adminLogService.createLog(admin, AdminLogType.UpdateTemplate, `Update template {_id=${id}}`);
    return true;
  }

  async deleteTemplate(userpayload: UserPayload, id: string) {
    await this.templateModel.findByIdAndDelete(id);
    const admin = await this.adminModel.findOne({ username: userpayload.username });
    await this.adminLogService.createLog(admin, AdminLogType.DeleteTemplate, `Delete template {_id=${id}}`);
    return true;
  }
}
