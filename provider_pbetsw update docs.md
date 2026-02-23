## 1. Deduct

- In the `deduct()` function of `provider_pbetsw.controller.ts`, add a new entry `betInfo: Record<string, unknown>;` into `body`. Then, the `deduct()` function of `provider_pbetsw.service.ts` should be adjusted accordingly.
- In the `deduct()` function of `provider_pbetsw.service.ts`:
    - Before calling to `seamlessWallet.deduct()` is received, the `betInfo` should be stored in the table `bet_logs`:
        - Each document of the table `bet_logs` should has following schema:
            
            ```javascript
            {
                transactionId: string,
                username: string,
                agent_username: string,
                betInfo: any,
                status: string,
                transactionIds: array
            }
            ```
        - In this storing, `status` should be `waiting`.
    - After receive the result, the stored bet's `status` should be adjusted:
        - `running`, if the result is success,
        - `void`, otherwise.
    - If the result is success:
        - The deduct transaction should be stored in the table `user_transactions`.
        - In the `bet_logs` table, the bet's `status` should be adjusted to `running`, and the ID of the deduct transaction should be added into `transactionIds` of the bet.