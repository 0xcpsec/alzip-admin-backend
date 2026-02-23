import { SubscribeMessage, WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import { Socket, Server } from 'socket.io';
import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { AdminRole } from "src/utils/enums";
import { DashboardService } from "../dashboard/dashboard.service";
import { UserPayload } from "src/security/payload/user.payload";
import { SocketMessageCode, SocketMessageEvent } from "src/utils/messagecode";

@WebSocketGateway({
    cors: {
        origin: '*',
    },
    transports: ['websocket']
})

@Injectable()
export class GatewayService {
    constructor(
        private readonly jwtService: JwtService,
        private readonly dashboardService: DashboardService,
    ) {
    }
    
    @WebSocketServer() server: Server;

    afterInit(server: Server) {
        server.use(async (client: Socket, next: any) => {
            let loginResult = await this.socketLogin(client);
            if(loginResult) {
                next();
            } else {
                client.disconnect();
            }
        })
    }
    
    handleDisconnect(client: Socket) {
        client.disconnect();
    }
    
    async handleConnection(client: Socket, ...args: any[]) {
        if(client.rooms.has('admin') || client.rooms.has('agent')) {
            const tokenVerified = await this.jwtService.verify(client.handshake.auth.token)
            const badgeInfo = await this.dashboardService.getBadgeInfo({
                username: tokenVerified.username,
                role: tokenVerified.role
            } as UserPayload);

            client.emit(SocketMessageEvent, {
                code: SocketMessageCode.Badge,
                badge: badgeInfo
            });
        }
    }

    async socketLogin(client: Socket) {
        try {
            const token = client.handshake.auth.token;
            const tokenVerified = await this.jwtService.verify(token)
            if(tokenVerified.role < AdminRole.Admin) {
                client.join('agent');
                client.join(`agent_${tokenVerified.role}_${tokenVerified.username}`);
            } else {
                client.join(`admin`);
            }
            return true;
        } catch(error: any) {
            return false;
        }
    }

    sendMessage(channel: string, event: string, body: any) {
        this.server.to(channel).emit(event, body)
    }

    @SubscribeMessage(SocketMessageEvent) // from client backend
    async handleEvent(client: Socket, data: any): Promise<boolean> {
        switch(data.code) {
            case SocketMessageCode.HeartBeat:
                client.emit(SocketMessageEvent, {
                    code: SocketMessageCode.HeartBeat,
                    servertime: new Date().getTime()
                });
                break;
            default:
                break;
        }
        return true;
    }
}