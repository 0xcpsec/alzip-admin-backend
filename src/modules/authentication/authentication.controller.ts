import { Controller, Get, Post, Body, Patch, Param, Delete, Ip } from '@nestjs/common';
import { AuthUser, Roles } from 'src/security';
import { Public } from 'src/security/decorators/public.decorator';
import { UserPayload } from 'src/security/payload/user.payload';
import { AuthenticationService } from './authentication.service';
import { SignInDTO, UpdatePasswordDTO } from 'src/dto';
import { ApiTags } from '@nestjs/swagger';
import { AdminRole } from 'src/utils/enums';
import { Throttle } from '@nestjs/throttler';
import { UserIP } from 'src/security/decorators/ip.decorator';

@ApiTags('Account')
@Controller('auth')
export class AuthenticationController {
  constructor(private readonly authenticationService: AuthenticationService) {}

  @Throttle({ default: { limit: 3, ttl: 1000 }})
  @Post('/signin')
  @Public()
  signin(@Body() siginDTO: SignInDTO, @UserIP() ip: string) {
    return this.authenticationService.signin(siginDTO, ip);
  }

  @Throttle({ default: { limit: 3, ttl: 1000 }})
  @Post('/partner-signin')
  @Public()
  partnerSignin(@Body() signinDTO: SignInDTO) {
    return this.authenticationService.partnerSignin(signinDTO);
  }

  @Throttle({ default: { limit: 3, ttl: 1000 }})
  @Get('/token')
  verifyToken(@AuthUser() user: UserPayload, @UserIP() ip: string)
  {
    return this.authenticationService.verifyToken(user, ip);
  }

  @Get('/provider')
  @Roles(AdminRole.Admin)
  getProviders(@AuthUser() user: UserPayload)
  {
    return this.authenticationService.getProviders(user);
  }

  @Get('/my-info')
  getMyInfo(@AuthUser() user: UserPayload) {
    return this.authenticationService.getMyInfo(user);
  }

  // @Patch('/password')  
  // updatePassword(@Body() updatePasswordDto: UpdatePasswordDTO, @AuthUser() user: UserPayload) {
  //   return this.authenticationService.updatePassword(user, updatePasswordDto);
  // }
}
