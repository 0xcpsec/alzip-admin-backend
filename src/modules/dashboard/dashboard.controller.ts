import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthUser, Roles, RolesGuard } from 'src/security';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { UserPayload } from 'src/security/payload/user.payload';
  
  @ApiTags('Agent Log')
  @Controller('dashboard')
  @UseGuards(RolesGuard)
  export class DashboardController {
    constructor(private readonly dashboardService: DashboardService) {}
    
    @Get()
    getInfo(@AuthUser() user: UserPayload) {
        return this.dashboardService.getInfo(user);
    }

    // @Get('/statistics')
    // getStatistics(@AuthUser() user: UserPayload) {
    //     return this.dashboardService.getInfo(user);
    // }
  }
  