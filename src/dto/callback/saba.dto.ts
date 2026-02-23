import { IsBoolean, IsEmpty, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class GetBalanceDTO {
    @IsString()
    @IsNotEmpty()
    OperatorCustId: string;

    @IsString()
    @IsNotEmpty()
    WalletSideToken: string;

    @IsString()
    @IsNotEmpty()
    GameType: string;
}

export class GetPlayerInfoDTO {
    @IsString()
    @IsNotEmpty()
    OperatorCustId: string;

    @IsString()
    @IsNotEmpty()
    WalletSideToken: string;

    @IsString()
    @IsNotEmpty()
    GameType: string;

    @IsString()
    @IsNotEmpty()
    GameId: string;
}

export class BetDataSet4PlaceBetDTO {
    @IsString()
    @IsNotEmpty()
    TicketNo: string;

    @IsString()
    @IsNotEmpty()
    GameId: string;

    @IsString()
    @IsNotEmpty()
    GameRoundId: string;

    @IsString()
    @IsOptional()
    TransactionId?: string;

    @IsNumber()
    @IsNotEmpty()
    Stake: number;

    @IsNumber()
    @IsNotEmpty()
    ActualStake: number;

    @IsNumber()
    @IsNotEmpty()
    Odds: number;

    @IsString()
    @IsOptional()
    BetChoice?: string;

    @IsString()
    @IsOptional()
    TableCode?: string;

    @IsString()
    @IsOptional()
    OtherBetInfo?: string;
}
export class BetDataSet4EndGameDTO {
    @IsString()
    @IsNotEmpty()
    TicketNo: string;

    @IsString()
    @IsNotEmpty()
    GameId: string;

    @IsString()
    @IsNotEmpty()
    GameRoundId: string;

    @IsString()
    @IsOptional()
    TransactionId?: string;

    @IsNumber()
    @IsNotEmpty()
    ActualStake: number;

    @IsNumber()
    @IsNotEmpty()
    NetStake: number;

    @IsNumber()
    @IsNotEmpty()
    Payout: number;

    @IsNumber()
    @IsNotEmpty()
    Odds: number;

    @IsString()
    @IsNotEmpty()
    GameResult: string;

    @IsString()
    @IsNotEmpty()
    SettleDate: string;

    @IsString()
    @IsOptional()
    ResultId?: string;
}

export class PlaceBetDTO {
    @IsString()
    @IsNotEmpty()
    OperatorCustId: string;

    @IsString()
    @IsNotEmpty()
    WalletSideToken: string;

    @IsString()
    @IsNotEmpty()
    GameType: string;

    @IsString()
    @IsNotEmpty()
    IpAddress: string;

    @IsNotEmpty()
    BetDataSet: [BetDataSet4PlaceBetDTO];
}

export class EndGameDTO {
    @IsString()
    @IsNotEmpty()
    OperatorCustId: string;

    @IsString()
    @IsNotEmpty()
    GameType: string;
    
    @IsNotEmpty()
    BetDataSet: [BetDataSet4EndGameDTO];
}

export class BetDataSet4PlaceBetAndSettleDTO {
    @IsString()
    @IsNotEmpty()
    TicketNo: string;

    @IsString()
    @IsNotEmpty()
    GameId: string;

    @IsString()
    @IsNotEmpty()
    GameRoundId: string;

    @IsString()
    @IsOptional()
    TransactionId?: string;

    @IsNumber()
    @IsNotEmpty()
    Stake: number;

    @IsNumber()
    @IsNotEmpty()
    ActualStake: number;

    @IsNumber()
    @IsNotEmpty()
    NetStake: number;

    @IsNumber()
    @IsNotEmpty()
    Payout: number;

    @IsString()
    @IsNotEmpty()
    SettleDate: string;

    @IsString()
    @IsNotEmpty()
    BetChoice: string;
}

export class PlaceBetAndSettleDTO {
    @IsString()
    @IsNotEmpty()
    OperatorCustId: string;

    @IsString()
    @IsNotEmpty()
    WalletSideToken: string;

    @IsString()
    @IsNotEmpty()
    GameType: string;

    @IsString()
    @IsNotEmpty()
    IpAddress: string;
    
    @IsNotEmpty()
    BetDataSet: [BetDataSet4PlaceBetAndSettleDTO];
}

export class BetDataSet4FreeSpin {
    @IsString()
    @IsNotEmpty()
    TicketNo: string;

    @IsString()
    @IsNotEmpty()
    GameId: string;

    @IsString()
    @IsNotEmpty()
    GameRoundId: string;

    @IsString()
    @IsOptional()
    TransactionId?: string;

    @IsNumber()
    @IsNotEmpty()
    Stake: number;

    @IsNumber()
    @IsNotEmpty()
    ActualStake: number;

    @IsNumber()
    @IsNotEmpty()
    NetStake: number;

    @IsNumber()
    @IsNotEmpty()
    Payout: number;

    @IsString()
    @IsNotEmpty()
    SettleDate: string;
}

export class FreeSpinDTO {
    @IsString()
    @IsNotEmpty()
    OperatorCustId: string;

    @IsString()
    @IsNotEmpty()
    GameType: string;

    @IsString()
    @IsNotEmpty()
    IpAddress: string;
    
    @IsNotEmpty()
    BetDataSet: [BetDataSet4PlaceBetAndSettleDTO];
}

export class BetDataSet4VoidGame {
    @IsNumber()
    @IsNotEmpty()
    Status: number;

    @IsString()
    @IsNotEmpty()
    TicketNo: string;

    @IsString()
    @IsOptional()
    GameId?: string;

    @IsString()
    @IsNotEmpty()
    GameRoundId: string;

    @IsString()
    @IsOptional()
    TransactionId?: string
}

export class VoidGameDTO {
    @IsString()
    @IsNotEmpty()
    OperatorCustId: string;

    @IsString()
    @IsNotEmpty()
    GameType: string;
    
    @IsNotEmpty()
    BetDataSet: [BetDataSet4VoidGame];
}

export class BetDataSet4Bonus {
    @IsString()
    @IsNotEmpty()
    TicketNo: string;

    @IsString()
    @IsOptional()
    GameId?: string;

    @IsString()
    @IsOptional()
    BonusId?: string;

    @IsString()
    @IsOptional()
    TransactionId?: string;

    @IsString()
    @IsOptional()
    RefTicketNo?: string;

    @IsString()
    @IsOptional()
    BonusName?: string;

    @IsNumber()
    @IsNotEmpty()
    Payout: number;

    @IsString()
    @IsOptional()
    CurrencyISO?: string;

    @IsString()
    @IsOptional()
    PrizeName?: string;

    @IsString()
    @IsNotEmpty()
    SettleDate: string;
}

export class BonusDTO {
    @IsString()
    @IsNotEmpty()
    OperatorCustId: string;

    @IsString()
    @IsNotEmpty()
    GameType: string;
    
    @IsNotEmpty()
    BetDataSet: [BetDataSet4Bonus];
}

export class SABAMessageDTO {
    @IsString()
    @IsNotEmpty()
    TimeStamp: string;

    @IsString()
    @IsNotEmpty()
    Seq: string;

    @IsNotEmpty()
    Payload: GetBalanceDTO | GetPlayerInfoDTO | PlaceBetDTO | EndGameDTO | PlaceBetAndSettleDTO | VoidGameDTO | BonusDTO;
}