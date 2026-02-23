import { Body, Controller, Get, HttpException, HttpStatus, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthUser, RolesGuard } from 'src/security';
import { AgentFinanceService } from './agent_finance.service';
import { UserPayload } from 'src/security/payload/user.payload';
import { AgentMoneyLogDTO, CreateDepositDTO, CreateWithdrawDTO, SearchDepositDTO, SearchWithdrawDTO, UpdateDepositDTO, UpdateWithdrawDTO } from 'src/dto';
import { AdminRole } from 'src/utils/enums';

@ApiTags('Agent Finance')
@Controller('')
@UseGuards(RolesGuard)
export class AgentFinanceController {
  constructor(private readonly agentFinanceService: AgentFinanceService) {}

  @Post('/deposit')
  requestDeposit(@AuthUser() user: UserPayload, @Body() dto: CreateDepositDTO) {
    return this.agentFinanceService.requestDeposit(user, dto);
  }

  @Get('/deposit')
  getDepositLog(@AuthUser() userpayload: UserPayload, @Query() searchDTO: SearchDepositDTO) {
    return this.agentFinanceService.getDepositLog(userpayload, searchDTO);
  }

  // only call agent page
  @Get('/deposit/self')
  getSelfDepositLog(@AuthUser() userpayload: UserPayload, @Query() searchDTO: SearchDepositDTO) {
    if(userpayload.role == AdminRole.Admin) {
      throw new HttpException("Permission not granted", HttpStatus.FORBIDDEN);
    }
    return this.agentFinanceService.getSelfDepositLog(userpayload, searchDTO);
  }

  @Patch('/deposit/:id')
  updateDeposit(@AuthUser() userpayload: UserPayload, @Param('id') id: string, @Body() updateDepositDTO: UpdateDepositDTO) {
    return this.agentFinanceService.updateDeposit(userpayload, id, updateDepositDTO)
  }



  @Post('/withdraw')
  requestWithdraw(@AuthUser() user: UserPayload, @Body() dto: CreateWithdrawDTO) {
    return this.agentFinanceService.requestWithdraw(user, dto);
  }

  @Get('/withdraw')
  getWithdrawLog(@AuthUser() userpayload: UserPayload, @Query() searchDTO: SearchWithdrawDTO) {
    return this.agentFinanceService.getWithdrawLog(userpayload, searchDTO);
  }

  // only call agent page
  @Get('/withdraw/self')
  getSelfWithdrawLog(@AuthUser() userpayload: UserPayload, @Query() searchDTO: SearchWithdrawDTO) {
    if(userpayload.role == AdminRole.Admin) {
      throw new HttpException("Permission not granted", HttpStatus.FORBIDDEN);
    }
    return this.agentFinanceService.getSelfWithdrawLog(userpayload, searchDTO);
  }

  @Patch('/withdraw/:id')
  updateWithdraw(@AuthUser() userpayload: UserPayload, @Param('id') id: string, @Body() updateWithdrawDTO: UpdateWithdrawDTO) {
    return this.agentFinanceService.updateWithdraw(userpayload, id, updateWithdrawDTO)
  }




  @ApiOperation({ description: 'This is for only admin.' })
  @Get('/money-log')
  getAgentMoneyLog(@AuthUser() userpayload: UserPayload, @Query() searchDTO: AgentMoneyLogDTO) {
    return this.agentFinanceService.getAgentMoneyLog(userpayload, searchDTO);
  }
}
