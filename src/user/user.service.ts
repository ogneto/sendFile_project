import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRepository } from './repository/user.repository';
import { UserExceptions } from 'src/commons/exceptions/user-exceptions';
import {
  createUserInterface,
  findAllUsersInterface,
  findOneUserInterface,
  removeUserInterface,
  updateUserInterface,
  uploadFileInterface,
} from 'src/commons/interfaces/user.interface';
import { HashingService } from 'src/auth/hashing/hashing.service';
import { AuthExceptions } from 'src/commons/exceptions/auth-exceptions';
import { User } from './entities/user.entity';
import { TokenPayloadDto } from 'src/auth/dto/token-payload.dto';
import * as path from 'path';
import * as fs from 'fs/promises';
import { randomUUID } from 'crypto';

@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly userExceptions: UserExceptions,
    private readonly hashingService: HashingService,
    private readonly authExceptions: AuthExceptions,
  ) {}

  public async create(
    createUserDto: CreateUserDto,
  ): Promise<createUserInterface> {
    try {
      const password = await this.hashingService.hash(
        createUserDto.userPassword,
      );

      const newUser = {
        username: createUserDto.username,
        userEmail: createUserDto.userEmail,
        userPassword: password,
        routePolicies: createUserDto.routePolicies,
      };

      await this.userRepository.save(newUser);
      return {
        message: `${newUser.username} was created.`,
        userEmail: newUser.userEmail,
      };
    } catch (error) {
      const errorDetail = error.detail;

      if (errorDetail.includes('userEmail')) {
        this.userExceptions.doubleEmail(createUserDto.userEmail);
      }

      if (errorDetail.includes('username')) {
        this.userExceptions.doubleUsername(createUserDto.username);
      }

      throw error;
    }
  }

  public async findAll(): Promise<findAllUsersInterface[]> {
    const allUsers = await this.userRepository.find({
      where: { active: true },
    });

    if (allUsers.length === 0) {
      this.userExceptions.noData();
    }

    return allUsers.map((user) => ({
      user_id: user.id,
      username: user.username,
      createdAt: user.createdAt,
    }));
  }

  public async findOne(id: string): Promise<findOneUserInterface> {
    try {
      const user = await this.userRepository.findOneBy({
        id,
        active: true,
      });

      if (!user) {
        this.userExceptions.notFoundUser(id);
      }

      return {
        username: user.username,
        user_id: user.id,
      };
    } catch (error) {
      if (error.code === '22P02') {
        this.userExceptions.noUuid(id);
      }
      throw error;
    }
  }

  public async update(
    id: string,
    updateUserDto: UpdateUserDto,
    tokenPayloadDto: TokenPayloadDto,
  ): Promise<updateUserInterface> {
    try {
      const user = await this.userRepository.findOneBy({
        id,
        active: true,
      });

      if (!user) {
        this.userExceptions.notFoundUser(id);
      }

      if (user.id != tokenPayloadDto.sub) {
        this.authExceptions.canNotEdit();
      }

      if (updateUserDto.username && user.username === updateUserDto.username) {
        this.userExceptions.noChangeUsername(user.username);
      }

      if (
        updateUserDto.userEmail &&
        user.userEmail === updateUserDto.userEmail
      ) {
        this.userExceptions.noChangeEmail(user.userEmail);
      }

      if (
        updateUserDto.routePolicies &&
        user.routePolicies === updateUserDto.routePolicies
      ) {
        this.userExceptions.noChangeRoutePolicies();
      }

      if (
        updateUserDto.userPassword &&
        (await this.hashingService.compare(
          updateUserDto.userPassword,
          user.userPassword,
        ))
      ) {
        this.userExceptions.noChangePassword();
      }
      if (updateUserDto.userEmail) {
        user.userEmail = updateUserDto.userEmail;
      }

      if (updateUserDto.username) {
        user.username = updateUserDto.username;
      }

      if (updateUserDto.userPassword) {
        user.userPassword = await this.hashingService.hash(
          updateUserDto.userPassword,
        );
      }

      if (updateUserDto.routePolicies) {
        user.routePolicies = updateUserDto.routePolicies;
      }

      await this.userRepository.save(user);

      return {
        message: `${user.username} was updated.`,
        user_id: user.id,
        updatedAt: user.updatedAt,
      };
    } catch (error) {
      if (error.code === `22P02`) {
        this.userExceptions.noUuid(id);
      }

      const errorDetail = error.detail;

      if (errorDetail && errorDetail.includes('userEmail')) {
        this.userExceptions.doubleEmail(updateUserDto.userEmail!);
      }

      if (errorDetail && errorDetail.includes('username')) {
        this.userExceptions.doubleUsername(updateUserDto.username!);
      }

      throw error;
    }
  }

  public async remove(
    id: string,
    tokenPayloadDto: TokenPayloadDto,
  ): Promise<removeUserInterface> {
    try {
      const user = await this.userRepository.findOneBy({
        id,
        active: true,
      });

      if (!user) {
        this.userExceptions.notFoundUser(id);
      }

      if (user.id != tokenPayloadDto.sub) {
        this.authExceptions.canNotDelete();
      }

      user.active = false;
      await this.userRepository.save(user);
      await this.userRepository.softRemove(user);

      return {
        message: `${user.username} was deleted.`,
        deletedAt: user.deletedAt,
      };
    } catch (error) {
      if (error.code === `22P02`) {
        this.userExceptions.noUuid(id);
      }
      throw error;
    }
  }

  public async findOneByEmail(email: string): Promise<User> {
    const user = await this.userRepository.findOneBy({
      userEmail: email,
      active: true,
    });

    if (!user) {
      this.authExceptions.invalidLogin();
    }

    return user;
  }

  public async findOneById(id: string): Promise<User> {
    const user = await this.userRepository.findOneBy({ id, active: true });

    if (!user) {
      this.userExceptions.notFoundUser(id);
    }

    return user;
  }

  public async uploadFile(
    file: Express.Multer.File,
    tokenPayloadDto: TokenPayloadDto,
  ): Promise<uploadFileInterface> {
    const user = await this.findOneById(tokenPayloadDto.sub);

    const fileExtention = path
      .extname(file.originalname)
      .toLowerCase()
      .substring(1);

    const fileName = `${user.username}.${randomUUID()}.${fileExtention}`;

    const fileFullPath = path.resolve(process.cwd(), 'dev/pictures', fileName);

    await fs.writeFile(fileFullPath, file.buffer);

    user.filesUploaded = user.filesUploaded
      ? [...user.filesUploaded, fileName]
      : [fileName];
    await this.userRepository.save(user);

    return {
      message: 'Your file was uploaded.',
      fileName: file.originalname,
      fileSize: file.size,
    };
  }
}
