import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { AuthUser, Roles, RolesGuard } from 'src/security';
import { UserPayload } from 'src/security/payload/user.payload';
import { AgentService } from './agent.service';
import { CreateAgentDTO, AgentSearchDto, UpdateAgentCommissionDTO, AgentManualChargeDTO, UpdateAgentStatusDTO, UpdateAgentMemoDTO, UpdateAgentPasswordDTO, UpdateAgentVendorsDTO, UpdateAgentWithdrawalPasswordDTO, UpdateAgentBankDTO, UpdateAgentPhoneDTO } from 'src/dto';
import { AdminRole } from 'src/utils/enums';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ErrorCode } from 'src/utils/errorcode';
import { Throttle } from '@nestjs/throttler';

@ApiTags('Agent')
@Controller('agent')
@UseGuards(RolesGuard)
export class AgentController {
  constructor(
    private readonly agentService: AgentService
  ) {}

  @ApiOperation({ description: 'Get sub agents.' })
  @Get()
  getAgents(@Query() searchDTO: AgentSearchDto, @AuthUser() userpayload: UserPayload) {
    return this.agentService.getAgents(userpayload, searchDTO);
  }

  @Post()
  createAgent(@Body() createAgentDTO: CreateAgentDTO, @AuthUser() userpayload: UserPayload) {
    if (userpayload.role <= AdminRole.Agent3) {
      throw new HttpException("Permission is not granted", HttpStatus.FORBIDDEN);
    }
    return this.agentService.createAgent(userpayload, createAgentDTO);
  }

  @Get('/double_check/username/:username')
  doubleCheckUsername(@Param('username') username: string) {
    return this.agentService.doubleCheck('username', username);
  }

  @Get('/double_check/nickname/:nickname')
  doubleCheckNickname(@Param('nickname') nickname: string) {
    return this.agentService.doubleCheck('nickname', nickname);
  }

  @Patch('/commission/:username')
  updateAgentCommission(@AuthUser() userpayload: UserPayload, @Param('username') username: string, @Body() updateAgentCommissionDTO: UpdateAgentCommissionDTO) {
    return this.agentService.updateAgentCommission(userpayload, username, updateAgentCommissionDTO);
  }

  @Patch('/manual-charge/:username')
  manualCharge(@AuthUser() userpayload: UserPayload, @Param('username') username: string, @Body() agentManualChargeDTO: AgentManualChargeDTO) {
    return this.agentService.manualCharge(userpayload, username, agentManualChargeDTO);
  }

  @Patch('/status/:username')
  updateAgentStatus(@AuthUser() userpayload: UserPayload, @Param('username') username: string, @Body() updateAgentStatusDTO: UpdateAgentStatusDTO) {
    return this.agentService.updateAgentStatus(userpayload, username, updateAgentStatusDTO);
  }

  @Patch('/memo/:username')
  updateAgentMemo(@AuthUser() userpayload: UserPayload, @Param('username') username: string, @Body() updateAgentMemoDTO: UpdateAgentMemoDTO) {
    return this.agentService.updateAgentMemo(userpayload, username, updateAgentMemoDTO);
  }

  @Patch('/phone/:username')
  updateAgentPhone(@AuthUser() userpayload: UserPayload, @Param('username') username: string, @Body() updateAgentPhoneDTO: UpdateAgentPhoneDTO) {
    return this.agentService.updateAgentPhone(userpayload, username, updateAgentPhoneDTO);
  }

  @Patch('/password/:username')
  updateAgentPassword(@AuthUser() userpayload: UserPayload, @Param('username') username: string, @Body() updateAgentPasswordDTO: UpdateAgentPasswordDTO) {
    return this.agentService.updateAgentPassword(userpayload, username, updateAgentPasswordDTO);
  }

  @Patch('/withdrawal_password/:username')
  updateAgentWithdrawalPassword(@AuthUser() userpayload: UserPayload, @Param('username') username: string, @Body() updateAgentWithdrawalPasswordDTO: UpdateAgentWithdrawalPasswordDTO) {
    return this.agentService.updateAgentWithdrawalPassword(userpayload, username, updateAgentWithdrawalPasswordDTO);
  }

  @Patch('/bank/:username')
  updateAgentBank(@AuthUser() userpayload: UserPayload, @Param('username') username: string, @Body() updateAgentBankDTO: UpdateAgentBankDTO) {
    return this.agentService.updateAgentBank(userpayload, username, updateAgentBankDTO);
  }

  @Patch('/vendors/:username')
  updateAgentVendorList(@AuthUser() userpayload: UserPayload, @Param('username') username: string, @Body() updateAgentVendorsDTO: UpdateAgentVendorsDTO) {
    if(userpayload.role < AdminRole.Admin) {
      throw new HttpException("Permission not granted", HttpStatus.FORBIDDEN);
    }
    return this.agentService.updateAgentVendorList(userpayload, username, updateAgentVendorsDTO);
  }
}
