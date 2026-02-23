import { ExecutionContext, Injectable, Logger } from '@nestjs/common'
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { AuthGuard as NestAuthGuard } from '@nestjs/passport'
import { AgentService } from 'src/modules/agents/agent.service';
import { ApiType } from 'src/utils/enums';
import { UserPayload } from '../payload/user.payload';

@Injectable()
export class AuthGuard extends NestAuthGuard('jwt') {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly agentService: AgentService
  ) {
    super();
  }
  async canActivate(context: ExecutionContext): Promise<any> {
    const isPublic = this.reflector.get<boolean>(
      'isPublic',
      context.getHandler()
    );
    if (isPublic) {
      return true;
    }
    const request = context.switchToHttp().getRequest();
    const api_key = request.headers['api-key'];
    if(!!api_key) {
      const agent = await this.agentService.getAgentByApiKey(api_key);
      if(!!agent) {
        const userpayload = {
          username: agent.username,
          role: agent.role,
          from: ApiType.API
        } as UserPayload;
        request.user = userpayload;
        return true;
      }
    }

    return super.canActivate(context);
  }
}
