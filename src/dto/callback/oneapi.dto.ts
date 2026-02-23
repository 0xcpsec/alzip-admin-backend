import { Transform } from "class-transformer";
import { IsNotEmpty, IsNumber, IsString } from "class-validator";

export class OneAPIGetUserBalanceDTO {
    @IsString()
    @IsNotEmpty()
    traceId: string;
    
    @IsString()
    @IsNotEmpty()
    username: string;
    
    @IsString()
    @IsNotEmpty()
    currency: string;
    
    @IsString()
    @IsNotEmpty()
    token: string;
}

export class OneAPIBetDTO {
    @IsString()
    @IsNotEmpty()
    traceId: string;
    
    @IsString()
    @IsNotEmpty()
    username: string;
    
    @IsString()
    @IsNotEmpty()
    transactionId: string;
    
    @IsString()
    @IsNotEmpty()
    externalTransactionId: string;
    
    @IsString()
    @IsNotEmpty()
    betId: string;
    
    @IsString()
    @IsNotEmpty()
    roudnId: string;
    
    @IsNumber()
    @IsNotEmpty()
    betAmount: number;
    
    @IsString()
    @IsNotEmpty()
    gameCode: string;
    
    @IsString()
    @IsNotEmpty()
    currency: string;
    
    @IsString()
    @IsNotEmpty()
    betType: string;
    
    @IsNumber()
    @IsNotEmpty()
    oddsType: number;
    
    @IsNumber()
    @IsNotEmpty()
    odds: number;
    
    @IsNumber()
    @IsNotEmpty()
    timestamp: number;
    
    @IsNotEmpty()
    multipleBetIds: any;
}

export class OneAPIBetUpdateDTO {
    @IsString()
    @IsNotEmpty()
    traceId: string;
    
    @IsString()
    @IsNotEmpty()
    username: string;
    
    @IsString()
    @IsNotEmpty()
    transactionId: string;
    
    @IsString()
    @IsNotEmpty()
    externalTransactionId: string;
    
    @IsString()
    @IsNotEmpty()
    betId: string;
    
    @IsString()
    @IsNotEmpty()
    roudnId: string;
    
    @IsNumber()
    @IsNotEmpty()
    betAmount: number;
    
    @IsNumber()
    @IsNotEmpty()
    newBetAmount: number;
    
    @IsNumber()
    @IsNotEmpty()
    creditAmount: number;
    
    @IsString()
    @IsNotEmpty()
    gameCode: string;
    
    @IsString()
    @IsNotEmpty()
    currency: string;
    
    @IsNumber()
    @IsNotEmpty()
    oddsType: number;
    
    @IsNumber()
    @IsNotEmpty()
    odds: number;
    
    @IsNumber()
    @IsNotEmpty()
    timestamp: number;
}

export class OneAPIRefundDTO {
    @IsString()
    @IsNotEmpty()
    traceId: string;
    
    @IsString()
    @IsNotEmpty()
    username: string;
    
    @IsString()
    @IsNotEmpty()
    transactionId: string;
    
    @IsString()
    @IsNotEmpty()
    externalTransactionId: string;
    
    @IsString()
    @IsNotEmpty()
    betId: string;
    
    @IsString()
    @IsNotEmpty()
    roudnId: string;
    
    @IsString()
    @IsNotEmpty()
    gameCode: string;
    
    @IsString()
    @IsNotEmpty()
    currency: string;
    
    @IsNumber()
    @IsNotEmpty()
    timestamp: number;
}

export class OneAPISettledDTO {
    @IsString()
    @IsNotEmpty()
    traceId: string;
    
    @IsString()
    @IsNotEmpty()
    username: string;
    
    @IsString()
    @IsNotEmpty()
    transactionId: string;
    
    @IsString()
    @IsNotEmpty()
    externalTransactionId: string;
    
    @IsString()
    @IsNotEmpty()
    betId: string;
    
    @IsString()
    @IsNotEmpty()
    roudnId: string;
    
    @IsNumber()
    @IsNotEmpty()
    betAmount: number;
    
    @IsNumber()
    @IsNotEmpty()
    winAmount: number;
    
    @IsNumber()
    @IsNotEmpty()
    effectiveTurnover: number;
    
    @IsNumber()
    @IsNotEmpty()
    winLoss: number;
    
    @IsString()
    @IsNotEmpty()
    gameCode: string;
    
    @IsString()
    @IsNotEmpty()
    currency: string;
    
    @IsNumber()
    @IsNotEmpty()
    timestamp: number;
}

export class OneAPIUnsettleDTO {
    @IsString()
    @IsNotEmpty()
    traceId: string;
    
    @IsString()
    @IsNotEmpty()
    username: string;
    
    @IsString()
    @IsNotEmpty()
    transactionId: string;
    
    @IsString()
    @IsNotEmpty()
    externalTransactionId: string;
    
    @IsString()
    @IsNotEmpty()
    betId: string;
    
    @IsString()
    @IsNotEmpty()
    roudnId: string;

    @IsString()
    @IsNotEmpty()
    gameCode: string;
    
    @IsString()
    @IsNotEmpty()
    currency: string;
    
    @IsNumber()
    @IsNotEmpty()
    timestamp: number;
}

export class OneAPIResettleDTO {
    @IsString()
    @IsNotEmpty()
    traceId: string;
    
    @IsString()
    @IsNotEmpty()
    username: string;
    
    @IsString()
    @IsNotEmpty()
    transactionId: string;
    
    @IsString()
    @IsNotEmpty()
    externalTransactionId: string;
    
    @IsString()
    @IsNotEmpty()
    betId: string;
    
    @IsString()
    @IsNotEmpty()
    roudnId: string;
    
    @IsNumber()
    @IsNotEmpty()
    betAmount: number;
    
    @IsNumber()
    @IsNotEmpty()
    winAmount: number;
    
    @IsNumber()
    @IsNotEmpty()
    newWinAmount: number;
    
    @IsNumber()
    @IsNotEmpty()
    winLoss: number;
    
    @IsNumber()
    @IsNotEmpty()
    debitAmount: number;
    
    @IsNumber()
    @IsNotEmpty()
    creditAmount: number;
    
    @IsString()
    @IsNotEmpty()
    gameCode: string;
    
    @IsString()
    @IsNotEmpty()
    currency: string;
    
    @IsNumber()
    @IsNotEmpty()
    timestamp: number;
}

export class OneAPIAdjustmentDTO {
    @IsString()
    @IsNotEmpty()
    traceId: string;
    
    @IsString()
    @IsNotEmpty()
    username: string;
    
    @IsString()
    @IsNotEmpty()
    transactionId: string;
    
    @IsString()
    @IsNotEmpty()
    externalTransactionId: string;
    
    @IsString()
    @IsNotEmpty()
    roudnId: string;
    
    @IsNumber()
    @IsNotEmpty()
    amount: number;
    
    @IsString()
    @IsNotEmpty()
    currency: string;
    
    @IsNumber()
    @IsNotEmpty()
    timestamp: number;
}