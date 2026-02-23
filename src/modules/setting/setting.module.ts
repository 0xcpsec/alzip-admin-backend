import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Setting, SettingSchema } from 'src/entities/setting.entity';
import { SettingController } from './setting.controller';
import { SettingService } from './setting.service';
import { Admin, AdminSchema } from 'src/entities';
import { AdminLogModule } from '../admin_log/admin_log.module';
@Module({
  imports:[
    MongooseModule.forFeature([
      { name: Setting.name, schema: SettingSchema },
      { name: Admin.name, schema: AdminSchema }
    ]),
    AdminLogModule
  ],
  controllers: [SettingController],
  providers: [SettingService],
  exports: [SettingService]
})
export class SettingModule {}
