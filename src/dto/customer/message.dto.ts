import { IsNotEmpty } from "class-validator";
import { InquityType } from "src/utils/enums";

export class CreateMessageDTO {
    @IsNotEmpty()
    title: string;

    @IsNotEmpty()
    content: string;
}