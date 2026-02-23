import { Type } from "class-transformer";
import { IsArray, IsNotEmpty, ValidateNested } from "class-validator";

export class IVendorItem {
    @IsNotEmpty()
    vendor: string;

    provider?: string;
}

export class UpdateDefaultVendorsDTO {
    @ValidateNested({ each: true })
    @Type(() => IVendorItem)
    @IsNotEmpty()
    vendors: IVendorItem[]
}

export class UpdateAdminIPsDTO {
    @IsNotEmpty()
    @IsArray()
    ips: string[];
}