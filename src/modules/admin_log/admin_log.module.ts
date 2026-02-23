import { Module } from "@nestjs/common";
import { AdminLogService } from "./admin_log.service";
import { MongooseModule } from "@nestjs/mongoose";
import { AdminLog, AdminLogSchema } from "src/entities/admin_log.entity";
import { AdminLogController } from "./admin_log.controller";

@Module({
    imports: [ MongooseModule.forFeature([ { name: AdminLog.name, schema: AdminLogSchema } ]) ],
    controllers: [AdminLogController],
    providers: [AdminLogService],
    exports: [AdminLogService]
})
export class AdminLogModule {}