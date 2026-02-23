import { OmitType, PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Length, Max, MaxLength, Min, MinLength, ValidateNested } from 'class-validator';
import { IAgentVendor } from 'src/entities';
import { AgentStatus, Provider } from 'src/utils/enums';
export class CreateAgentDTO {
  @MaxLength(30)
  @IsString()
  @IsNotEmpty()
  @MinLength(4)
  username: string;

  @MaxLength(30)
  @IsString()
  @IsNotEmpty()
  @MinLength(4)
  nickname: string;

  @IsNotEmpty()
  phone: string;

  @Length(6, 20)
  @IsString()
  @IsNotEmpty()
  password: string;

  @Length(4, 20)
  @IsString()
  @IsNotEmpty()
  withdrawal_password: string;

  @Max(100)
  @Min(0)
  @IsNumber()
  @IsNotEmpty()
  commission: number;

  @IsString()
  @IsNotEmpty()
  bank_name: string;

  @IsString()
  @IsNotEmpty()
  bank_owner: string;

  @IsString()
  @IsNotEmpty()
  bank_account: string;

  @IsString()
  @IsOptional()
  memo: string;

  @IsString()
  @IsNotEmpty()
  agent_api_endpoint_url: string;
}

export class UpdateAgentCommissionDTO {
    @Max(100)
    @Min(0)
    @IsNumber()
    @IsNotEmpty()
    commission: number;
}

export class UpdateAgentStatusDTO {
    @IsNotEmpty()
    status: AgentStatus;
}

export class AgentManualChargeDTO {
    @IsNotEmpty()
    amount: number;
}

export class UpdateAgentMemoDTO {
    memo?: string;
}

export class UpdateAgentPhoneDTO {
    @IsNotEmpty()
    phone: string;
}

export class UpdateAgentPasswordDTO {
    @Length(6, 20)
    @IsString()
    @IsNotEmpty()
    password: string;
}

export class UpdateAgentBankDTO {
    @IsString()
    @IsNotEmpty()
    bank_name: number;

    @IsString()
    @IsNotEmpty()
    bank_owner: number;

    @IsString()
    @IsNotEmpty()
    bank_account: number;
}

export class UpdateAgentWithdrawalPasswordDTO {
    @Length(4, 20)
    @IsString()
    @IsNotEmpty()
    withdrawal_password: string;
}

export class IAgentVendorItem {
    @IsNotEmpty()
    vendor: string;

    provider: Provider | '';
}

export class UpdateAgentVendorsDTO {
    @ValidateNested({ each: true })
    @Type(() => IAgentVendorItem)
    @IsNotEmpty()
    vendors: IAgentVendorItem[]

    apply_subs?: boolean;
}