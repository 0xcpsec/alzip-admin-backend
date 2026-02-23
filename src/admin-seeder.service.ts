import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Admin, Vendor } from './entities';
import { Setting } from './entities/setting.entity';
import { AdminRole, AgentStatus, Provider } from './utils/enums';

const PBETSW_VENDOR_NAME = 'PBetSW';

@Injectable()
export class AdminSeederService implements OnModuleInit {
  private readonly logger = new Logger(AdminSeederService.name);

  constructor(
    @InjectModel('Admin') private adminModel: Model<Admin>,
    @InjectModel('Vendor') private vendorModel: Model<Vendor>,
    @InjectModel(Setting.name) private settingModel: Model<Setting>,
  ) {}

  async onModuleInit() {
    await this.seedDefaultAdmin();
    await this.seedPBetSWVendor();
    await this.seedDefaultVendor();
  }

  private async seedPBetSWVendor() {
    const existing = await this.vendorModel.findOne({ 'name.pbetsw': PBETSW_VENDOR_NAME });
    if (!existing) {
      this.logger.log(`Vendor "${PBETSW_VENDOR_NAME}" not found. Creating...`);
      await this.vendorModel.create({
        vendor: PBETSW_VENDOR_NAME,
        name: { pbetsw: PBETSW_VENDOR_NAME },
      });
      this.logger.log(`Vendor "${PBETSW_VENDOR_NAME}" created.`);
    }
  }

  private async seedDefaultVendor() {
    let setting = await this.settingModel.findOne();
    if (!setting) {
      await this.settingModel.create({
        default_vendors: [{ vendor: PBETSW_VENDOR_NAME, provider: Provider.PBetSW }],
        admin_ips: [],
      });
      this.logger.log(`Default vendor set to "${PBETSW_VENDOR_NAME}".`);
      return;
    }
    const hasPBetSw = setting.default_vendors?.some(
      (v) => v.vendor === PBETSW_VENDOR_NAME && v.provider === Provider.PBetSW,
    );
    if (!hasPBetSw) {
      await this.settingModel.updateOne(
        {},
        { $set: { default_vendors: [{ vendor: PBETSW_VENDOR_NAME, provider: Provider.PBetSW }] } },
      );
      this.logger.log(`Default vendor set to "${PBETSW_VENDOR_NAME}".`);
    }
  }

  private async seedDefaultAdmin() {
    const adminCount = await this.adminModel.countDocuments();
    
    if (adminCount === 0) {
      this.logger.log('No admins found. Creating default admin...');
      
      const defaultAdmin = await this.adminModel.create({
        role: AdminRole.Admin,
        username: 'admin',
        password: 'admin',
        nickname: 'admin',
        withdrawal_password: 'admin',
        phone: '0000000000',
        bank_name: 'N/A',
        bank_owner: 'N/A',
        bank_account: 'N/A',
        refer: {},
        commission: 0,
        api_key: 'none',
        status: AgentStatus.Active,
      });

      this.logger.log(`Default admin created: ${defaultAdmin.username}`);
    } else {
      this.logger.log(`Found ${adminCount} existing admin(s). Skipping seed.`);
    }
  }
}
