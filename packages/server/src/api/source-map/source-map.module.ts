import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";

import { PrismaService } from "~/common";

import { SourceMapController } from "./source-map.controller";
import { SourceMapProcessor } from "./source-map.processor";
import { SourceMapService } from "./source-map.service";

@Module({
  imports: [BullModule.registerQueue({ name: "sourceMap" })],
  controllers: [SourceMapController],
  providers: [SourceMapService, PrismaService, SourceMapProcessor],
})
export class SourceMapModule {}
