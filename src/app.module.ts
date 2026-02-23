import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AdminSeederService } from './admin-seeder.service';
import { AgentModule, AuthenticationModule, UserModule, GameModule, TransactionModule, ProviderPBetSWModule, SeamlessWalletModule, AgentFinanceModule, CustomerModule, GatewayModule } from './modules';
import { AuthGuard } from './security';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { JWT_SECRET } from './utils/constants';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { AdminLogModule } from './modules/admin_log/admin_log.module';
import { SettingModule } from './modules/setting/setting.module';
import { StatisticsModule } from './modules/statistics/statistics.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AdminSchema, VendorSchema } from './entities';
import { Setting, SettingSchema } from './entities/setting.entity';

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/alzip'),
    MongooseModule.forFeature([
      { name: 'Admin', schema: AdminSchema },
      { name: 'Vendor', schema: VendorSchema },
      { name: Setting.name, schema: SettingSchema },
    ]),
    AuthenticationModule,
    DashboardModule,
    AgentModule,
    UserModule,
    GameModule,
    TransactionModule,
    ProviderPBetSWModule,
    SeamlessWalletModule,
    AgentFinanceModule,
    AdminLogModule,
    SettingModule,
    StatisticsModule,
    CustomerModule,
    GatewayModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    JwtModule.register({
      secret: JWT_SECRET,
      signOptions: { expiresIn: '2h' },
    }),
    ThrottlerModule.forRoot([{
      ttl: 10000,
      limit: 30
    }]),
  ],
  controllers: [AppController],
  providers: [AppService, AdminSeederService, {
    provide: APP_GUARD,
    useClass: AuthGuard,
  },
  {
    provide: APP_GUARD,
    useClass: ThrottlerGuard
  }],
})
export class AppModule {}
