import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CustomerController } from './customer.controller';
import { CustomerService } from './customer.service';
import { Admin, AdminSchema, Inquiry, InquirySchema, Message, MessageCampaign, MessageCampaignSchema, MessageSchema, Template, TemplateSchema } from 'src/entities';
import { AdminLogModule } from '../admin_log/admin_log.module';
import { GatewayModule } from '../socket/gateway.module';
@Module({
  imports:[
    MongooseModule.forFeature([
      { name: Admin.name, schema: AdminSchema },
      { name: Inquiry.name, schema: InquirySchema },
      { name: Message.name, schema: MessageSchema },
      { name: MessageCampaign.name, schema: MessageCampaignSchema },
      { name: Template.name, schema: TemplateSchema },
    ]),
    AdminLogModule,
    GatewayModule
  ],
  controllers: [CustomerController],
  providers: [CustomerService],
  exports: [CustomerService]
})
export class CustomerModule {}
