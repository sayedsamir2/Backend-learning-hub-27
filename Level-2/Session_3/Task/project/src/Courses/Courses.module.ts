import { Module } from "@nestjs/common";
import { CoursesService } from "./Courses.service.js";
import { CoursesController } from "./Courses.controller.js";

@Module({
    controllers: [CoursesController],
    providers: [CoursesService],
})
export class CoursesModule {}