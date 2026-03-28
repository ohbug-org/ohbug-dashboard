import { Module } from "@nestjs/common";

import { PrismaService } from "~/common";

import { TasksService } from "./tasks.service";

@Module({ providers: [TasksService, PrismaService] })
export class TasksModule {}
