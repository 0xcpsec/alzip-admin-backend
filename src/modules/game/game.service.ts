

import { HttpException, HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
// import { compare, hash } from 'bcrypt'
import { Game, Lobby, Vendor, User, Admin, IAgentVendor, AgentGameSetting } from 'src/entities';
import { GetGameURLDTO, GetSportUrlDTO, GetTokenDTO, SearchCasinoDTO, UpdateGameActiveDTO, UpdateGameMaxWinDTO } from 'src/dto';
import { UserPayload } from 'src/security/payload/user.payload';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AdminLogType, AdminRole, AgentStatus, Provider } from 'src/utils/enums';
import { ErrorCode } from 'src/utils/errorcode';
import { ProviderPBetSWService } from '../provider_pbetsw/provider_pbetsw.service';
import { IGame, IUserBuf, casinobuf, userbuf } from 'src/utils/global';
import { AdminLogService } from '../admin_log/admin_log.service';
import { CasinoVendors } from 'src/utils/constants';
import { UserService } from '../users/user.service';

@Injectable()
export class GameService {
    logger = new Logger(GameService.name);
    constructor(
        private readonly providerPBetSWService: ProviderPBetSWService,
        private readonly adminLogService: AdminLogService,
        private readonly userService: UserService,
        @InjectModel('Admin') private adminModel: Model<Admin>,
        @InjectModel('User') private userModel: Model<User>,
        @InjectModel('Vendor') private vendorModel: Model<Vendor>,
        @InjectModel('Lobby') private lobbyModel: Model<Lobby>,
        @InjectModel('Game') private gameModel: Model<Game>,
        @InjectModel('AgentGameSetting') private agentgamesettingModel: Model<AgentGameSetting>,
    ) {
        this.init()
        // this.vendorModel.create(CasinoVendors);
    }

    async init() {
        casinobuf.vendors = await this.vendorModel.find();
        casinobuf.games = await this.gameModel.find().select("+provider");
        casinobuf.agentgamesettings = await this.agentgamesettingModel.find();
    }

    async getVendorList(userpayload: UserPayload, searchDTO: SearchCasinoDTO) {
        const page = searchDTO.page || 1;
        const limit = searchDTO.limit || 1000;
        let query: any = {};
        if(searchDTO.search) {
            query.vendor = { $regex: searchDTO.search, '$options': 'i' }
        }
        if(userpayload.role == AdminRole.Admin) {
            if (searchDTO.provider) {
                query[`name.${searchDTO.provider}`] = {$ne: null};
            }
            const vendors = await this.vendorModel.find(query).skip((page - 1) * limit).limit(limit);
            const total = await this.vendorModel.countDocuments(query);
            return {
                total: total,
                vendors: vendors
            }
        } else {
            const agent = await this.adminModel.findOne({username: userpayload.username});
            const parnet8Agent = await this.getParent8Agent(agent);
            const vendornames = [] as string[];
            for(let i = 0 ; i < parnet8Agent.vendors.length ; i ++) {
                vendornames.push(parnet8Agent.vendors[i].vendor);
            }
            const vendors = await this.vendorModel.find({ ...query, vendor: {$in: vendornames} }).skip((page - 1) * limit).limit(limit).select({ _id: false, name: false });
            const total = await this.vendorModel.countDocuments({ ...query, vendor: {$in: vendornames} });
            
            // for(let i = 0 ; i < vendors.length ; i ++) {
            //     let index = agent.vendors.findIndex((x: IAgentVendor) => x.vendor == vendors[i].vendor);
            //     vendors[i].vendor = vendors[i].name[agent.vendors[index].provider];
            // }
            return {
                total: total,
                vendors: vendors
            }
        }
    }

    async getOtherVendorList(userpayload: UserPayload) {
        if(userpayload.role == AdminRole.Admin) {
            const query = { 'name.pbetsw': { $ne: null } };
            const vendors = await this.vendorModel.find(query);
            return vendors;
        } else {
            const agent = await this.adminModel.findOne({username: userpayload.username});
            const parnet8Agent = await this.getParent8Agent(agent);
            const vendornames = parnet8Agent.vendors.map((v) => v.vendor);
            const vendors = await this.vendorModel.find({ vendor: { $in: vendornames } }).select({ _id: false, name: false });
            return vendors;
        }
    }

