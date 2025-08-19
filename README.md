## Description

This project is a RESTful API built with [NestJS](https://nestjs.com/), focused on user management and authentication for a company system. It provides endpoints for creating, updating, listing, and deleting users, as well as secure authentication using JWT tokens and password hashing with bcrypt.

### Main Features

- User registration, update, and deletion
- Secure login with JWT authentication
- Password encryption using bcrypt
- Route guards and policies for protected endpoints
- Modular structure with DTOs, entities, repositories, and services
- Exception handling for authentication and user operations

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Project Structure

```
src/
  app.controller.ts
  app.module.ts
  app.service.ts
  main.ts
  auth/
    configs/
    decorators/
    dto/
    enum/
    guards/
    hashing/
    param/
  commons/
    exceptions/
    interfaces/
    base.repository.ts
  user/
    dto/
    entities/
    repository/
    user.controller.ts
    user.module.ts
    user.service.ts
```

## Deployment
