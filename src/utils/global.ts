import { AgentGameSetting, IUserRefer, UserTransaction } from 'src/entities';
import { Provider } from './enums';

export interface IUserBuf {
  _id: string;
  username: string;
  nickname: string;
  ids: {
    pbetsw: string;
  };
  refer: IUserRefer;
  agent_username: string;
  balance: number;
  current_game: string;
  transactions: UserTransaction[];
  stack_transactions: UserTransaction[];
}

export interface IVendor {
  vendor: string;
  name: {
    pbetsw: string;
  };
}

export interface IGame {
  title: string;
  type: string;
  id: string;
  vendor: string;
  thumbnail: string;
  provider: Provider;
  active: boolean;
}

export const userbuf = [] as IUserBuf[];

export const casinobuf = {
  vendors: [] as IVendor[],
  games: [] as IGame[],
  agentgamesettings: [] as AgentGameSetting[]
};

export const sabaGames = [] as any[];

export const sabaBuf = {
  transactions: [] as UserTransaction[],
  stack_transactions: [] as UserTransaction[]
}