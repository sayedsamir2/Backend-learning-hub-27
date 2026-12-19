# Learning Management System (LMS)

## Request Lifecycle Upgrade

### Overview

In this task, you will continue working on your existing **Learning Management System (LMS)** project from the previous session.

You will enhance the existing Courses API by applying the following NestJS concepts:

- Middleware
- Guards
- Interceptors
- Pipes and Validation

The goal is to understand how these components work within the NestJS request lifecycle and how they help organize request handling.

---

## 1. Request ID Middleware

Create a middleware named `RequestIdMiddleware`.

**Requirements:**

- Generate a unique ID for each incoming request using `crypto.randomUUID()`.
- Attach the generated ID to the request object (`req['requestId']`).
- Set a response header named `x-request-id` with the generated ID.
- Apply the middleware to both Courses and Lessons routes.

**Example Postman Response Header:**

```text
x-request-id: 550e8400-e29b-41d4-a716-446655440000
```

---

## 2. API Key Guard

Create a guard named `ApiKeyGuard`.

**Requirements:**

- Check for an API key in the request header named `x-api-key`.
- Use the following demo API key:

```text
lms-demo-key
```

- Allow the request if the key is correct.
- Throw a `ForbiddenException` if the key is missing or incorrect.
- Apply the guard to the Courses Controller.

---

## 3. Response Transform Interceptor

Create an interceptor named `TransformInterceptor`.

**Requirements:**

- Wrap all successful responses in a consistent JSON structure containing:

```json
{
  "success": true,
  "data": {},
  "timestamp": "2026-12-11T14:30:00.000Z"
}
```

- The `data` property should contain the original response returned by the Controller.
- The `timestamp` should represent the time when the response is generated.
- Apply the interceptor globally.

**Expected Behavior:**

All successful API responses should follow the same response structure, regardless of the endpoint.

---

## 4. Pipes and Validation

Add validation to the existing `CreateCourseDto`.

**Requirements:**

- `title`: must be a non-empty string.
- `description`: must be a non-empty string.
- `instructor`: must be a non-empty string.
- `duration`: must be a positive integer.

Use the appropriate decorators from `class-validator`.

Configure a global `ValidationPipe` with:

- `whitelist: true`
- `forbidNonWhitelisted: true`
- `transform: true`

Also:

- Use `ParseIntPipe` to validate the course ID in a route parameter.

**Note:** You only need to apply DTO validation to `CreateCourseDto` in this task.

---

## 5. Expected Request Lifecycle

Understand how the components you implemented participate in handling a request.

```text
Incoming Request
       |
       v
   Middleware
       |
       v
     Guard
       |
       v
Interceptor (Before)
       |
       v
     Pipes
       |
       v
   Controller
       |
       v
    Service
       |
       v
Interceptor (After)
       |
       v
   Response
```

---

## General Requirements

- Continue working on your existing LMS project.
- Keep the existing Modules, Controllers, and Services structure.
- Keep using arrays for temporary data storage.
- Keep business logic inside Services, not Controllers.
- Use NestJS built-in exceptions such as `NotFoundException` when a requested Course does not exist.

---

## Testing Requirements

Use Postman to test the following cases:

| Test Case | Expected Result |
|---|---|
| Send a request with a valid API key | Request is allowed |
| Send a request without an API key | `403 Forbidden` |
| Create a course with valid data | Course is created |
| Create a course with invalid data | `400 Bad Request` |
| Send a non-numeric course ID | `400 Bad Request` |
| Request a course that does not exist | `404 Not Found` |

**Make sure that:**

- Middleware generates a unique Request ID, attaches it to the request object, and adds it to the response using the `x-request-id` header.
- Interceptor wraps all successful responses with `success: true`, the original response inside `data`, and a `timestamp`.
- The original Controller response is preserved inside the `data` property.


---

## Submission

1. Update your Postman collection with the new test cases.
2. Record a video using OBS showing:
   - The implemented features.
   - The API requests and their responses in Postman.
3. Upload the video to Google Drive and make sure the link is accessible.
4. Sync your fork with the upstream repository.
5. Place your project in the assigned session folder.
6. Commit and push your changes.
7. Submit the following in the assigned GitHub issue:
   - Your project folder path.
   - Your Google Drive video link.

---
