import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";

import { PrismaService } from "~/common";

import { ReportController } from "./report.controller";
import { ReportProcessor } from "./report.processor";
import { ReportService } from "./report.service";

@Module({
  imports: [
    BullModule.registerQueue({ name: "document" }),
    BullModule.registerQueue({ name: "alert" }),
  ],
  controllers: [ReportController],
  providers: [ReportService, ReportProcessor, PrismaService],
})
export class ReportModule {}
