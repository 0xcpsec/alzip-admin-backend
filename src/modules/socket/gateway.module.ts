import { Module } from '@nestjs/common';
import { GatewayService } from './gateway.service';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { JWT_SECRET } from 'src/utils/constants';
import { DashboardModule } from '../dashboard/dashboard.module';
import { MongooseModule } from '@nestjs/mongoose';
import { InquirySchema, UserSchema } from 'src/entities';

@Module({
  imports:[
    PassportModule,
    JwtModule.register({
      secret: JWT_SECRET,
      signOptions: { expiresIn: '10' },
    }),
    MongooseModule.forFeature([
      { name: 'User', schema: UserSchema },
      { name: 'Inquiry', schema: InquirySchema },
    ]),
    DashboardModule
  ],
  controllers: [],
  providers: [GatewayService],
  exports: [GatewayService]
})
export class GatewayModule {}