    async getLobbyList(userpayload: UserPayload, searchDTO: SearchCasinoDTO) {
        const page = searchDTO.page || 1;
        const limit = searchDTO.limit || 1000;
        if(userpayload.role == AdminRole.Admin) {
            let query: any = {};
            if(searchDTO.provider) {
               query.provider = searchDTO.provider;
            }
            if(searchDTO.vendor) {
                // const vendor = await this.vendorModel.findOne({vendor: searchDTO.vendor});
                // if(!vendor) {
                //     return {
                //         total: 0,
                //         lobbies: []
                //     }
                // }
                // query.vendor = vendor[searchDTO.provider];
                query.vendor = searchDTO.vendor;
            }
            if(searchDTO.search) {
                query.title = {$regex: searchDTO.search, '$options': 'i'}
            }
            const lobbies = await this.lobbyModel.find(query).skip((page - 1) * limit).limit(limit);
            const total = await this.lobbyModel.countDocuments(query);
            return {
                total: total,
                lobbies: lobbies
            }
        } else {
            const agent = await this.adminModel.findOne({ username: userpayload.username });
            const parnet8Agent = await this.getParent8Agent(agent);
            let vendornames = [] as string[];
            for(let i = 0 ; i < parnet8Agent.vendors.length ; i ++) {
                vendornames.push(parnet8Agent.vendors[i].vendor);
            }
            if(searchDTO.vendor) {
                let index = vendornames.indexOf(searchDTO.vendor);
                if(index < 0) vendornames = [];
                else vendornames = vendornames.splice(index, 1);
            }
            const vendors = await this.vendorModel.find({vendor: {$in: vendornames}});
            let lobbies = [] as Lobby[];
            for(let i = 0 ; i < vendors.length ; i ++) {
                let query: any = {};
                let index = parnet8Agent.vendors.findIndex((x: IAgentVendor) => x.vendor == vendors[i].vendor);
                query.provider = parnet8Agent.vendors[index].provider;
                query.vendor = vendors[i].vendor;
                if(searchDTO.search) {
                    query.title = {$regex: searchDTO.search, '$options': 'i'}
                }
                lobbies = lobbies.concat(await this.lobbyModel.find(query).select({provider: false, _id: false}));
            }
            return {
                total: lobbies.length,
                lobbies: lobbies.splice((page - 1) * limit, limit)
            }
        }
    }

    async getGameList(userpayload: UserPayload, searchDTO: SearchCasinoDTO) {
        const page = searchDTO.page || 1;
        const limit = searchDTO.limit || 10000;
        if(userpayload.role == AdminRole.Admin) {
            let query: any = {};
            if(searchDTO.provider) {
               query.provider = searchDTO.provider;
            }
            if(searchDTO.vendor) {
                // const vendor = await this.gameModel.findOne({vendor: searchDTO.vendor});
                // if(!vendor) {
                //     return {
                //         total: 0,
                //         games: []
                //     }
                // }
                // query.vendor = vendor[searchDTO.provider];
                query.vendor = searchDTO.vendor;
            }
            if(searchDTO.search) {
                query["$or"] = [
                    { title: {$regex: searchDTO.search, '$options': 'i'} },
                    { "langs.ko": {$regex: searchDTO.search, '$options': 'i'} }
                ]
            }
            const games = await this.gameModel.find(query).select("+provider").sort({rank: -1}).skip((page - 1) * limit).limit(limit);
            const total = await this.gameModel.countDocuments(query);
            return {
                total: total,
                games: games
            }
        } else {
            const agent = await this.adminModel.findOne({ username: userpayload.username });
            const parnet8Agent = await this.getParent8Agent(agent);
            let vendornames = [] as string[];
            for(let i = 0 ; i < parnet8Agent.vendors.length ; i ++) {
                vendornames.push(parnet8Agent.vendors[i].vendor);
            }
            if(searchDTO.vendor) {
                let index = vendornames.indexOf(searchDTO.vendor);
                if(index < 0) vendornames = [];
                else vendornames = vendornames.splice(index, 1);
            }
            const vendors = await this.vendorModel.find({vendor: {$in: vendornames}});
            let games = [] as Game[];
            for(let i = 0 ; i < vendors.length ; i ++) {
                let query: any = {};
                let index = parnet8Agent.vendors.findIndex((x: IAgentVendor) => x.vendor == vendors[i].vendor);
                query.provider = parnet8Agent.vendors[index].provider;
                query.vendor = vendors[i].vendor;
                if(searchDTO.search) {
                    query["$or"] = [
                        { title: {$regex: searchDTO.search, '$options': 'i'} },
                        { "langs.ko": {$regex: searchDTO.search, '$options': 'i'} }
                    ]
                }
                games = games.concat(await this.gameModel.find(query).select("+provider").sort({rank: -1}));
            }
            const total = games.length;
            games = games.splice((page - 1) * limit, limit);
            const gameList = [] as any[];
            for(let i = 0 ; i < games.length ; i ++) {
                let index = casinobuf.agentgamesettings.findIndex((x: AgentGameSetting) => x.agent.username == userpayload.username && x.id == games[i].id && x.vendor == games[i].vendor && x.provider == games[i].provider);
                gameList.push({
                    id: games[i].id,
                    vendor: games[i].vendor,
                    title: games[i].title,
                    type: games[i].type ?? '',
                    thumbnail: games[i].thumbnail,
                    game_provider: games[i].game_provider,
                    langs: games[i].langs,
                    active: games[i].active && (index < 0 ? true : casinobuf.agentgamesettings[index].active),
                    max_win: (index > -1 && casinobuf.agentgamesettings[index].max_win > 0) && casinobuf.agentgamesettings[index].max_win
                })
            }
            return {
                total: total,
                games: gameList
            }
        }
    }

