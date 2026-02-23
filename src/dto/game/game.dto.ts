import { IsBoolean, IsInt, IsNotEmpty } from "class-validator";
import { Provider } from "src/utils/enums";

export class GetTokenDTO {
    @IsNotEmpty()
    username: string;

    @IsNotEmpty()
    vendor: string;
}

export class GetGameURLDTO {
    @IsNotEmpty()
    username: string;

    game_id: string;

    @IsNotEmpty()
    vendor: string;

    ip?: string;
    platform?: string; // Desktop || Mobile
}

export class GetSportUrlDTO {
    @IsNotEmpty()
    username: string;
}

export class DepositDTO {
    @IsNotEmpty()
    username: string;

    @IsNotEmpty()
    amount: number;
}

export class UpdateGameActiveDTO {
    provider?: Provider;
    
    @IsNotEmpty()
    vendor: string;

    @IsNotEmpty()
    id: string;

    @IsNotEmpty()
    @IsBoolean()
    active: boolean;
}

export class UpdateGameMaxWinDTO {
    provider?: Provider;
    
    @IsNotEmpty()
    vendor: string;

    @IsNotEmpty()
    id: string;

    @IsNotEmpty()
    @IsInt()
    max_win: number;
}