import { Optional } from '@nestjs/common/decorators';
import { PartialType } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsInt, IsNotEmpty, IsNumber, IsString, Length, Max, MaxLength, Min } from 'class-validator';
import { AgentDepositStatus, AgentWithdrawStatus } from 'src/utils/enums';

export class CreateAgentWithdrawDTO {
    @IsNotEmpty()
    @IsInt()
    @Min(0)
    amount: number;
}

export class UpdateAgentWithdrawDTO {
    @IsNotEmpty()
    @IsInt()
    status: number;
}

export class CreateDepositDTO {
    @IsNotEmpty()
    @IsNumber()
    cash: number;
}

export class UpdateDepositDTO {
    @IsEnum(AgentDepositStatus, { each: true })
    @IsNotEmpty()
    status: AgentDepositStatus;
}

export class CreateWithdrawDTO {
    @IsNotEmpty()
    @IsInt()
    amount: number;
}

export class UpdateWithdrawDTO {
    @IsEnum(AgentWithdrawStatus, { each: true })
    @IsNotEmpty()
    status: AgentWithdrawStatus;
}