# NestJS -- Authentication & Authorization

# Agenda

1.  **Quick Recap**
    -   NestJS Folder Structure
    -   Layering in NestJS
    -   Order of Layers and the Purpose of Each Layer
2.  **Introduction to Authentication & Authorization**
    -   Difference between Authentication and Authorization
    -   What is JWT?
3.  **Config Module & Environment Variables**
    -   Understanding `.env`
    -   Installing and configuring `ConfigModule`
    -   Accessing environment variables using `ConfigService`
4.  **Authentication Implementation**
    -   Installing and configuring `JwtModule`
    -   Creating DTOs and validating user input
    -   Preparing temporary users data
    -   Password hashing with Bcrypt
    -   Register and Login
    -   Generating JWT
    -   Authentication Guard
    -   Getting the Current User with a Custom Decorator
5.  **Authorization Implementation**
    -   Understanding role-based authorization
    -   Creating a custom `@Roles()` decorator
    -   Reading route metadata using `Reflector`
    -   Creating an `AuthorizationGuard`
    -   Protecting admin-only endpoints

------------------------------------------------------------------------

# 1. Quick Recap

Before starting Authentication & Authorization, let's quickly remember
some important NestJS concepts.

## 1.1 NestJS Folder Structure

NestJS uses a modular architecture. We organize related features into
modules, and each module can contain its own controllers, services, and
other providers.

A simplified project structure may look like this:

``` text
src/
│
├── app.module.ts
├── app.controller.ts
├── app.service.ts
│
├── users/
│   ├── users.module.ts
│   ├── users.controller.ts
│   └── users.service.ts
│
├── auth/
│   ├── auth.module.ts
│   ├── auth.controller.ts
│   └── auth.provider.ts
│
└── main.ts
```

### Main files

-   **Module:** Groups related components together and defines their
    dependencies.
-   **Controller:** Handles incoming HTTP requests, defines routes, and
    communicates with providers.
-   **Service / Provider:** Contains business logic and reusable
    operations.
-   **main.ts:** The entry point of the application. It bootstraps the
    NestJS application.

## 1.2 Layering in NestJS

Layering means separating our application into different parts, where
each part has a clear responsibility.

Instead of writing all the code inside one file or one controller, we
distribute responsibilities across different layers.

This makes our application easier to understand, test, maintain, and
extend.

### NestJS Layers Diagram

