import { HttpModule } from "@nestjs/axios";
import { Module } from "@nestjs/common";

import { PrismaService } from "~/common";

import { AlertProcessor } from "./alert.processor";

@Module({
  imports: [HttpModule],
  providers: [AlertProcessor, PrismaService],
})
export class AlertModule {}
