
import { Controller, Get, Body, Patch, Query, UseGuards } from '@nestjs/common';
import { AuthUser, RolesGuard } from 'src/security';
import { UserPayload } from 'src/security/payload/user.payload';
import { GameService } from './game.service';
import { GetGameURLDTO, GetSportUrlDTO, SearchCasinoDTO, UpdateGameActiveDTO, UpdateGameMaxWinDTO } from 'src/dto';
import { Throttle } from '@nestjs/throttler';
import { UserIP } from 'src/security/decorators/ip.decorator';

@Controller()
@UseGuards(RolesGuard)
export class GameController {
  constructor(private readonly gameService: GameService) {}

  @Get('/vendor')
  getVendorList(@AuthUser() userpayload: UserPayload, @Query() searchDTO: SearchCasinoDTO) {
    return this.gameService.getVendorList(userpayload, searchDTO);
  }

  @Get('/vendor/other')
  getOtherVendorList(@AuthUser() userpayload: UserPayload) {
    return this.gameService.getOtherVendorList(userpayload);
  }

  @Throttle({ default: { limit: 3, ttl: 1000 }})
  @Get('/lobby')
  getLobbyList(@AuthUser() userpayload: UserPayload, @Query() searchDTO: SearchCasinoDTO) {
    return this.gameService.getLobbyList(userpayload, searchDTO);
  }

  @Throttle({ default: { limit: 3, ttl: 1000 }})
  @Get('/game')
  getGameList(@AuthUser() userpayload: UserPayload, @Query() searchDTO: SearchCasinoDTO) {
    return this.gameService.getGameList(userpayload, searchDTO);
  }

  @Patch('/game/active')
  updateGameActive(@AuthUser() userpayload: UserPayload, @Body() updateGameActiveDTO: UpdateGameActiveDTO) {
    return this.gameService.updateGameActive(userpayload, updateGameActiveDTO);
  }

  @Patch('/game/max-win')
  updateGameMaxWin(@AuthUser() userpayload: UserPayload, @Body() updateGameMaxWinDTO: UpdateGameMaxWinDTO) {
    return this.gameService.updateGameMaxWin(userpayload, updateGameMaxWinDTO);
  }

  @Throttle({ default: { limit: 2, ttl: 1000 }})
  @Get('/game-url')
  getGameUrl(@Query() getGameUrlDTO: GetGameURLDTO, @AuthUser() userpayload: UserPayload, @UserIP() ip: string) {
    if(!getGameUrlDTO.ip) getGameUrlDTO.ip = ip;
    return this.gameService.getGameUrl(userpayload, getGameUrlDTO);
  }

  @Throttle({ default: { limit: 2, ttl: 1000 }})
  @Get('/sport-url')
  getSportUrl(@Query() getSportUrlDTO: GetSportUrlDTO, @AuthUser() userpayload: UserPayload) {
    return this.gameService.getSportUrl(userpayload, getSportUrlDTO);
  }
}
