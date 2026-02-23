import { Body, Controller, Delete, Get, HttpException, HttpStatus, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AuthUser, Roles, RolesGuard } from 'src/security';
import { UserPayload } from 'src/security/payload/user.payload';
import { AdminRole } from 'src/utils/enums';
import { AnswerInquiryDTO, CreateInquiryDTO, CreateTemplateDTO, DefaultSearchDTO, GetTemplateDTO, UpdateTemplateDTO } from 'src/dto';
import { CustomerService } from './customer.service';

@Controller('customer')
@UseGuards(RolesGuard)
@Roles(AdminRole.Admin)
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  @Get('/inquiry')
  getInquiries(@AuthUser() userpayload: UserPayload, @Query() searchDTO: DefaultSearchDTO) {
    return this.customerService.getInquiries(userpayload, searchDTO);
  }

  @Post('/inquiry')
  createInquiry(@AuthUser() userpayload: UserPayload, @Body() createInquiryDTO: CreateInquiryDTO) {
    if(userpayload.role == AdminRole.Admin) {
      throw new HttpException("Permission not granted", HttpStatus.FORBIDDEN);
    }
    return this.customerService.createInquiry(userpayload, createInquiryDTO);
  }

  @Patch('/inquiry/:id')
  answerInquiry(@AuthUser() userpayload: UserPayload, @Param('id') id: string, @Body() answerInquiryDTO: AnswerInquiryDTO) {
    if(userpayload.role != AdminRole.Admin) {
      throw new HttpException("Permission not granted", HttpStatus.FORBIDDEN);
    }
    return this.customerService.answerInquiry(userpayload, id, answerInquiryDTO);
  }

  @Get('/template')
  getTemplates(@AuthUser() userpayload: UserPayload, @Query() searchDTO: GetTemplateDTO) {
    if(userpayload.role != AdminRole.Admin) {
      throw new HttpException("Permission not granted", HttpStatus.FORBIDDEN);
    }
    return this.customerService.getTemplates(userpayload, searchDTO);
  }

  @Post('/template')
  createTemplate(@AuthUser() userpayload: UserPayload, @Body() createTemplateDTO: CreateTemplateDTO) {
    if(userpayload.role != AdminRole.Admin) {
      throw new HttpException("Permission not granted", HttpStatus.FORBIDDEN);
    }
    return this.customerService.createTemplate(userpayload, createTemplateDTO);
  }

  @Patch('/template/:id')
  updateTemplate(@AuthUser() userpayload: UserPayload, @Param('id') id: string, @Body() updateTemplateDTO: UpdateTemplateDTO) {
    if(userpayload.role != AdminRole.Admin) {
      throw new HttpException("Permission not granted", HttpStatus.FORBIDDEN);
    }
    return this.customerService.updateTemplate(userpayload, id, updateTemplateDTO);
  }

  @Delete('/template/:id')
  deleteTemplate(@AuthUser() userpayload: UserPayload, @Param('id') id: string) {
    if(userpayload.role != AdminRole.Admin) {
      throw new HttpException("Permission not granted", HttpStatus.FORBIDDEN);
    }
    return this.customerService.deleteTemplate(userpayload, id);
  }
}