    async updateGameActive(userpayload: UserPayload, updateGameActiveDTO: UpdateGameActiveDTO) {
        if(userpayload.role == AdminRole.Admin && !updateGameActiveDTO.provider) {
            throw new HttpException({
                code: ErrorCode.NOT_EXSIT_GAME_ID,
                message: "Can't find the game"
            }, HttpStatus.BAD_REQUEST);
        }
        if(userpayload.role == AdminRole.Admin) {
            const game = await this.gameModel.findOne({provider: updateGameActiveDTO.provider, vendor: updateGameActiveDTO.vendor, id: updateGameActiveDTO.id});
            if(!game) {
                throw new HttpException({
                    code: ErrorCode.NOT_EXSIT_GAME_ID,
                    message: "Can't find the game"
                }, HttpStatus.BAD_REQUEST);
            }
            await this.gameModel.findOneAndUpdate({provider: updateGameActiveDTO.provider, vendor: updateGameActiveDTO.vendor, id: updateGameActiveDTO.id}, {
                $set: {
                    active: updateGameActiveDTO.active
                }
            });
            await this.adminLogService.createLog({role: AdminRole.Admin, username: userpayload.username, refer: null} as Admin, AdminLogType.UpdateGame, `Update game status:::{provider=${updateGameActiveDTO.provider}, vendor=${updateGameActiveDTO.vendor}, gameid=${updateGameActiveDTO.id}, active=${updateGameActiveDTO.active}`);
            let index = casinobuf.games.findIndex((g) => g.provider == updateGameActiveDTO.provider && g.vendor == updateGameActiveDTO.vendor && g.id == updateGameActiveDTO.id )
            if (index > -1) {
                casinobuf.games[index].active = updateGameActiveDTO.active;
            }
            await this.agentgamesettingModel.updateMany({provider: updateGameActiveDTO.provider, vendor: updateGameActiveDTO.vendor, id: updateGameActiveDTO.id}, {
                $set: {
                    active: updateGameActiveDTO.active
                }
            });
            const agentgamesettings = await this.agentgamesettingModel.find({provider: updateGameActiveDTO.provider, vendor: updateGameActiveDTO.vendor, id: updateGameActiveDTO.id});
            for(let i = 0 ; i < agentgamesettings.length ; i ++) {
                index = casinobuf.agentgamesettings.findIndex((x: AgentGameSetting) => x.agent.username == agentgamesettings[i].agent.username && x.provider == updateGameActiveDTO.provider && x.vendor == updateGameActiveDTO.vendor && x.id == updateGameActiveDTO.id)
                if(index > -1) {
                    casinobuf.agentgamesettings[index].active = updateGameActiveDTO.active;
                }
            }
            return true;
        } else {
            const agent = await this.adminModel.findOne({ username: userpayload.username });
            const parnet8Agent = await this.getParent8Agent(agent);        
            let vendor_index = parnet8Agent.vendors.findIndex((x: IAgentVendor) => x.vendor == updateGameActiveDTO.vendor);
            if(vendor_index < 0) {
                throw new HttpException({
                    code: ErrorCode.NOT_EXSIT_GAME_ID,
                    message: "Can't find the game"
                }, HttpStatus.BAD_REQUEST);
            }
            const game = await this.gameModel.findOne({provider: parnet8Agent.vendors[vendor_index].provider, vendor: updateGameActiveDTO.vendor, id: updateGameActiveDTO.id});
            if(!game) {
                throw new HttpException({
                    code: ErrorCode.NOT_EXSIT_GAME_ID,
                    message: "Can't find the game"
                }, HttpStatus.BAD_REQUEST);
            }
            if(game.active == false && updateGameActiveDTO.active == true) {
                throw new HttpException({
                    code: ErrorCode.GAME_DISABLED_FROM_ADMIN,
                    message: "This game was disabled from admin, you can't change it."
                }, HttpStatus.BAD_REQUEST);
            }
            const agentGameSetting = await this.agentgamesettingModel.findOne({"agent.username": userpayload.username, provider: parnet8Agent.vendors[vendor_index].provider, vendor: updateGameActiveDTO.vendor, id: updateGameActiveDTO.id});
            if(!agentGameSetting) {
                await this.agentgamesettingModel.create({
                    agent: {
                        role: userpayload.role,
                        username: userpayload.username
                    },
                    id: updateGameActiveDTO.id,
                    vendor: updateGameActiveDTO.vendor,
                    provider: parnet8Agent.vendors[vendor_index].provider,
                    active: updateGameActiveDTO.active
                });
                casinobuf.agentgamesettings.push({
                    agent: {
                        role: userpayload.role,
                        username: userpayload.username
                    },
                    id: updateGameActiveDTO.id,
                    vendor: updateGameActiveDTO.vendor,
                    provider: parnet8Agent.vendors[vendor_index].provider,
                    active: updateGameActiveDTO.active,
                    max_win: 0
                })
                return true;
            }
            await this.agentgamesettingModel.updateOne({"agent.username": userpayload.username, provider: parnet8Agent.vendors[vendor_index].provider, vendor: updateGameActiveDTO.vendor, id: updateGameActiveDTO.id}, {
                $set: {
                    active: updateGameActiveDTO.active
                }
            });
            let index = casinobuf.agentgamesettings.findIndex((x: AgentGameSetting) => x.agent.username == userpayload.username && x.provider == parnet8Agent.vendors[vendor_index].provider && x.vendor == updateGameActiveDTO.vendor && x.id == updateGameActiveDTO.id);
            if(index > -1) {
                casinobuf.agentgamesettings[index].active = updateGameActiveDTO.active;
            }
            return true;
        }
    }

