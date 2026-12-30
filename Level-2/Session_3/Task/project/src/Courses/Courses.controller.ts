import { Body, Controller , Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { CoursesService } from "./Courses.service.js"
import { CreateCourseDto } from "./DTOs/CreateCourseDto.js";
import { UpdateCourseDto } from "./DTOs/UpdateCourseDto.js";
import { ApiKeyGuard } from "../guards/api-key.guard.js";
import { PositiveIntPipe } from "../pipes/parse-int.pipe.js";

@UseGuards(ApiKeyGuard)
@Controller('courses')
export class CoursesController {
    constructor(private readonly coursesService:CoursesService){}

    //Create a new course
    @Post()
    create(@Body() body:CreateCourseDto){
        return this.coursesService.create(body);
    }

    // Retrieve a course by ID
    @Get('/:id')
    get(@Param("id", PositiveIntPipe) id:number){
        return this.coursesService.getById(id);
    }
    
    //Update course information
    @Patch('/:id')
    update(
        @Param("id", PositiveIntPipe) id:number,
        @Body() body:UpdateCourseDto
    ){
        return this.coursesService.updateById(id,body);
    }

    //Search courses by title
    @Get()
    searchByTitle(@Query("title") title:string){
        return this.coursesService.searchByTitle(title);
    }
}