# **Hands-On: NestJS Middleware, Guards, Interceptors, Pipes & Filters**

## **Exercise 1: Middleware**

**Objective:** Create a middleware that logs request information.

- Create `src/common/middlewares/logging.middleware.ts`.
- Create a `LoggingMiddleware` class with the `@Injectable()` decorator.
- Implement the `NestMiddleware` interface and its `use()` method.
- Log the request method and URL.
- Ensure the request can continue after the middleware.

## **Exercise 2: Guard**

**Objective:** Create a guard that validates an API key.

- Create `src/common/guards/api-key.guard.ts`.
- Create an `ApiKeyGuard` class with the `@Injectable()` decorator.
- Implement the `CanActivate` interface and its `canActivate()` method.
- Access the HTTP request using `context.switchToHttp().getRequest()` and read the `x-api-key` header.
- Allow only `secret-123` and reject missing or incorrect keys.

## **Exercise 3: Pipe**

**Objective:** Create a custom pipe that validates UUID values.

- Create `src/common/pipes/parse-id.pipe.ts`.
- Create a `ParseIdPipe` class with the `@Injectable()` decorator.
- Implement the `PipeTransform` interface and its `transform()` method.
- Validate the received value using `isUUID` from `class-validator`.
- Throw `BadRequestException` with `"Invalid UUID format"` if the value is invalid.
- Return the original value if it is valid.

**Sample values:**

- Invalid UUID: `abc`
- Valid UUID: `1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed`

**Note:** Only create and implement the required classes. No controllers, services, endpoints, or registration are required at this stage.