    async updateGameMaxWin(userpayload: UserPayload, updateGameMaxWinDTO: UpdateGameMaxWinDTO) {
        const agent = await this.adminModel.findOne({ username: userpayload.username });
        const parnet8Agent = await this.getParent8Agent(agent);        
        let vendor_index = parnet8Agent.vendors.findIndex((x: IAgentVendor) => x.vendor == updateGameMaxWinDTO.vendor);
        if(vendor_index < 0) {
            throw new HttpException({
                code: ErrorCode.NOT_EXSIT_GAME_ID,
                message: "Can't find the game"
            }, HttpStatus.BAD_REQUEST);
        }
        const agentGameSetting = await this.agentgamesettingModel.findOne({"agent.username": userpayload.username, provider: parnet8Agent.vendors[vendor_index].provider, vendor: updateGameMaxWinDTO.vendor, id: updateGameMaxWinDTO.id});
        if(!agentGameSetting) {
            await this.agentgamesettingModel.create({
                agent: {
                    role: userpayload.role,
                    username: userpayload.username
                },
                id: updateGameMaxWinDTO.id,
                vendor: updateGameMaxWinDTO.vendor,
                provider: parnet8Agent.vendors[vendor_index].provider,
                active: true,
                max_win: updateGameMaxWinDTO.max_win
            });
            casinobuf.agentgamesettings.push({
                agent: {
                    role: userpayload.role,
                    username: userpayload.username
                },
                id: updateGameMaxWinDTO.id,
                vendor: updateGameMaxWinDTO.vendor,
                provider: parnet8Agent.vendors[vendor_index].provider,
                active: true,
                max_win: updateGameMaxWinDTO.max_win
            })
            return true;
        }
        await this.agentgamesettingModel.updateOne({"agent.username": userpayload.username, provider: parnet8Agent.vendors[vendor_index].provider, vendor: updateGameMaxWinDTO.vendor, id: updateGameMaxWinDTO.id}, {
            $set: {
                max_win: updateGameMaxWinDTO.max_win
            }
        });
        let index = casinobuf.agentgamesettings.findIndex((x: AgentGameSetting) => x.agent.username == userpayload.username && x.provider == parnet8Agent.vendors[vendor_index].provider && x.vendor == updateGameMaxWinDTO.vendor && x.id == updateGameMaxWinDTO.id);
        if(index > -1) {
            casinobuf.agentgamesettings[index].max_win = updateGameMaxWinDTO.max_win;
        }
        return true;
    }

