# Learning Management System (LMS)

## Project Idea

Build an educational platform where instructors can create courses and
manage their lessons, while students can browse available courses.

The system has two main modules:

-   **Courses Module:** responsible for creating, retrieving, updating,
    deleting, filtering, and searching courses.
-   **Lessons Module:** responsible for managing lessons that belong to
    specific courses.

### 1. Courses API

  POST          `/courses`                        Create a new course


  GET           `/courses/:id`                    Retrieve a course by ID

  PATCH         `/courses/:id`                    Update course information


  GET           `/courses?search=javascript`      Search courses by title

**Create Course --- Request Body**

``` json
{
  "title": "Introduction to TypeScript",
  "description": "Learn TypeScript fundamentals",
  "instructor": "Ahmed",
  "category": "programming",
  "duration": 20
}
```

### 2. Lessons API

  POST                    `/courses/:courseId/lessons`           Add a lesson to a course

  GET                     `/courses/:courseId/lessons`           Retrieve all lessons of a course

  DELETE                  `/lessons/:id`                         Delete a lesson

  PATCH                   `/courses/:courseId/lessons/reorder`   Change the order of lessons within a course

  --------------------------------------------------------------------------------------

**Create Lesson --- Request Body**

``` json
{
  "title": "TypeScript Interfaces",
  "content": "Introduction to interfaces",
  "order": 1
}
```


### 3. Data Models

Define the following TypeScript interfaces:

**Course**

-   `id: number`
-   `title: string`
-   `description: string`
-   `instructor: string`
-   `category: string`
-   `duration: number`

**Lesson**

-   `id: number`
-   `title: string`
-   `content: string`
-   `order: number`
-   `courseId: number`

### 4. Required DTOs

-   `CreateCourseDto`
-   `UpdateCourseDto`
-   `CreateLessonDto`
-   `UpdateLessonDto`

### 5. General Requirements

1.  Create a new NestJS project using the Nest CLI(prefered).
2.  Generate separate modules, controllers, and services for Courses and
    Lessons.
3.  Define interfaces for the main data models.
4.  Use DTOs for request body data.
5.  Keep business logic inside services.
6.  Use Dependency Injection to provide services to controllers.
7.  Use route parameters, query parameters, and request bodies where
    appropriate.
8.  Store data temporarily in arrays inside the services.
9. Handle cases where a requested course or lesson does not exist.

**Note:** The listed endpoints describe the required API behavior.
Decide how to organize the methods inside your controllers and services
while following NestJS conventions.

## 6. Submission Instructions

1. After implementing the APIs, add all of the endpoints to a Postman
   collection.
2. Use OBS to record a video of your screen while you test the APIs in
   Postman. Make sure the requests and their responses are visible in the
   recording.
3. Upload the video to Google Drive and update its sharing settings so the
   reviewer can open it.
4. Sync your fork with the upstream repository before submitting.
5. In your fork, create the folder
   `Level-2/Session_2/Task/project/` and put the complete Task there.
6. Commit and push your changes to your fork. Add the path to your project
   in the issue along with the Google Drive video link.
