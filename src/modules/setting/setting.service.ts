import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UpdateAdminIPsDTO, UpdateDefaultVendorsDTO } from 'src/dto';
import { Admin, IAgentVendor } from 'src/entities';
import { Setting } from 'src/entities/setting.entity';
import { UserPayload } from 'src/security/payload/user.payload';
import { AdminLogType, Provider } from 'src/utils/enums';
import { AdminLogService } from '../admin_log/admin_log.service';

@Injectable()
export class SettingService {
  constructor(
    @InjectModel(Setting.name) private settingModel: Model<Setting>,
    @InjectModel(Admin.name) private adminModel: Model<Admin>,
    private adminLogService: AdminLogService
  ) {

  }

  async getSetting() {
    const setting = await this.settingModel.findOne();
    if(!setting) {
      const newSetting = new this.settingModel();
      await newSetting.save();
      return newSetting;
    }
    return setting;
  }

  async getDefaultVendors() {
    const setting = await this.getSetting();
    return setting.default_vendors;
  }

  async updateDefaultVendors(userpayload: UserPayload, updateDefaultVendorsDTO: UpdateDefaultVendorsDTO) {
    const admin = await this.adminModel.findOne({username: userpayload.username});
    const defaultVendors = [] as IAgentVendor[];
    const providers = [] as Provider[];
    const keys = Object.keys(Provider);
    for(let i = 0 ; i < keys.length ; i ++) {
      providers.push(Provider[keys[i]]);
    }
    for(let i = 0 ; i < updateDefaultVendorsDTO.vendors.length ; i ++) {
      if(providers.indexOf(updateDefaultVendorsDTO.vendors[i].provider as Provider) < 0) continue;
      defaultVendors.push({
        vendor: updateDefaultVendorsDTO.vendors[i].vendor,
        provider: updateDefaultVendorsDTO.vendors[i].provider as Provider
      })
    }
    await this.settingModel.updateOne({ }, {
      $set: {
        default_vendors: defaultVendors
      }
    });
    await this.adminLogService.createLog(admin, AdminLogType.UpdateSetting, `Update default vendors`);
    return true;
  }

  async getAdminIps() {
    const setting = await this.getSetting();
    return setting.admin_ips;
  }

  async updateAdminIPs(userpayload: UserPayload, updateAdminIPsDTO: UpdateAdminIPsDTO) {
    await this.settingModel.updateOne({}, {
      $set: {
        admin_ips: updateAdminIPsDTO.ips
      }
    });
    const admin = await this.adminModel.findOne({ username: userpayload.username });
    await this.adminLogService.createLog(admin, AdminLogType.UpdateSetting, `Update admin access ips`);
    return true;
  }
}
