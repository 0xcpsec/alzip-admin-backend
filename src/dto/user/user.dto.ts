import { Transform } from "class-transformer";
import { IsBoolean, IsInt, IsNotEmpty, IsNumber, IsString, Length } from "class-validator";

export class CreateUserDTO {
    @IsNotEmpty()
    username: string;

    @IsNotEmpty()
    nickname: string;
}

export class UserDepositDTO {
    @IsNotEmpty()
    username: string;

    @IsNumber()
    @IsNotEmpty()
    amount: number;
}

export class UpdateUserBetEnableDTO {
    @IsBoolean()
    @IsNotEmpty()
    live: boolean;

    @IsBoolean()
    @IsNotEmpty()
    slot: boolean;
}