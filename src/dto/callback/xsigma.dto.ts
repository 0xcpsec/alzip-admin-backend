import { Transform } from "class-transformer";
import { IsNotEmpty, IsNumber, IsString } from "class-validator";

export class XSigmaGetUserBalanceDTO {
    @IsString()
    @IsNotEmpty()
    user_id: string
}

export class XSigmaBetDTO {
    @IsString()
    @IsNotEmpty()
    user_id: string
    
    @IsString()
    @IsNotEmpty()
    transaction_id: string
    
    @IsString()
    @IsNotEmpty()
    game_id: string
    
    @IsString()
    @IsNotEmpty()
    vendorCode: string
    
    @IsString()
    @IsNotEmpty()
    gameCode: string
    
    @IsString()
    @IsNotEmpty()
    game_name: string
    
    @IsString()
    @IsNotEmpty()
    game_type: string

    @Transform(({ value }) => +value)
    @IsNumber()
    @IsNotEmpty()
    amount: number;
}

export class XSigmaResultDTO {
    @IsString()
    @IsNotEmpty()
    user_id: string
    
    @IsString()
    @IsNotEmpty()
    transaction_type: string
    
    @IsString()
    @IsNotEmpty()
    transaction_id: string
    
    @IsString()
    @IsNotEmpty()
    game_id: string
    
    @IsString()
    @IsNotEmpty()
    vendorCode: string
    
    @IsString()
    @IsNotEmpty()
    gameCode: string
    
    @IsString()
    @IsNotEmpty()
    game_name: string
    
    @IsString()
    @IsNotEmpty()
    game_type: string

    @Transform(({ value }) => +value)
    @IsNumber()
    @IsNotEmpty()
    amount: number;

    @Transform(({ value }) => +value)
    @IsNumber()
    @IsNotEmpty()
    overWin: number;

    @IsNumber()
    @IsNotEmpty()
    reference: string;

    @IsNumber()
    @IsNotEmpty()
    reference_for_cancel: string;

    @IsNumber()
    @IsNotEmpty()
    betting_data: any;
}

export class XSigmaBetWinDTO {
    @IsString()
    @IsNotEmpty()
    user_id: string
    
    @IsString()
    @IsNotEmpty()
    transaction_id: string
    
    @IsString()
    @IsNotEmpty()
    game_id: string
    
    @IsString()
    @IsNotEmpty()
    vendorCode: string
    
    @IsString()
    @IsNotEmpty()
    gameCode: string
    
    @IsString()
    @IsNotEmpty()
    game_name: string
    
    @IsString()
    @IsNotEmpty()
    game_type: string

    @Transform(({ value }) => +value)
    @IsNumber()
    @IsNotEmpty()
    bet: number;

    @Transform(({ value }) => +value)
    @IsNumber()
    @IsNotEmpty()
    win: number;

    @IsNumber()
    @IsNotEmpty()
    reference: string;

    @IsNumber()
    @IsNotEmpty()
    betting_data: any;
}

export class XSigmaBettingDetailDTO {
    @IsString()
    @IsNotEmpty()
    user_id: string
    
    @IsString()
    @IsNotEmpty()
    transaction_id: string
    
    @IsString()
    @IsNotEmpty()
    game_id: string
    
    @IsString()
    @IsNotEmpty()
    vendorCode: string
    
    @IsString()
    @IsNotEmpty()
    gameCode: string
    
    @IsNotEmpty()
    data: any;
}