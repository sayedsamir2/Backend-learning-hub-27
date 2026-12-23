import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { CreateLessonDto } from "./DTOs/CreateLessonDto.js";
import { UpdateLessonDto } from "./DTOs/UpdateLessonDto.js";

export type LessonType ={
    id: number,
    title: string,
    content: string,
    order: number,
    courseId: number
}
// 2. Lessons API
// POST /courses/:courseId/lessons Add a lesson to a course

// GET /courses/:courseId/lessons Retrieve all lessons of a course

// DELETE /lessons/:id Delete a lesson

// PATCH /courses/:courseId/lessons/reorder Change the order of lessons within a course

@Injectable()
export class LessonsService{
    private lessons:LessonType[] = [
        {
            id: 1 ,
            title: "Data structure",
            content: "Introduction to Graphs",
            order: 1,
            courseId: 1
        },
        {
            id: 2 ,
            title: "TypeScript Loops",
            content: "Introduction to Loops",
            order: 1,
            courseId: 2
        },
        {
            id: 3 ,
            title: "TypeScript Functions",
            content: "Introduction to Functions",
            order: 2,
            courseId: 2
        }
    ];
    
    create(courseId:string ,lesson:CreateLessonDto){
        const alreadyExist = this.lessons.find((l)=> l.title === lesson.title);
        
        if(alreadyExist){
            if(alreadyExist.courseId === parseInt(courseId))
                throw new ConflictException("Lesson already exists in this course");
            
            throw new ConflictException(`Lesson already exists in course with id: ${courseId}`);
        }
        const newLesson:LessonType = {
            id: this.lessons.length +1,
            ...lesson,
            courseId: parseInt(courseId)
        }

        this.lessons.push(newLesson);
        return newLesson ;
    }
    
    getByCourseId(courseId:string){
        return this.lessons.filter((l)=> l.courseId === parseInt(courseId)) ;
    }

    delete(id:string){
        const idx = this.lessons.findIndex((l)=> parseInt(id) === l.id);
        
        if(idx===-1)
            throw new NotFoundException("There is no lesson with this id")

        this.lessons.splice(idx,1);
    }

    reorder(courseId:string,newOrder:number[]){
        const lessons:LessonType[] = this.lessons
            .filter((l)=> l.courseId === parseInt(courseId))
            .sort((a,b)=> a.order - b.order);
        
        if(
            new Set(newOrder).size !== lessons.length &&
            newOrder.every((n)=> n > 1 && n <= lessons.length)
        )
            throw new BadRequestException('Invalid lessons order');

        lessons.forEach((lesson,idx) =>
            lesson.order = newOrder[idx]
        );

        return lessons ;
    }
}
