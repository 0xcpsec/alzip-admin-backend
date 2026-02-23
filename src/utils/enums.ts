export enum AdminRole {
  Admin = 99,
  Agent8 = 8,
  Agent7 = 7,
  Agent6 = 6,
  Agent5 = 5,
  Agent4 = 4,
  Agent3 = 3
}

export enum AdminLogType {
  CreateAgent         = 100,
  UpdateAgent         = 101,
  UpdateUser          = 200,
  UpdateGame          = 300,
  UpdateDeposit       = 400,
  UpdateWithdraw      = 401,
  RequestDeposit      = 410,
  RequestWithdraw     = 411,
  CreateInquiry       = 500,
  AnswerInquiry       = 501,
  CreateTemplate      = 510,
  UpdateTemplate      = 511,
  DeleteTemplate      = 512,
  UpdateSetting       = 900
}

export enum AgentStatus {
  Active = 1,
  Suspended = 2,
}

export enum Provider {
  PBetSW = 'pbetsw'
}

export enum PaymentType {
  Deposit = 'deposit',
  Withdraw = 'withdraw',
}

export enum ApiType {
  API = 'api',
  WEB = 'web',
}

export enum AgentMoneyLogType {
  Deposit                   = 100,
  AdminManualChargeReceive  = 101,
  AdminManualChargeAward    = 102,
  ApproveDeposit            = 103,
  Withdraw                  = 110,
  ApproveWithdraw           = 111,
  WithdarwCanceled          = 112,
  AddUserBalance            = 200,
  DeductUserBalance         = 201
}

export enum UserTransactionType {
  Bet                   = 'bet',
  Win                   = 'win',
  Cancel                = 'cancel',
  Bonus                 = 'bonus'
}

export enum AgentDepositStatus {
  New     = 'new',
  Pending = 'pending',
  Success = 'success',
  Cancel  = 'cancel'
}

export enum AgentWithdrawStatus {
  New     = 'new',
  Pending = 'pending',
  Success = 'success',
  Cancel  = 'cancel'
}

export enum StatisticsType {
  Daily = 'daily',
  Monthly = 'monthly'
}

export enum LoginxProvider {
  Pragmatic       = 1,
  Booongo         = 2,
  CQ9             = 3,
  Habanero        = 4,
  Playson         = 5
}

export enum UserStatus {
  ACTIVE = "active",
  BLOCK = "block",
}

export enum InquityType {
  Finance       = 1,
  Technical     = 2,
  General       = 9,
  ErrorReport   = 10
}

export enum InquiryStatus {
  Pending       = 0,
  Answered      = 1
}

export enum TemplateType {
  Inquiry       = 1,
  Message       = 2
}

export enum S568WinProductType {
  Sportsbook    = 1,
  SBOGame       = 3,
  Casino        = 7
}

export enum S568WinSportsBetStatus {
  Running     = "running",
  Settled     = "settled",
  Void        = "void"
}

export enum S568WinTransactionType {
  Deduct      = "deduct",
  Settle      = "settle",
  Rollback    = "rollback",
  Cancel      = "cancel",
  Bonus       = "bonus",
  BonusCancel = "bonus_cancel"
}

export enum SabaPlayErrorCodes {
  Success = 0,
  OpSideTokenInvalid = 1001,
  OpSideAccountLocked = 2002,
  OpSideNoSuchTicket = 3016,
  OpSideDuplicateTransaction = 3017,
}

export enum SabaCallbackTypes {
  PlaceBet          = "PlaceBet",
  EndGame           = "EndGame",
  PlaceBetAndSettle = "PlaceBetAndSettle",
  FreeSpin          = "FreeSpin",
  VoidGame          = "VoidGame",
  Bonus             = "Bonus"
}