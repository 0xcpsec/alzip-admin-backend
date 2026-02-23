export enum ErrorCode {
    // Account
    NOT_EXIST_USERNAME              = 1000,
    ACCOUNT_SUSPENDED               = 1001,
    PASSWORD_INCORRECT              = 1002,
    INVALID_TOKEN                   = 1003,
    NOT_EXIST_PARENT_USERNAME       = 1004,
    
    GET_ACCOUNT_FAILED              = 1100,

    // Agent
    DUPLICATED_USERNAME             = 2000,
    NOT_FOUND_AGENT                 = 2001,
    AGENT_UPDATE_ROLE_PERMISSION    = 2002,
    NOT_ENOUGH_BALANCE              = 2003,
    NOT_ENOUGH_SUB_BALANCE          = 2004,
    INVALID_COMMISSION              = 2005,
    INVALID_ROLLING                 = 2006,

    // User
    PROVIDER_REQUIRED               = 3000,
    USER_CREATE_FAILED              = 3001,
    CHECK_USER_FAILED               = 3002,
    NOT_ENOUGH_BALANCE_AGENT        = 3003,
    NOT_ENOUGH_BALANCE_USER         = 3004,
    USER_DEPOSIT_FAILED             = 3005,
    USERNAME_DDUPLICATED            = 3006,
    USER_UPDATE_ROLE_PERMISSION     = 3007,
    NOT_FOUND_USER                  = 2008,


    GET_TOKEN_FAILED                = 3100,
    GET_GAME_URL_FAILED             = 3101,
    NOT_EXSIT_GAME_ID               = 3102,
    GAME_BLOCKED                    = 3103,
    ALREADY_LOGIN_GAME              = 3105,
    TOO_MANY_GAME_LAUNCH            = 3106,
    GAME_DISABLED_FROM_ADMIN        = 3110,

    // provider_account
    NOT_EXIST_PROVIDER              = 3200,

    // agent_deposit_log
    EXIST_PENDING_DEPOSIT           = 4000,
    NOT_EXSIT_DEPOSIT               = 4001,
    PROVIDER_AMOUNT_EXCEED          = 4002,
    INVALID_DEPOSIT_STATUS          = 4003,
    EXIST_PENDING_WITHDRAW          = 4010,
    NOT_EXSIT_WITHDRAW              = 4011,
    WITHDRAW_OVERFLOW               = 4012,
    INVALID_WITHDRAW_STATUS         = 4013,
    
    // Transaction
    TRANSACTION_TIME_RANGE_OVERFLOW = 5000,

    // Customer
    NOT_FOUND_INQUIRY               = 9000
}