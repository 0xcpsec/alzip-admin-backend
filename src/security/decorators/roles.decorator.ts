import { SetMetadata } from '@nestjs/common'
import { AdminRole } from 'src/utils/enums';



export const Roles = (role: AdminRole): any => SetMetadata('role', role)
