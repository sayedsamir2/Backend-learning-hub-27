import { Module } from '@nestjs/common';
import { AppService } from './app.service.js';
import { AppController } from './app.controller.js';
import { LessonsModule } from './Lessons/Lessons.module.js';
import { CoursesModule } from './Courses/Courses.module.js';

@Module({
  imports: [CoursesModule,LessonsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}