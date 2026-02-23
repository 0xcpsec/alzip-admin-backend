import {
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
// import { compare, hash } from 'bcrypt'
import { UserPayload } from 'src/security/payload/user.payload';
import { AdminRole, AgentStatus, ApiType, Provider } from 'src/utils/enums';
import { Admin, ProviderAccount, User } from 'src/entities';
import { SignInDTO, UpdatePasswordDTO } from 'src/dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ErrorCode } from 'src/utils/errorcode';
import { getBasicAccountInfo } from 'src/utils/general';
import { Setting } from 'src/entities/setting.entity';

@Injectable()
export class AuthenticationService {
  protected readonly logger = new Logger(AuthenticationService.name);
  constructor(
    private readonly jwtService: JwtService,
    @InjectModel('Admin') private adminModel: Model<Admin>,
    @InjectModel('User') private userModel: Model<User>,
    @InjectModel('Setting') private settingModel: Model<Setting>,
    @InjectModel('ProviderAccount')
    private providerAccountModel: Model<ProviderAccount>,
  ) {}
  async signin(signinDTO: SignInDTO, ip: string): Promise<any> {
    const setting = await this.settingModel.findOne();
    // if(!!setting.admin_ips && setting.admin_ips.length > 0 && !setting.admin_ips.includes(ip)) {
    //   throw new HttpException("Ip restriction", HttpStatus.FORBIDDEN);
    // }
    const admin = await this.adminModel.findOne({ username: signinDTO.username }).select('+password');
    if (!admin) {
      throw new HttpException({
        code: ErrorCode.NOT_EXIST_USERNAME,
        message: 'Not exist username.',
      }, HttpStatus.FORBIDDEN);
    }

    if (admin.role !== AdminRole.Admin) {
      throw new HttpException({
        code: ErrorCode.PASSWORD_INCORRECT,
        message: 'Invalid Account',
      }, HttpStatus.FORBIDDEN);
    }

    if (signinDTO.password != admin.password) {
      throw new HttpException({
        code: ErrorCode.PASSWORD_INCORRECT,
        message: 'The pasowrd is not correct.',
      }, HttpStatus.FORBIDDEN);
    }

    if (!admin.status) {
      throw new HttpException({
        code: 1002,
        message: 'Your account was suspended.',
      }, HttpStatus.FORBIDDEN);
    }

    const payload: UserPayload = {
      username: admin.username,
      role: admin.role,
      from: ApiType.WEB,
    };
    return {
      ...getBasicAccountInfo(admin),
      token: this.jwtService.sign(payload),
    };
  }

  async partnerSignin(signinDTO: SignInDTO): Promise<any> {
    const admin = await this.adminModel.findOne({ username: signinDTO.username }).select('+password');
    if (!admin) {
      throw new HttpException({
        code: ErrorCode.NOT_EXIST_USERNAME,
        message: 'Not exist username.',
      }, HttpStatus.FORBIDDEN);
    }

    if (admin.role > AdminRole.Agent8) {
      throw new HttpException({
        code: ErrorCode.PASSWORD_INCORRECT,
        message: 'Invalid Account',
      }, HttpStatus.FORBIDDEN);
    }

    if (signinDTO.password != admin.password) {
      throw new HttpException({
        code: ErrorCode.PASSWORD_INCORRECT,
        message: 'The pasowrd is not correct.',
      }, HttpStatus.FORBIDDEN);
    }

    if (!admin.status) {
      throw new HttpException({
        code: 1002,
        message: 'Your account was suspended.',
      }, HttpStatus.FORBIDDEN);
    }

    const payload: UserPayload = {
      username: admin.username,
      role: admin.role,
      from: ApiType.WEB,
    };
    return {
      ...getBasicAccountInfo(admin),
      token: this.jwtService.sign(payload),
    };
  }

  async verifyToken(userpayload: UserPayload, ip: string) {
    if(userpayload.role == AdminRole.Admin) {
      // const setting = await this.settingModel.findOne();
      // if(!!setting.admin_ips && setting.admin_ips.length > 0 && !setting.admin_ips.includes(ip)) {
      //   throw new HttpException("Ip restriction", HttpStatus.FORBIDDEN);
      // }
    }

    const admin = await this.adminModel.findOne({
      username: userpayload.username,
    });
    
    if (!admin || admin.status != AgentStatus.Active) {
      throw new HttpException({
        code: ErrorCode.INVALID_TOKEN,
        message: 'Invalid token',
      }, HttpStatus.FORBIDDEN);
    }
    const payload: UserPayload = {
      username: admin.username,
      role: admin.role,
      from: ApiType.WEB,
    };
    return {
      ...getBasicAccountInfo(admin),
      token: this.jwtService.sign(payload),
    };
  }

  async getProviders(_userpayload?: UserPayload) {
    const pbetswInfo = await this.providerAccountModel.findOne({
      provider: Provider.PBetSW,
    });
    return {
      pbetsw: pbetswInfo
        ? { balance: Number(pbetswInfo.balance), commission: pbetswInfo.commission ?? 0 }
        : { balance: 0, commission: 0 },
    };
  }

  async getMyInfo(userpayload: UserPayload) {
    const agent = await this.adminModel.findOne({
      username: userpayload.username,
    });
    return agent;
  }

  //   async updatePassword(user: UserPayload, updatePWDTO: UpdatePasswordDTO): Promise<any> {
  //     // const userrepo = this.em.getRepository(User);
  // //     let query = agentrepo.createQueryBuilder("agents")
  // //       .select(["agents.id", "agents.username", "agents.password", "agents.authtoken"])
  // //       .where("agents.username=:username")
  // //       .setParameter("username", payload.username);
  // //     const agent = await query.getOneOrFail().catch(error => {
  // //       throw new HttpException('No user found.', HttpStatus.BAD_REQUEST)
  // //     });
  // //     if (updatePWDTO.currentpassword !== agent.password) {
  // //       throw new HttpException('The current password is wrong.', HttpStatus.BAD_REQUEST)
  // //     }
  // //     if(updatePWDTO.newpassword !== updatePWDTO.confirmpassword){
  // //       throw new HttpException('Passwords are not match.', HttpStatus.BAD_REQUEST)
  // //     }
  // //     agent.password = updatePWDTO.newpassword;
  // //     agentrepo.save(agent);
  //   }
}