![NestJS Layers](https://miro.medium.com/v2/resize:fit:1100/format:webp/1*DPQb4MiOBOPkZvbDcnUhHA.png)

## 1.3 Request Lifecycle and the Purpose of Each Layer

For a typical HTTP request, the simplified flow is:

``` text
Client
  |
  v
Middleware
  |
  v
Guards
  |
  v
Interceptors (before)
  |
  v
Pipes
  |
  v
Controller
  |
  v
Service / Provider
  |
  v
Database
  |
  v
Interceptors (after)
  |
  v
Client Response
```

### What does each component do?

1.  **Middleware**
    -   Runs before the route handler.
    -   Can execute code, inspect or modify the request, and call the
        next middleware.
    -   Common use cases: logging and request preprocessing.
2.  **Guard**
    -   Decides whether a request is allowed to continue.
    -   Commonly used for authentication and authorization.
    -   Example: checking whether the request contains a valid JWT.
3.  **Interceptor**
    -   Can execute logic before and after the route handler.
    -   Common use cases: logging, measuring execution time, and
        transforming responses.
4.  **Pipe**
    -   Transforms or validates incoming data before it reaches the
        controller.
    -   Example: validating the body of a registration request using DTO
        validation.
5.  **Controller**
    -   Defines endpoints and receives the incoming request.
    -   Passes the required data to the appropriate service/provider.
    -   Returns the result to the client.
6.  **Service / Provider**
    -   Contains the application's business logic.
    -   Example: checking whether an email already exists or generating
        a JWT.
7.  **Database Layer**
    -   Responsible for storing and retrieving persistent data.
    -   We are not using a database in this session; we will use an
        array temporarily.

**Important:** Modules, controllers, and providers are architectural
building blocks, while middleware, guards, interceptors, and pipes
participate in the request lifecycle. They are related concepts, but
they are not all the same kind of layer.

------------------------------------------------------------------------

# 2. Introduction to Authentication & Authorization

## 2.1 Authentication vs Authorization

### Authentication -- Who are you?

Authentication is the process of verifying the identity of a user.

**Example:**

1.  A user enters their email and password.
2.  The server checks whether the email exists.
3.  The server verifies the password.
4.  If the credentials are correct, the user is authenticated.

### Authorization -- What are you allowed to do?

Authorization determines what an authenticated user is allowed to access
or perform.

**Example:**

Imagine an application with two roles:

-   **Admin:** Can manage users and access the admin dashboard.
-   **User:** Can access normal application features, but cannot manage
    users.

Both users can successfully log in, but they do not have the same
permissions.

### Remember

-   **Authentication:** Verifies the user's identity.
-   **Authorization:** Determines the user's permissions.

## 2.2 What is JWT?

JWT stands for **JSON Web Token**.

It is a compact token format used to transfer information between
parties. In authentication systems, we commonly use JWT so the client
can send a token with protected requests instead of sending the email
and password every time.

### How does JWT authentication work?

1.  The user sends their email and password to the login endpoint.
2.  The server validates the credentials.
3.  If the credentials are correct, the server generates a JWT.
4.  The client stores the token.
5.  The client sends the token with subsequent protected requests.
6.  The server verifies the token and reads its payload to identify the
    user.

### JWT Structure

A JWT consists of three parts:

``` text
Header.Payload.Signature
```

-   **Header:** Contains information about the token type and signing
    algorithm.
-   **Payload:** Contains claims or data, such as the user's ID and
    role.
-   **Signature:** Allows the server to verify that the token has not
    been modified and was signed using the expected key.

Example payload:

``` json
{
  "id": 6,
  "role": "admin"
}
```

**Important Notes:**

-   A signed JWT is not encrypted by default. Its payload can be decoded
    by anyone who has the token.
-   Do not put passwords or other sensitive information inside the
    payload.
-   The secret key must remain private on the server.
-   A JWT should have an expiration time.

------------------------------------------------------------------------

# 3. Config Module & Environment Variables

## 3.1 What is an Environment Variable?

An environment variable is a value stored outside our source code and
provided to the application through its runtime environment.

We commonly use environment variables for configuration values that may
change between environments, such as:

-   Database connection strings.
-   JWT secrets.
-   API keys.
-   Application ports.
-   Token expiration times.

### Coming from Express.js

In a Node.js / Express application, we may use the `dotenv` package:

``` bash
npm install dotenv
```

Then load the `.env` file:

``` ts
import dotenv from 'dotenv';

dotenv.config();

const port = process.env.PORT;
const jwtSecret = process.env.JWT_SECRET;
```

In NestJS, we can use `@nestjs/config`, which integrates environment
configuration with NestJS and provides the `ConfigModule` and
`ConfigService`.

## 3.2 Create an Environment File

Create a file named `.env.development` in the project root:

``` env
JWT_SECRET=my_super_secret_key
JWT_EXPIRES_IN=1d
```

-   `JWT_SECRET`: The secret used to sign and verify JWTs.
-   `JWT_EXPIRES_IN`: The token expiration duration.

**Security note:** Never commit real secrets to Git. Add environment
files containing secrets to `.gitignore`. Use a strong, unpredictable
secret outside local practice projects.

## 3.3 Install Config Module

``` bash
npm install @nestjs/config
```

## 3.4 Configure ConfigModule

Import `ConfigModule`:

``` ts
import { ConfigModule } from '@nestjs/config';
```

Then add it to the `imports` array in `app.module.ts`:

``` ts
@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '.env.development',
      isGlobal: true,
    }),
  ],
})
export class AppModule {}
```

### Understanding the configuration

-   **`ConfigModule.forRoot()`**
    -   Initializes the configuration module.
    -   Loads environment variables and makes configuration available to
        the application.
-   **`envFilePath: '.env.development'`**
    -   Tells NestJS which environment file to load.
    -   Here, we are loading `.env.development` instead of the default
        `.env`.
-   **`isGlobal: true`**
    -   Makes `ConfigModule` globally available.
    -   Other modules can inject `ConfigService` without importing
        `ConfigModule` again.

## 3.5 Using ConfigService

We can inject `ConfigService` into a class and use it to read
environment variables.

``` ts
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ExampleService {
  constructor(private readonly configService: ConfigService) {}

  getJwtSecret() {
    return this.configService.get<string>('JWT_SECRET');
  }
}
```

`configService.get()` reads the value associated with the provided
environment variable name.

For example:

``` ts
this.configService.get<string>('JWT_SECRET');
```

This is similar in purpose to:

``` ts
process.env.JWT_SECRET;
```

However, `ConfigService` gives us a NestJS-friendly way to access
configuration values through dependency injection.

------------------------------------------------------------------------

# 4. Authentication Implementation

We will now implement a basic authentication flow:

``` text
Register
   |
   v
Validate Request Body
   |
   v
Check if Email Already Exists
   |
   v
Hash Password
   |
   v
Save User Temporarily in Array


Login
   |
   v
Validate Request Body
   |
   v
Find User by Email
   |
   v
Compare Password with Bcrypt
   |
   v
Generate JWT
   |
   v
Return Token
```

## 4.1 Install JWT Module

``` bash
npm install @nestjs/jwt
```

The `@nestjs/jwt` package provides `JwtModule` and `JwtService`, which
help us sign and verify JSON Web Tokens.

Import the required classes:

``` ts
import { JwtModule, JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { StringValue } from 'ms';
```

### What are JwtModule and JwtService?

-   **JwtModule:** Registers and configures JWT functionality in our
    NestJS application.
-   **JwtService:** Provides methods to work with JWTs, such as
    `sign()`, `signAsync()`, `verify()`, and `verifyAsync()`.

## 4.2 Configure JwtModule

We want the JWT secret and expiration time to come from the environment
file instead of writing them directly in our source code.

We can configure `JwtModule` asynchronously using `registerAsync()`:

``` ts
JwtModule.registerAsync({
  inject: [ConfigService],
  useFactory: (config: ConfigService) => {
    console.log('JWT_SECRET exists:', !!config.get('JWT_SECRET'));

    return {
      secret: config.get<StringValue>('JWT_SECRET'),
      global: true,
      signOptions: {
        expiresIn: config.get<StringValue>('JWT_EXPIRES_IN'),
      },
    };
  },
}),
```

### Understanding the configuration

-   **`registerAsync()`**
    -   Allows us to configure `JwtModule` asynchronously.
    -   This is useful when configuration values depend on another
        provider, such as `ConfigService`.
-   **`inject: [ConfigService]`**
    -   Tells NestJS to inject `ConfigService` into the factory
        function.
-   **`useFactory`**
    -   A factory function that returns the JWT module configuration.
    -   NestJS executes it and provides the dependencies listed in
        `inject`.
-   **`config.get('JWT_SECRET')`**
    -   Reads the JWT secret from the environment configuration.
-   **`!!config.get('JWT_SECRET')`**
    -   Converts the value into a boolean.
    -   The log prints `true` if a secret exists and `false` if it does
        not.
    -   This is a debugging check; do not print the actual secret.
-   **`global: true`**
    -   Makes the JWT module's exported provider available globally, so
        other modules can use `JwtService` without importing `JwtModule`
        again.
-   **`signOptions.expiresIn`**
    -   Defines the default expiration time for generated tokens.

### Why do we use `StringValue`?

The `expiresIn` option accepts specific duration formats, such as `1d`,
`2h`, or `30m`.

The `StringValue` type from the `ms` package can help TypeScript
understand these duration strings.

If the project does not already have the package:

``` bash
npm install ms
npm install -D @types/ms
```

Depending on the installed versions and type definitions, the exact type
expected by `expiresIn` may differ. Keep the JWT configuration
type-compatible with the installed `@nestjs/jwt` version.

## 4.3 Important: Register Providers in UsersModule

If `UsersModule` needs to inject `JwtService`, make sure the provider is
available to it.

For the module structure used in this practice, the providers may look
like this:

``` ts
@Module({
  providers: [JwtService, AuthProvider, UsersService],
})
export class UsersModule {}
```

**Important clarification:** Normally, when using `JwtModule`, we should
import the module that exports `JwtService` rather than manually
registering `JwtService` as a provider. Since we configured `JwtModule`
with `global: true`, its exported `JwtService` should be available to
other modules. Avoid registering a second `JwtService` instance manually
unless you have a specific reason.

The important idea is that NestJS must be able to resolve every
dependency injected into a class.

------------------------------------------------------------------------

# 5. DTOs & Data Validation

Before implementing registration and login, we need to validate the
incoming request data.

## 5.1 What is a DTO?

DTO stands for **Data Transfer Object**.

A DTO defines the expected shape of data that enters or leaves a
particular part of our application.

In NestJS, DTO classes are commonly used with validation decorators to
validate incoming request bodies.

## 5.2 Install Validation Packages

``` bash
npm install class-validator class-transformer
```

-   **class-validator:** Provides decorators such as `IsEmail`,
    `IsString`, and `MinLength`.
-   **class-transformer:** Helps transform plain incoming objects into
    class instances, which is important for class-based validation.

Make sure a global `ValidationPipe` is enabled in `main.ts`:

``` ts
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
);
```

### What do these options mean?

-   **`whitelist: true`**
    -   Removes properties that do not have validation decorators in the
        DTO.
-   **`forbidNonWhitelisted: true`**
    -   Instead of silently removing unexpected properties, it rejects
        the request.
-   **`transform: true`**
    -   Transforms incoming plain objects into DTO class instances and
        enables applicable transformations.

## 5.3 RegisterUserDto

Create a DTO file:

``` text
users/
└── dtos/
    └── register-user.dto.ts
```

Code:

``` ts
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  IsStrongPassword,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterUserDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(20)
  @MinLength(3)
  name: string;

  @IsNotEmpty()
  @IsEmail()
  @IsString()
  @MaxLength(200)
  @MinLength(10)
  email: string;

  @IsNotEmpty()
  @IsString()
  @IsStrongPassword()
  @MaxLength(20)
  password: string;
}
```

### Explanation of the decorators

  ---------------------------------------------------------------------
  Decorator                          Purpose
  ---------------------------------- ----------------------------------
  `@IsNotEmpty()`                    Rejects empty values.

  `@IsString()`                      Ensures the value is a string.

  `@IsEmail()`                       Checks that the value has a valid
                                     email format.

  `@MinLength(3)`                    Requires at least 3 characters.

  `@MaxLength(20)`                   Allows at most 20 characters.

  `@IsStrongPassword()`              Checks password strength according
                                     to its default rules.
  ---------------------------------------------------------------------

**Note:** `@IsStrongPassword()` has its own default requirements,
including minimum length and character variety. Its default minimum
length may be greater than the `@MaxLength(20)` limit, which is fine as
long as the password satisfies both rules.

## 5.4 LoginUserDto

Login only needs the email and password:

``` ts
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  IsStrongPassword,
  MaxLength,
  MinLength,
} from 'class-validator';

export class LoginUserDto {
  @IsNotEmpty()
  @IsEmail()
  @IsString()
  @MaxLength(200)
  @MinLength(10)
  email: string;

  @IsNotEmpty()
  @IsString()
  @IsStrongPassword()
  @MaxLength(20)
  password: string;
}
```

For login, we may choose to validate the password as a non-empty string
without reapplying all password-strength rules. The password-strength
requirement is most important when creating a new password; login should
generally accept the existing password and compare it with the stored
hash.

------------------------------------------------------------------------

# 6. Temporary Users Data

We have not started working with a database yet, so we will use a normal
array to store users temporarily.

## 6.1 User Interface

``` ts
export interface UserI {
  id: number;
  name: string;
  email: string;
  password: string;
  role: 'user' | 'admin';
}
```

### Explanation

-   `id`: Unique identifier for each user.
-   `name`: User's name.
-   `email`: User's email address.
-   `password`: The hashed password, not the original plain-text
    password.
-   `role`: The user's role. For now, we have two roles: `user` and
    `admin`.

## 6.2 Users Array

``` ts
export const users: UserI[] = [
  {
    id: 1,
    name: 'Ahmed Mohamed',
    email: 'ahmed@example.com',
    password: '$2b$10$N9qo8uLOickgx2ZMRZoMye...',
    role: 'admin',
  },
  {
    id: 2,
    name: 'Omar Khaled',
    email: 'omar@example.com',
    password: '$2b$10$N9qo8uLOickgx2ZMRZoMye...',
    role: 'user',
  },
  {
    id: 3,
    name: 'Sara Ali',
    email: 'sara@example.com',
    password: '$2b$10$N9qo8uLOickgx2ZMRZoMye...',
    role: 'user',
  },
  {
    id: 4,
    name: 'Youssef Hassan',
    email: 'youssef@example.com',
    password: '$2b$10$N9qo8uLOickgx2ZMRZoMye...',
    role: 'user',
  },
  {
    id: 5,
    name: 'Mariam Adel',
    email: 'mariam@example.com',
    password: '$2b$10$N9qo8uLOickgx2ZMRZoMye...',
    role: 'user',
  },
  {
    id: 6,
    name: 'Muhammed Elsiny',
    email: 'muhammedkhaled7882@gmail.com',
    password: '$2b$10$LuuJBH.94OkmoxL2bmoKKOAF.m5yLVpkVinNLZ30ADL3zO0VuRycC',
    role: 'admin',
  },
];
```

**Important:** These are temporary in-memory records. Changes made to
this array will be lost when the application restarts. Also, the
shortened hash strings containing `...` are placeholders and cannot be
used to verify passwords. Use complete Bcrypt hashes for users who need
to log in during the practice.

------------------------------------------------------------------------

# 7. Password Hashing with Bcrypt

## 7.1 Why Shouldn't We Store Plain-Text Passwords?

Imagine that we store passwords directly:

``` ts
{
  email: 'ahmed@example.com',
  password: 'Ahmed@123'
}
```

If someone gains access to our database, they can immediately read every
user's password.

This is why we should never store plain-text passwords.

Instead, we store a **password hash**.

Hashing transforms a password into a value that cannot practically be
reversed to recover the original password.

## 7.2 Install Bcrypt

``` bash
npm install bcrypt
npm install -D @types/bcrypt
```

Import it:

``` ts
import bcrypt from 'bcrypt';
```

## 7.3 Hash a Password

``` ts
const password = await bcrypt.hash(userDto.password, 10);
```

-   `userDto.password`: The original password received from the user.
-   `10`: The salt rounds (cost factor) used by Bcrypt.
-   `await`: Hashing is asynchronous, so we wait for the result.

The returned value is the hash that we should store.

## 7.4 Compare a Password

During login, we need to compare the password entered by the user with
the stored hash.

``` ts
const isMatched = await bcrypt.compare(
  userDto.password,
  storedHashedPassword,
);
```

-   First argument: The plain-text password entered during login.
-   Second argument: The previously stored Bcrypt hash.
-   Result: `true` if the password matches the hash; otherwise, `false`.

**Important:** We do not decrypt the hash. Bcrypt's `compare()` performs
the verification for us.

------------------------------------------------------------------------

# 8. Authentication Provider

Now we can implement the registration and login logic.

``` ts
import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';

import { RegisterUserDto } from './dtos/register-user.dto.js';
import { UserI, users } from './data/users.data.js';
import bcrypt from 'bcrypt';
import { LoginUserDto } from './dtos/login-user.dto.js';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { PayloadType } from '../types/payload.type.js';
import { StringValue } from 'ms';

@Injectable()
export class AuthProvider {
  constructor(
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
  ) {}

  public async register(userDto: RegisterUserDto) {
    if (users.find((user) => user.email === userDto.email)) {
      throw new ConflictException('Email already exists');
    }

    const password = await bcrypt.hash(userDto.password, 10);

    const registeredUser: UserI = {
      ...userDto,
      password,
      id: users.length + 1,
      role: 'user',
    };

    users.push(registeredUser);

    return registeredUser;
  }

  public async login(userDto: LoginUserDto) {
    const loggedUser = users.find(
      (user) => user.email === userDto.email,
    );

    if (!loggedUser) {
      throw new BadRequestException('Invalid email or password');
    }

    const storedPassword = loggedUser.password;

    const isMatched = await bcrypt.compare(
      userDto.password,
      storedPassword,
    );

    if (!isMatched) {
      throw new BadRequestException('Invalid email or password');
    }

    const payload: PayloadType = {
      id: loggedUser.id,
      role: loggedUser.role,
    };

    return this.jwtService.signAsync(payload, {
      secret: this.configService.get<StringValue>('JWT_SECRET'),
    });
  }
}
```

## 8.1 Understanding the Code

### `@Injectable()`

``` ts
@Injectable()
export class AuthProvider {
```

Marks the class as a NestJS provider, allowing NestJS to manage its
lifecycle and inject it into other classes.

### Constructor Injection

``` ts
constructor(
  private readonly configService: ConfigService,
  private readonly jwtService: JwtService,
) {}
```

We inject two dependencies:

-   `ConfigService`: To access environment variables.
-   `JwtService`: To generate JWT tokens.

`private readonly` creates and initializes class properties through the
constructor parameter. `readonly` prevents reassignment of the property.

### Register Method

``` ts
if (users.find((user) => user.email === userDto.email)) {
  throw new ConflictException('Email already exists');
}
```

We search for an existing user with the same email.

-   `find()` returns the first matching user.
-   If a user exists, we throw `ConflictException`.
-   HTTP status code: `409 Conflict`.

Hash the password:

``` ts
const password = await bcrypt.hash(userDto.password, 10);
```

We hash the original password before storing the user.

Create the new user:

``` ts
const registeredUser: UserI = {
  ...userDto,
  password,
  id: users.length + 1,
  role: 'user',
};
```

-   `...userDto`: Copies the name, email, and other properties from the
    DTO.
-   `password`: Overrides the original password with the hashed
    password.
-   `id`: Generates a simple ID based on the current array length.
-   `role`: Assigns the default role `user`.

Add the user:

``` ts
users.push(registeredUser);
```

Stores the new user in our temporary array.

### Login Method

Find the user:

``` ts
const loggedUser = users.find(
  (user) => user.email === userDto.email,
);
```

We search for the user using the provided email.

If the user does not exist:

``` ts
if (!loggedUser) {
  throw new BadRequestException('Invalid email or password');
}
```

We return a generic error message.

**Why use the same message for an invalid email and an invalid
password?**

To avoid revealing whether a particular email address exists in our
system.

Compare the password:

``` ts
const isMatched = await bcrypt.compare(
  userDto.password,
  storedPassword,
);
```

We compare the entered password against the stored Bcrypt hash.

If the password does not match, we reject the login.

### Generate JWT

``` ts
const payload: PayloadType = {
  id: loggedUser.id,
  role: loggedUser.role,
};
```

The payload contains the information we want to include in the token.

Then:

``` ts
return this.jwtService.signAsync(payload, {
  secret: this.configService.get<StringValue>('JWT_SECRET'),
});
```

-   `signAsync()`: Generates a signed JWT asynchronously.
-   `payload`: The data stored inside the token.
-   `secret`: The secret key used to sign the token.

The method returns the generated token to the caller.

**Note:** `JwtModule` already has a default secret configured. Passing
`secret` here overrides the default for this signing operation. We can
also rely on the module configuration and call `signAsync(payload)`
without passing the secret again.

**Security improvement:** Do not return the complete user object from
registration because it contains the password hash. In a real
application, return a safe response that excludes the password.

------------------------------------------------------------------------

# 9. JWT Payload Type

We need a TypeScript type describing the data we place inside the token.

Create:

``` text
src/
└── types/
    └── payload.type.ts
```

Example:

``` ts
export type PayloadType = {
  id: number;
  role: 'user' | 'admin';
};
```

This helps TypeScript check the structure of the payload when generating
and verifying tokens.

------------------------------------------------------------------------

# 10. Authentication Guard

After generating a token, we need a way to protect specific endpoints.

This is where **Guards** come in.

A Guard is responsible for deciding whether a request is allowed to
continue to the controller.

In our case, the `AuthGuard` will:

1.  Read the token from the incoming request.
2.  Check whether a token was provided.
3.  Verify the token using our JWT secret.
4.  Read the payload.
5.  Attach the payload to the request.
6.  Allow the request to continue if everything is valid.

## 10.1 AuthGuard Code

``` ts
import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import { PayloadType } from '../../types/payload.type.js';
import { ConfigService } from '@nestjs/config';
import { StringValue } from 'ms';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext) {
    try {
      const req = context.switchToHttp().getRequest();

      const token = req.headers.token as string;

      if (!token) {
        throw new BadRequestException('Token must be provided');
      }

      const payload: PayloadType =
        await this.jwtService.verifyAsync(token, {
          secret: this.config.get<StringValue>('JWT_SECRET'),
        });

      req['user'] = payload;

      return true;
    } catch (error: any) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
```

## 10.2 Understanding the Guard

### `implements CanActivate`

``` ts
export class AuthGuard implements CanActivate {
```

`CanActivate` is a NestJS interface that requires us to implement the
`canActivate()` method.

This method decides whether the request can continue.

### Inject Dependencies

``` ts
constructor(
  private readonly jwtService: JwtService,
  private readonly config: ConfigService,
) {}
```

-   `JwtService`: Used to verify the token.
-   `ConfigService`: Used to access the JWT secret.

### `ExecutionContext`

``` ts
async canActivate(context: ExecutionContext) {
```

`ExecutionContext` provides information about the current request and
the handler that is going to execute.

### Access the HTTP Request

``` ts
const req = context.switchToHttp().getRequest();
```

-   `switchToHttp()`: Switches the execution context to HTTP.
-   `getRequest()`: Returns the incoming HTTP request object.

### Read the Token

``` ts
const token = req.headers.token as string;
```

We read the token from the request headers.

For this practice, we are using a custom `token` header.

A more common production convention is:

``` http
Authorization: Bearer <token>
```

In that case, we would read it using:

``` ts
const authorization = req.headers.authorization;
const token = authorization?.startsWith('Bearer ')
  ? authorization.slice(7)
  : undefined;
```

### Check if the Token Exists

``` ts
if (!token) {
  throw new BadRequestException('Token must be provided');
}
```

If the client does not provide a token, we reject the request.

### Verify the Token

``` ts
const payload: PayloadType =
  await this.jwtService.verifyAsync(token, {
    secret: this.config.get<StringValue>('JWT_SECRET'),
  });
```

-   `verifyAsync()`: Verifies the token's signature and checks whether
    it is valid and not expired.
-   `token`: The token received from the client.
-   `secret`: The secret used to verify the signature.

If the token is invalid, expired, or signed with a different secret,
verification throws an error.

### Attach the Payload to the Request

``` ts
req['user'] = payload;
```

This is an important step.

After successfully verifying the token, we attach its payload to the
request object.

Now the controller and other request-handling logic can access the
authenticated user's information.

For example:

``` ts
req.user.id;
req.user.role;
```

This is useful because we do not need to verify the token again in every
controller.

### Allow the Request

``` ts
return true;
```

Returning `true` tells NestJS that the request is allowed to continue to
the route handler.

### Handle Errors

``` ts
catch (error: any) {
  throw new UnauthorizedException('Invalid or expired token');
}
```

If token verification fails, we return an Unauthorized response.

**Important implementation note:** The current `try/catch` also catches
the `BadRequestException` thrown when the token is missing. As a result,
the client receives the generic Unauthorized response instead of the
original Bad Request response. If we want to preserve the missing-token
message, check for the token before entering the `try` block, or handle
that exception separately.

Also, the `StringValue` type is a duration-string type and is not
generally the right type for a JWT secret. A secret is a normal string.
Use a string type for `JWT_SECRET`.

## 10.3 Using AuthGuard on a Route

We can protect a route using `@UseGuards()`:

``` ts
import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from './guards/auth.guard.js';

@Controller('users')
export class UsersController {
  @Get('profile')
  @UseGuards(AuthGuard)
  getProfile() {
    return 'Protected profile route';
  }
}
```

Now the request must pass through `AuthGuard` before reaching
`getProfile()`.

------------------------------------------------------------------------

# 11. Get Current User Decorator

After the guard verifies the token, it attaches the payload to the
request:

``` ts
req['user'] = payload;
```

We can access this information directly through the request object, but
we can make our code cleaner by creating a custom parameter decorator.

## 11.1 What is a Custom Parameter Decorator?

A custom parameter decorator allows us to extract specific data from the
request and inject it directly into a controller method parameter.

Instead of writing:

``` ts
@Get('profile')
@UseGuards(AuthGuard)
getProfile(@Req() req: Request) {
  return req['user'];
}
```

We can write:

``` ts
@Get('profile')
@UseGuards(AuthGuard)
getProfile(@GetCurrentUser() user: PayloadType) {
  return user;
}
```

## 11.2 GetCurrentUser Decorator Code

``` ts
import {
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';

import { PayloadType } from '../../types/payload.type.js';

export const GetCurrentUser = createParamDecorator(
  (data, context: ExecutionContext) => {
    const req = context.switchToHttp().getRequest();

    const payload: PayloadType = req['user'];

    return payload;
  },
);
```

## 11.3 Understanding the Decorator

### `createParamDecorator()`

``` ts
export const GetCurrentUser = createParamDecorator(
```

NestJS provides `createParamDecorator()` to create custom parameter
decorators.

The decorator will extract data from the current request and pass it to
the controller method.

### The Factory Function

``` ts
(data, context: ExecutionContext) => {
```

The callback receives two arguments:

-   `data`: Optional data passed to the decorator.
-   `context`: Provides access to the current execution context.

We are not using `data` in this example.

### Access the Request

``` ts
const req = context.switchToHttp().getRequest();
```

We access the current HTTP request.

### Get the Payload

``` ts
const payload: PayloadType = req['user'];
```

Remember that our `AuthGuard` already attached the verified JWT payload
to the request.

So we can retrieve it here.

### Return the Payload

``` ts
return payload;
```

The returned value becomes the value injected into the controller
parameter.

## 11.4 Use the Decorator in a Controller

``` ts
import {
  Controller,
  Get,
  UseGuards,
} from '@nestjs/common';

import { AuthGuard } from './guards/auth.guard.js';
import { GetCurrentUser } from './decorators/get-current-user.decorator.js';
import { PayloadType } from '../types/payload.type.js';

@Controller('users')
export class UsersController {
  @Get('profile')
  @UseGuards(AuthGuard)
  getProfile(
    @GetCurrentUser() user: PayloadType,
  ) {
    return user;
  }
}
```

### What happens when this endpoint is called?

1.  The client sends a request to `GET /users/profile` with a valid
    token.
2.  `AuthGuard` runs before the controller method.
3.  The guard verifies the token.
4.  The guard attaches the payload to `req.user`.
5.  `GetCurrentUser` reads the payload from the request.
6.  The controller receives the payload through the `user` parameter.

Example response:

``` json
{
  "id": 6,
  "role": "admin"
}
```

**Important:** Always apply the authentication guard to a route before
relying on `GetCurrentUser`. The decorator only reads the payload; it
does not authenticate the request by itself.

------------------------------------------------------------------------

# 12. Authorization Implementation

Authentication tells us **who the user is**. Authorization determines
**what that authenticated user is allowed to do**.

We will implement role-based authorization using the two roles already
included in our JWT payload:

-   `user`
-   `admin`

Our `AuthGuard` verifies the JWT and attaches its payload to `req.user`.
The `AuthorizationGuard` will use the user's role to decide whether the
request can access a specific route.

## 12.1 What is Role-Based Authorization?

Role-Based Access Control (RBAC) is an authorization approach in which
permissions are assigned based on roles.

  Role      Allowed access
  --------- -------------------------------------------------
  `user`    Normal application routes
  `admin`   Normal application routes and admin-only routes

Instead of checking roles manually inside every controller method, we
can define the required roles as metadata on a route.

## 12.2 Create a Custom `@Roles()` Decorator

First, we need a way to tell NestJS which roles are allowed to access a
specific route.

We can create a custom decorator using `SetMetadata()`:

``` ts
import { SetMetadata } from '@nestjs/common';

export const Roles = (...roles: ('user' | 'admin')[]) =>
  SetMetadata('roles', roles);
```

### Understanding the decorator

-   **`SetMetadata()`** stores metadata on the route handler or
    controller class.
-   **`'roles'`** is the metadata key that we will use to retrieve the
    required roles later.
-   **`...roles`** allows us to pass one or more roles to the decorator.

For example, `@Roles('admin')` stores `['admin']` as the required roles.
`@Roles('user', 'admin')` allows both roles.

## 12.3 What is Reflector?

`Reflector` is a NestJS utility that helps us read metadata that was
previously defined using decorators such as `SetMetadata()`.

``` ts
import { Reflector } from '@nestjs/core';
```

The important method is:

``` ts
this.reflector.getAllAndOverride('roles', [
  context.getHandler(),
  context.getClass(),
]);
```

-   **`getAllAndOverride()`** looks for metadata on multiple targets.
-   **`context.getHandler()`** represents the current route handler
    method.
-   **`context.getClass()`** represents the controller class.
-   The handler is checked first. If both the handler and controller
    define the same metadata key, the handler-level value takes
    precedence.

This allows us to define roles for an entire controller and override
them for a specific route.

## 12.4 AuthorizationGuard Code

Create the guard:

``` ts
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

import { PayloadType } from '../../types/payload.type.js';
import { Reflector } from '@nestjs/core';

@Injectable()
export class AuthorizationGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
  ) {}

  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();

    const payload: PayloadType = req['user'];

    const roles = this.reflector.getAllAndOverride<
      ('user' | 'admin')[]
    >('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!roles || roles.length === 0) return false;

    if (!roles.includes(payload.role)) {
      throw new ForbiddenException(
        'You do not have permission to access this resource',
      );
    }

    return true;
  }
}
```

### Understanding the Guard

#### `@Injectable()`

Marks the class as a NestJS provider so NestJS can create it and inject
its dependencies.

We need this because the guard receives `Reflector` through its
constructor.

#### `implements CanActivate`

Like our `AuthGuard`, the authorization guard implements `CanActivate`
and provides the `canActivate()` method. NestJS calls this method before
executing the route handler.

#### Inject `Reflector`

``` ts
constructor(
  private readonly reflector: Reflector,
) {}
```

We inject `Reflector` so we can read the roles metadata created by our
`@Roles()` decorator.

#### Get the Request

``` ts
const req = context.switchToHttp().getRequest();
```

We access the current HTTP request.

#### Get the Authenticated User

``` ts
const payload: PayloadType = req['user'];
```

Remember that `AuthGuard` verified the JWT and attached its payload to
the request. Therefore, this guard can read the authenticated user's
role without verifying the token again.

**Important:** `AuthorizationGuard` depends on `AuthGuard` having
already run. If `req.user` has not been populated, this guard does not
have an authenticated user's role to check.

#### Read the Required Roles

``` ts
const roles = this.reflector.getAllAndOverride<
  ('user' | 'admin')[]
>('roles', [
  context.getHandler(),
  context.getClass(),
]);
```

We retrieve the roles required by the current route or controller. For
example, if the route has `@Roles('admin')`, `roles` will contain
`['admin']`.

#### Check Whether Roles Were Defined

``` ts
if (!roles || roles.length === 0) return false;
```

If no roles metadata was found, this implementation denies access by
returning `false`. NestJS rejects the request because the guard did not
allow it to continue.

This is a **fail-closed** approach: a route protected by this guard must
explicitly declare the roles that are allowed.

#### Check the User's Role

``` ts
if (!roles.includes(payload.role)) {
  throw new ForbiddenException(
    'You do not have permission to access this resource',
  );
}
```

`includes()` checks whether the current user's role exists in the list
of allowed roles.

If the user's role is not allowed, we throw `ForbiddenException`.

-   HTTP status code: `403 Forbidden`.
-   This means the user is authenticated, but does not have permission
    to access the resource.

#### Allow the Request

``` ts
return true;
```

If the user's role is included in the allowed roles, the guard returns
`true`, and NestJS allows the request to continue.

## 12.5 Use Both Guards on a Route

Authorization requires an authenticated user, so `AuthGuard` must run
before `AuthorizationGuard`.

For an admin-only endpoint:

``` ts
import {
  Controller,
  Get,
  UseGuards,
} from '@nestjs/common';

import { AuthGuard } from './guards/auth.guard.js';
import { AuthorizationGuard } from './guards/authorization.guard.js';
import { Roles } from './decorators/roles.decorator.js';

@Controller('admin')
export class AdminController {
  @Get('dashboard')
  @Roles('admin')
  @UseGuards(AuthGuard, AuthorizationGuard)
  getDashboard() {
    return 'Welcome to the admin dashboard';
  }
}
```

### What happens when this endpoint is called?

1.  The client sends a request with a JWT.
2.  `AuthGuard` verifies the token.
3.  If the token is valid, `AuthGuard` attaches the payload to
    `req.user`.
4.  `AuthorizationGuard` reads the required roles from the route
    metadata.
5.  It compares the authenticated user's role with the required roles.
6.  If the role is allowed, the controller method runs. Otherwise, the
    request is rejected with `403 Forbidden`.

### Example results

  Authenticated user         Required role   Result
  -------------------------- --------------- -------------------------
  `admin`                    `admin`         Allowed
  `user`                     `admin`         `403 Forbidden`
  Missing or invalid token   `admin`         Rejected by `AuthGuard`

### Remember the difference

-   **`401 Unauthorized`:** The user is not successfully authenticated.
-   **`403 Forbidden`:** The user is authenticated, but does not have
    the required permission.

**Important implementation notes:**

-   `AuthorizationGuard` needs `@Injectable()` so NestJS can inject
    `Reflector`.
-   The `Roles` decorator and the guard must use the exact same metadata
    key: `'roles'`.
-   Apply `AuthGuard` before `AuthorizationGuard`, because the second
    guard reads the payload attached by the first one.
-   `AuthorizationGuard` should be registered as a provider in its
    module if your application setup requires explicit provider
    registration. `Reflector` is provided by NestJS core.

------------------------------------------------------------------------

# Session Summary

By the end of this part, we should understand how to:

-   Organize a NestJS application using modules, controllers, and
    providers.
-   Understand the difference between authentication and authorization.
-   Explain the basic structure and purpose of JWT.
-   Load environment variables using `ConfigModule`.
-   Access configuration values using `ConfigService`.
-   Configure `JwtModule` and use `JwtService`.
-   Validate incoming data using DTOs and `class-validator`.
-   Store temporary users in an in-memory array.
-   Hash passwords using Bcrypt.
-   Compare passwords during login.
-   Generate JWT tokens.
-   Protect routes using a custom authentication guard.
-   Attach the authenticated user's payload to the request.
-   Extract the current user using a custom parameter decorator.
-   Implement role-based authorization using a custom `@Roles()`
    decorator, `Reflector`, and an `AuthorizationGuard`.
-   Protect admin-only routes by combining authentication and
    authorization guards.
