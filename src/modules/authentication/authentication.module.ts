import { Module } from '@nestjs/common';
import { AuthenticationService } from './authentication.service';
import { AuthenticationController } from './authentication.controller';
import { JwtStrategy } from 'src/security/passport/passport.jwt.strategy';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { JWT_SECRET } from 'src/utils/constants';
import { AdminSchema, ProviderAccountSchema, UserSchema } from 'src/entities';
import { MongooseModule } from '@nestjs/mongoose';
import { SettingSchema } from 'src/entities/setting.entity';

@Module({
  imports:[
    PassportModule,
    JwtModule.register({
      secret: JWT_SECRET,
      signOptions: { expiresIn: '2h' },
    }),
    MongooseModule.forFeature([
      { name: "Admin", schema: AdminSchema },
      { name: "User", schema: UserSchema },
      { name: "Setting", schema: SettingSchema },
      { name: "ProviderAccount", schema: ProviderAccountSchema }
    ]),
  ],
  controllers: [AuthenticationController],
  providers: [AuthenticationService, JwtStrategy ],
  exports: [AuthenticationService]
})
export class AuthenticationModule {}
