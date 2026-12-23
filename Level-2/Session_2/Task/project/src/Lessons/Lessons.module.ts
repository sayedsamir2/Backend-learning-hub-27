import { Module } from "@nestjs/common";
import { LessonsService } from "./Lessons.service.js";
import { LessonsController } from "./Lessons.controller.js";

@Module({
    controllers: [LessonsController],
    providers: [LessonsService],
})
export class LessonsModule {}