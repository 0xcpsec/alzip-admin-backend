import { IsNotEmpty, IsNumber, IsString } from "class-validator";

export class HonorGetUserBalanceDTO {
    @IsString()
    @IsNotEmpty()
    username: string
}

export class HonorChangeUserBalanceDTO {
    @IsString()
    @IsNotEmpty()
    username: string

    @IsNumber()
    @IsNotEmpty()
    amount: number;

    transaction: any;
}