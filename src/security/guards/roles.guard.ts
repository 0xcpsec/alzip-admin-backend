
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { UserPayload } from '../payload/user.payload'
import { AdminRole } from 'src/utils/enums'

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) { }

  canActivate(context: ExecutionContext): boolean {
    const role = this.reflector.get<AdminRole>('role', context.getHandler())
    if (!role) {
      return true
    }

    const request = context.switchToHttp().getRequest()
    const user = request.user as UserPayload
    return user && user.role && role == user.role
  }
}
