
import { ExtractJwt, Strategy, VerifiedCallback } from 'passport-jwt'
import { PassportStrategy } from '@nestjs/passport'
import { Injectable, Logger, UnauthorizedException } from '@nestjs/common'
import { UserPayload } from '../payload/user.payload'
import { JWT_SECRET } from 'src/utils/constants'


@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {

  logger = new Logger('JwtStrategy')

  constructor(
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: JWT_SECRET,
    })
  }

  async validate(payload: UserPayload , done: VerifiedCallback): Promise<any> {
    //this.logger.debug('validate :: ', payload)
    return done(null, payload)
  }
}

