import {
  IsEmpty,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsString,
  MaxLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { AdminLogType, AgentStatus, Provider, StatisticsType } from 'src/utils/enums';
export class DefaultSearchDTO {
  @Transform(({ value }) => +value)
  page?: number;

  @Transform(({ value }) => +value)
  limit?: number;

  search?: string;
  sort_type?: string;
  sort_order?: number;
  search_type?: string;
}

export class DefaultSearchWithDateDTO extends DefaultSearchDTO {
  @ApiProperty({
    description: 'timestamp by milliseconds, 13 digits',
  })
  @Transform(({ value }) => +value)
  from?: number; // timestamp

  @ApiProperty({
    description: 'timestamp by milliseconds, 13 digits',
  })
  @Transform(({ value }) => +value)
  to?: number; // timestamp
}

export class UserSearchDTO extends DefaultSearchDTO {
  agent_username: string;
  // balance: number;
  // createdAt: number;
  // last_access_at: number;
}

export class SearchCasinoDTO extends DefaultSearchDTO {
  provider: Provider;
  vendor: string;
}

export class AgentMoneyLogDTO extends DefaultSearchDTO {
  username: string;

  @Transform(({ value }) => +value)
  from: number;
  @Transform(({ value }) => +value)
  to: number;
}
export class SearchTransactionDTO extends DefaultSearchWithDateDTO {
  provider?: Provider; // for only admin
  agent_username?: string;
  username?: string;
}

export class SearchDepositDTO extends DefaultSearchDTO {
  username?: string;

  @Transform(({ value }) => +value)
  from: number;
  @Transform(({ value }) => +value)
  to: number;
}

export class SearchWithdrawDTO extends DefaultSearchDTO {
  username?: string;

  @Transform(({ value }) => +value)
  from: number;
  @Transform(({ value }) => +value)
  to: number;
}

export class SearchAdminLogDTO extends DefaultSearchDTO {  
  agent_username: string;
  @Transform(({ value }) => +value)
  from: number;
  @Transform(({ value }) => +value)
  to: number;
  type: AdminLogType;
}

export class AgentSearchDto extends DefaultSearchDTO {
  parent_username?: string;
  status?: AgentStatus;
}

export class SearchStatisticsDTO extends DefaultSearchDTO {
  @IsEnum(StatisticsType, { each: true })
  @IsNotEmpty()  
  type: StatisticsType;

  agent_username: string;

  @Transform(({ value }) => +value)
  from: number;
  @Transform(({ value }) => +value)
  to: number;
}
