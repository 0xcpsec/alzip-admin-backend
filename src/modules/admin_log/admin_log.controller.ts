import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { AuthUser, Roles, RolesGuard } from 'src/security';
import { AdminLogService } from "./admin_log.service";
import { UserPayload } from "src/security/payload/user.payload";
import { SearchAdminLogDTO } from "src/dto";

@Controller('admin-log')
@UseGuards(RolesGuard)
export class AdminLogController {
  constructor(private readonly adminLogService: AdminLogService) {}

  @Get()
  getLogs(@AuthUser() user: UserPayload, @Query() searchDTO: SearchAdminLogDTO) {
    return this.adminLogService.getLogs(user, searchDTO);
  }
}