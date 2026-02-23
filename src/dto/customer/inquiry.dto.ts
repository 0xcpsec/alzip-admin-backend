import { IsNotEmpty } from "class-validator";
import { InquityType, TemplateType } from "src/utils/enums";
import { DefaultSearchDTO } from "../common/searchquery.dto";

export class CreateInquiryDTO {
    @IsNotEmpty()
    type: InquityType;

    @IsNotEmpty()
    title: string;

    @IsNotEmpty()
    content: string;
}

export class AnswerInquiryDTO {
    @IsNotEmpty()
    answer: string;
}

export class GetTemplateDTO extends DefaultSearchDTO {
    @IsNotEmpty()
    type: TemplateType;
}

export class CreateTemplateDTO {
    @IsNotEmpty()
    type: TemplateType;

    @IsNotEmpty()
    title: string;

    @IsNotEmpty()
    content: string;
}

export class UpdateTemplateDTO {
    @IsNotEmpty()
    title: string;

    @IsNotEmpty()
    content: string;
}