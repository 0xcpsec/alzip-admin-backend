
import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { AuthUser, Roles, RolesGuard } from 'src/security';
import { TransactionService } from './transaction.service';
import { SearchTransactionDTO } from 'src/dto';
import { Public } from 'src/security/decorators/public.decorator';
@Controller('bet')
@UseGuards(RolesGuard)
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Get('/transaction')
  getTransactionLog(@AuthUser() userpayload, @Query() searchDTO: SearchTransactionDTO) {
    return this.transactionService.getTransactionLog(userpayload, searchDTO);
  }

  @Get()
  getBetLog(@AuthUser() userpayload, @Query() searchDTO: SearchTransactionDTO) {
    return this.transactionService.getBetLog(userpayload, searchDTO);
  }
  
  @Get('/transaction/:roundId')
  @Public()
  getBetDetails(@AuthUser() userPayload, @Param('roundId') roundId: string) {
    return this.transactionService.getBetDetails(userPayload, roundId);
  }
}