    async getGameUrl(userpayload: UserPayload, getGameUrlDTO: GetGameURLDTO) {
        const agent = await this.adminModel.findOne({username: userpayload.username});
        let user = await this.userModel.findOne({username: getGameUrlDTO.username}).select("+ids");
        if(!user || user.agent_username != agent.username) {
            throw new HttpException({
                code: ErrorCode.NOT_EXIST_USERNAME,
                message: "can't find user"
            }, HttpStatus.FORBIDDEN);
        }

        // const gameType = getGameType(getGameUrlDTO.vendor);
        // const isBetEnable = getBetEnable(gameType, user.bet_enable);
        // if(!isBetEnable) {
        //     throw new HttpException({
        //         code: ErrorCode.ACCOUNT_SUSPENDED,
        //         message: "user's account was blocked."
        //     }, HttpStatus.FORBIDDEN);
        // }
        if(!agent || agent.status != AgentStatus.Active) {
            throw new HttpException({
                code: ErrorCode.ACCOUNT_SUSPENDED,
                message: "Agent's account was suspended."
            }, HttpStatus.BAD_REQUEST);
        }

        const parnet8Agent = await this.getParent8Agent(agent);        
        // return parnet8Agent;
        // return getGameUrlDTO.vendor;
        const vendor = await this.vendorModel.findOne({vendor: getGameUrlDTO.vendor});
        // return vendor;
        let index = parnet8Agent.vendors.findIndex((x: IAgentVendor) => x.vendor == getGameUrlDTO.vendor);
        // return index;
        if(index < 0) {
            throw new HttpException({
                code: ErrorCode.GET_TOKEN_FAILED,
                message: "Get token was failed."
            }, HttpStatus.INTERNAL_SERVER_ERROR);
        }

        // PBetSW: game_id is not used for launch URL
        const agentgamesetting_index = casinobuf.agentgamesettings.findIndex((x: AgentGameSetting) => x.agent.username == agent.username && x.id == getGameUrlDTO.game_id && x.vendor == getGameUrlDTO.vendor && x.provider == parnet8Agent.vendors[index].provider);
        if(agentgamesetting_index > -1 && !casinobuf.agentgamesettings[agentgamesetting_index].active) {
            throw new HttpException({
                code: ErrorCode.GAME_BLOCKED,
                message: "game was blocked"
            }, HttpStatus.FORBIDDEN)
        }
        if(!user.ids[parnet8Agent.vendors[index].provider]) {
            user = await this.userService.checkUser(userpayload, user.username, user.nickname);
        }
        const gameUrlResult = await this.getProviderService(parnet8Agent.vendors[index].provider).getGameUrl(user.ids[parnet8Agent.vendors[index].provider], user.nickname, getGameUrlDTO.game_id, vendor.name[parnet8Agent.vendors[index].provider], getGameUrlDTO.ip, getGameUrlDTO.platform);
        if(!gameUrlResult.success) {
            if(gameUrlResult.code == 27) {
                throw new HttpException({
                    code: ErrorCode.ALREADY_LOGIN_GAME,
                    message: "Already login to the game."
                }, HttpStatus.INTERNAL_SERVER_ERROR);
            } else {
                throw new HttpException({
                    code: gameUrlResult.code,
                    message: "Get game url is failed."
                }, HttpStatus.INTERNAL_SERVER_ERROR);
            }
        }
        await this.userModel.updateOne({username: getGameUrlDTO.username}, {
            $set: {
                last_access_at: new Date()
            }
        });

        let user_index = userbuf.findIndex((x: IUserBuf) => x.username == getGameUrlDTO.username);
        if(user_index < 0) {
            userbuf.push({
                _id: user._id.toString(),
                username: user.username,
                nickname: user.nickname,
                ids: user.ids,
                refer: user.refer,
                agent_username: user.agent_username,
                balance: user.balance,
                current_game: getGameUrlDTO.game_id,
                transactions: [],
                stack_transactions: []
            });
        } else {
            userbuf[user_index].current_game = getGameUrlDTO.game_id;
        }
        return gameUrlResult;
    }

    async getSportUrl(userpayload: UserPayload, getSportUrlDTO: GetSportUrlDTO) {
        
    }

    getProviderService(provider: Provider) {
        if (provider === Provider.PBetSW) return this.providerPBetSWService;
        return this.providerPBetSWService;
    }

    async getParent8Agent(agent: Admin): Promise<Admin> {
        if(agent.role == AdminRole.Agent8) return agent;
        if(agent.role == AdminRole.Admin) return null;
        const agent8 = await this.adminModel.findOne({ username: agent.refer.agent8 });
        return agent8;
    }
}
