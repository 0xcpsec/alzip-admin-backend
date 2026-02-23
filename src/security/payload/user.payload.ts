import { Admin } from "src/entities";
import { AdminRole, ApiType } from "src/utils/enums";


type Payload = Pick<Admin, "username" | "role">

export interface UserPayload extends Payload {
    role: AdminRole,
    from: ApiType
}
