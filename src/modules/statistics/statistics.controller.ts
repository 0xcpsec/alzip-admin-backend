import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { AuthUser, RolesGuard } from "src/security";
import { StatisticsService } from "./statistics.service";
import { SearchStatisticsDTO } from "src/dto";
import { UserPayload } from "src/security/payload/user.payload";

@Controller('statistics')
@UseGuards(RolesGuard)
export class StatisticsController {
    constructor(private statisticsService: StatisticsService) {}

    @Get()
    getStatistics(@Query() searchDTO: SearchStatisticsDTO, @AuthUser() userpayload: UserPayload) {
        return this.statisticsService.getStatistics(searchDTO, userpayload);
    }
}