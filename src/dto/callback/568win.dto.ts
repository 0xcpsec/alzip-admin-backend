import { IsBoolean, IsDate, IsDecimal, IsInt, IsNotEmpty, IsNumber, IsString } from "class-validator";

export class SBOGetUserBalanceDTO {
    @IsString()
    @IsNotEmpty()
    CompanyKey: string;

    @IsString()
    @IsNotEmpty()
    Username: string;

    @IsInt()
    @IsNotEmpty()
    ProductType: number;

    @IsInt()
    @IsNotEmpty()
    GameType: number;

    Gpid?: number;
}

export class SBOGetBetStatusDTO {
    @IsString()
    @IsNotEmpty()
    CompanyKey: string;

    @IsString()
    @IsNotEmpty()
    Username: string;

    @IsString()
    @IsNotEmpty()
    TransferCode: string;

    @IsString()
    @IsNotEmpty()
    TransactionId: string;

    @IsInt()
    @IsNotEmpty()
    ProductType: number;

    @IsInt()
    @IsNotEmpty()
    GameType: number;

    Gpid?: number;
}

class SBOSportsExtraInfo {
    @IsString()
    @IsNotEmpty()
    sportType: string;

    @IsString()
    @IsNotEmpty()
    marketType: string;

    @IsString()
    @IsNotEmpty()
    league: string;

    @IsString()
    @IsNotEmpty()
    match: string;

    @IsString()
    @IsNotEmpty()
    betOption: string;

    @IsString()
    @IsNotEmpty()
    kickoffTime: string;

    @IsBoolean()
    @IsNotEmpty()
    isHalfWonLose: boolean;

    winlostDate?: Date;
}

export class SBOSeamlessGameExtraInfo {
    @IsInt()
    @IsNotEmpty()
    FeatureBuyStatus: number;
    // 0 : No Implement Feature
    // 1 : The bet is buy FreeSpin
    // 2 : The bet is not buy FreeSpin

    @IsInt()
    @IsNotEmpty()
    EndRoundStatus: number;
    // 0 : No Implement Feature
    // 1 : The bet is EndRound
    // 2 : The bet is not EndRound
}

export class SBODeductDTO {
    @IsString()
    @IsNotEmpty()
    CompanyKey: string;

    @IsString()
    @IsNotEmpty()
    Username: string;

    @IsInt()
    @IsNotEmpty()
    ProductType: number;

    @IsInt()
    @IsNotEmpty()
    GameType: number;

    NewGameType?: number;

    GameId?: number;

    GamePeriodId?: string;

    OrderDetail?: string;

    GameTypeName?: string;

    @IsDecimal()
    @IsNotEmpty()
    Amount: number;

    @IsString()
    @IsNotEmpty()
    TransferCode: string;

    @IsString()
    @IsNotEmpty()
    TransactionId: string;

    @IsDate()
    @IsNotEmpty()
    BetTime: Date;

    PlayerIp? : string;

    GameRoundId?: string;

    @IsNotEmpty()
    Gpid: number;

    ExtraInfo?: SBOSportsExtraInfo;

    SeamlessGameExtraInfo?: SBOSeamlessGameExtraInfo;
}

export class SBOSettleDTO {
    @IsString()
    @IsNotEmpty()
    CompanyKey: string;

    @IsString()
    @IsNotEmpty()
    Username: string;

    @IsInt()
    @IsNotEmpty()
    ProductType: number;

    @IsInt()
    @IsNotEmpty()
    GameType: number;

    @IsDecimal()
    @IsNotEmpty()
    CommissionStake: number;

    @IsString()
    @IsNotEmpty()
    GameResult: string;

    @IsString()
    @IsNotEmpty()
    TransferCode: string;

    @IsDecimal()
    @IsNotEmpty()
    WinLoss: number;

    @IsInt()
    @IsNotEmpty()
    ResultType: number;

    @IsDate()
    @IsNotEmpty()
    ResultTime: Date;

    Gpid?: number;

    @IsBoolean()
    @IsNotEmpty()
    IsCashOut: boolean;

    ExtraInfo?: SBOSportsExtraInfo;

    SeamlessGameExtraInfo?: SBOSeamlessGameExtraInfo;
}

export class SBORollbackDTO {
    @IsString()
    @IsNotEmpty()
    CompanyKey: string;

    @IsString()
    @IsNotEmpty()
    Username: string;

    @IsInt()
    @IsNotEmpty()
    ProductType: number;

    @IsInt()
    @IsNotEmpty()
    GameType: number;

    @IsString()
    @IsNotEmpty()
    TransferCode: string;

    Gpid?: number;

    ExtraInfo?: SBOSportsExtraInfo;
}

export class SBOCancelDTO {
    @IsString()
    @IsNotEmpty()
    CompanyKey: string;

    @IsString()
    @IsNotEmpty()
    Username: string;

    @IsInt()
    @IsNotEmpty()
    ProductType: number;

    @IsInt()
    @IsNotEmpty()
    GameType: number;

    @IsString()
    @IsNotEmpty()
    TransferCode: string;

    @IsString()
    @IsNotEmpty()
    TransactionId: string;

    @IsBoolean()
    @IsNotEmpty()
    IsCancelAll: boolean;

    Gpid?: number;

    ExtraInfo?: SBOSportsExtraInfo;
}

export class SBOBonusDTO {
    @IsString()
    @IsNotEmpty()
    CompanyKey: string;

    @IsString()
    @IsNotEmpty()
    Username: string;

    @IsInt()
    @IsNotEmpty()
    ProductType: number;

    @IsInt()
    @IsNotEmpty()
    GameType: number;

    @IsString()
    @IsNotEmpty()
    TransferCode: string;

    @IsString()
    @IsNotEmpty()
    TransactionId: string;

    @IsDecimal()
    @IsNotEmpty()
    Amount: number;

    @IsDate()
    @IsNotEmpty()
    BonusTime: Date;

    Gpid?: number;

    ExtraInfo?: SBOSportsExtraInfo;
}