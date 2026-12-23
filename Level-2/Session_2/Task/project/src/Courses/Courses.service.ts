import { CreateCourseDto } from "./DTOs/CreateCourseDto.js";
import { Injectable, NotFoundException, ConflictException, Query } from "@nestjs/common";
import { UpdateCourseDto } from "./DTOs/UpdateCourseDto.js";

export type coursesType = {
    id: number
    title: string
    description: string
    instructor: string
    category: string
    duration: number
};

// 1. Courses API
// POST /courses Create a new course

// GET /courses/:id Retrieve a course by ID

// PATCH /courses/:id Update course information

// GET /courses?search=javascript Search courses by title

@Injectable()
export class CoursesService {
    private courses: coursesType[] = [
        {
            id:1,
            title: "Introduction to problem solving",
            description: "Learn c++ fundamentals",
            instructor: "L_Siny",
            category: "programming",
            duration: 20
        },
        {
            id:2,
            title: "Introduction to cooking",
            description: "Learn cooking fundamentals",
            instructor: "Sayed",
            category: "programming",
            duration: 100
        },
    ];

    create(course:CreateCourseDto){
        const alreadyExist = this.courses.find((c)=> course.title === c.title);
        if(alreadyExist) 
            throw new ConflictException('Course already exists');
        
        const newCourse = {
            id: this.courses.length +1, 
            ...course
        }

        this.courses.push(newCourse);
        return newCourse ;
    }
    
    getById(id:string) {
        const course = this.courses.find((c)=> parseInt(id) === c.id);
        if(!course) 
            throw new NotFoundException("There is no course with this id")

        return course;
    }
    
    updateById(id:string , updateCourse:UpdateCourseDto ){
        const idx = this.courses.findIndex((c)=> parseInt(id) === c.id);
        if(idx === -1) 
            throw new NotFoundException("There is no course with this id");

        this.courses[idx] = { ...this.courses[idx], ...updateCourse };
        return this.courses[idx] ;
    }

    searchByTitle(title:string){
        const course = this.courses.find((c)=> c.title === title);
        if(!course)
            throw new NotFoundException("There is no course with this title");

        return course ;
    }
}