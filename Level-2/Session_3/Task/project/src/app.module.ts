import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppService } from './app.service.js';
import { AppController } from './app.controller.js';
import { LessonsModule } from './Lessons/Lessons.module.js';
import { CoursesModule } from './Courses/Courses.module.js';
import { RequestIdMiddleware } from './middlewares/request-id.middleware.js';

@Module({
  imports: [CoursesModule,LessonsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('courses' , 'lessons');
  }
}