
import { Controller, Get, Post, Body, Patch, Param, Query, UseGuards } from '@nestjs/common';
import { AuthUser, RolesGuard } from 'src/security';
import { UserPayload } from 'src/security/payload/user.payload';
import { UserService } from './user.service';
import { UserSearchDTO, CreateUserDTO, UserDepositDTO, UpdateAgentMemoDTO, UpdateUserBetEnableDTO } from 'src/dto';
import { SkipThrottle, Throttle } from '@nestjs/throttler';

@Controller('user')
@UseGuards(RolesGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('/user-buf')
  logUserBuf() {
    return this.userService.logUserBuf();
  }

  @Get()
  getUsers(@Query() searchDTO: UserSearchDTO, @AuthUser() userplayload: UserPayload) {
    return this.userService.getUsers(userplayload, searchDTO);
  }

  @Get('balance/:id')
  getUserBalance(@Param('id') id: string) {
    return this.userService.getUserBalance(id);
  }

  @Post()
  createUser(@Body() createUserDTO: CreateUserDTO, @AuthUser() userpayload: UserPayload) {
    return this.userService.createUser(userpayload, createUserDTO);
  }

  @Get('/check')
  checkUser(@Query() createUserDTO: CreateUserDTO, @AuthUser() userplayload: UserPayload) {
    return this.userService.checkUser(userplayload, createUserDTO.username, createUserDTO.nickname);
  }

  @SkipThrottle()
  @Post('/deposit')
  deposit(@AuthUser() userpayload: UserPayload, @Body() userDepositDTO: UserDepositDTO) {
    return this.userService.deposit(userpayload, userDepositDTO);
  }

  // @Patch('/bet_enable/:username')
  // changeBetEnable(@Param('username') username: string, @Body() updateUserBetEnableDTO: UpdateUserBetEnableDTO, @AuthUser() userpayload: UserPayload, ) {
  //   return this.userService.changeBetEnable(userpayload, username, updateUserBetEnableDTO)
  // }

  @Patch('/memo/:username')
  changeMemo(@Param('username') username: string, @Body() changeUserMemoDTO: UpdateAgentMemoDTO, @AuthUser() userplayload: UserPayload) {
    return this.userService.changeMemo(userplayload, username, changeUserMemoDTO);
  }

  @Patch('/session-expire/:username')
  sessionExpire(@Param('username') username: string, @AuthUser() userpayload: UserPayload) {
    return this.userService.sessionExpire(userpayload, username);
  }
}
