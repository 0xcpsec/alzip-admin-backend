import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const UserIP = createParamDecorator((data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    let ip = request.headers['cf-connecting-ip'] || request.connection.remoteAddress;
    // let ip = request.headers['x-forwarded-for'] || request.connection.remoteAddress;
    return ip;
});