import { Body, Controller, Delete, Get, Param, Patch, Post } from "@nestjs/common";
import { LessonsService } from "./Lessons.service.js";
import { CreateLessonDto } from "./DTOs/CreateLessonDto.js";
import { UpdateLessonDto } from "./DTOs/UpdateLessonDto.js";

@Controller()
export class LessonsController{
    constructor(private readonly lessonsService:LessonsService){}

    // Add a lesson to a course
    @Post('/courses/:courseId/lessons')
    addLessonToCourse(
        @Param("courseId") courseId:string,
        @Body() body:CreateLessonDto
    ){
        return this.lessonsService.create(courseId,body);
    }
    
    // Retrieve all lessons of a course
    @Get('/courses/:courseId/lessons')
    getCourseLessons(@Param("courseId") courseId:string){
        return this.lessonsService.getByCourseId(courseId);
    }

    //Delete a lesson
    @Delete('/lessons/:id')
    delete(@Param("id") id:string){
        return this.lessonsService.delete(id);
    }

    //Change the order of lessons within a course
    @Patch('/courses/:courseId/lessons/reorder')
    reorderByCourseId(
        @Param("courseId") courseId:string,
        //Array of the new order like [2,1,...] 
        @Body() body:number[]
    ){
        return this.lessonsService.reorder(courseId,body);
    }

}