import { Body, Controller, Get, HttpException, HttpStatus, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthUser, Roles, RolesGuard } from 'src/security';
import { SettingService } from './setting.service';
import { UserPayload } from 'src/security/payload/user.payload';
import { AdminRole } from 'src/utils/enums';
import { UpdateAdminIPsDTO, UpdateDefaultVendorsDTO } from 'src/dto';

@Controller('setting')
@UseGuards(RolesGuard)
@Roles(AdminRole.Admin)
export class SettingController {
  constructor(private readonly settingService: SettingService) {}

  @Get()
  getSetting() {
    return this.settingService.getSetting();
  }

  @Get('/vendors')
  getDefaultVendors(@AuthUser() userpayload: UserPayload) {
    if(userpayload.role < AdminRole.Admin) {
      throw new HttpException("Permission not granted", HttpStatus.FORBIDDEN);
    }
    return this.settingService.getDefaultVendors();
  }

  @Patch('/vendors')
  updateDefaultVendors(@AuthUser() userpayload: UserPayload, @Body() updateDefaultVendorsDTO: UpdateDefaultVendorsDTO) {
    return this.settingService.updateDefaultVendors(userpayload, updateDefaultVendorsDTO);
  }

  @Get('/access-ips')
  getAdminIps(@AuthUser() userpayload: UserPayload) {
    if(userpayload.role < AdminRole.Admin) {
      throw new HttpException("Permission not granted", HttpStatus.FORBIDDEN);
    }
    return this.settingService.getAdminIps();
  }

  @Patch('/access-ips')
  updateAdminIps(@AuthUser() userpayload: UserPayload, @Body() updateAdminIPsDTO: UpdateAdminIPsDTO) {
    if(userpayload.role < AdminRole.Admin) {
      throw new HttpException("Permission not granted", HttpStatus.FORBIDDEN);
    }
    return this.settingService.updateAdminIPs(userpayload, updateAdminIPsDTO);
  }
}
