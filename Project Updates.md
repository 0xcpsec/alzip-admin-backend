# Project Updates

## 1. Add a new provider `PBetSW`

- **COMPANY_KEY**: `"504265745357"` (hex encoding of `PBetSW`)
- **API_ENDPOINT**: `"http://localhost:8080"`

### 1.1 `getGameUrl()`

- **Parameters**: `username`, `vendor`, `game_id` (`game_id` is not used)
- Generate a user token (signed so it can be verified later)
- **Return**: A URL composed of `API_ENDPOINT` and the user token (e.g. `API_ENDPOINT?token=<token>`)

### 1.2 Token analysis (user-from-token)

- Implement a function that analyses the user token:
  - Get `username` from the token
  - Return all user info
- Expose this as a **public** endpoint (no admin/auth required) so the game at `API_ENDPOINT` can call it with only the token

---

## 2. Remove all providers except `PBetSW`

- Remove Honor, XSigma, OneAPI, 568WIN, Saba (provider modules, callbacks, and cycles)
- Keep only the new PBetSW provider

---

## 3. On application startup: create vendor if missing

- If a vendor with `name["PBetSW"]` does not exist in the DB, create it

---

## 4. On application startup: set default vendor

- Set the new vendor (PBetSw) as the default vendor in settings
