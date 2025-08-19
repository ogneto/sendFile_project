import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  UploadedFile,
  UseInterceptors,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { AuthTokenGuard } from 'src/auth/guards/auth-token.guard';
import { TokenPayloadParam } from 'src/auth/param/token-payload.param';
import { TokenPayloadDto } from 'src/auth/dto/token-payload.dto';
import { RoutePolicieGuard } from 'src/auth/guards/route-policies.guard';
import { RoutePoliciesEnum } from 'src/auth/enum/route-policies.enum';
import { SetRoutePolicies } from 'src/auth/decorators/route-policies.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { Express } from 'express';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @UseGuards(AuthTokenGuard, RoutePolicieGuard)
  @Get()
  @SetRoutePolicies(RoutePoliciesEnum.findAllUsers)
  findAll() {
    return this.userService.findAll();
  }

  @UseGuards(AuthTokenGuard)
  @SetRoutePolicies(RoutePoliciesEnum.findOneUser)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @UseGuards(AuthTokenGuard)
  @SetRoutePolicies(RoutePoliciesEnum.updateUser)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @TokenPayloadParam() tokenPayloadDto: TokenPayloadDto,
  ) {
    return this.userService.update(id, updateUserDto, tokenPayloadDto);
  }

  @UseGuards(AuthTokenGuard)
  @SetRoutePolicies(RoutePoliciesEnum.deleteUser)
  @Delete(':id')
  remove(
    @Param('id') id: string,
    @TokenPayloadParam() tokenPayloadDto: TokenPayloadDto,
  ) {
    return this.userService.remove(id, tokenPayloadDto);
  }

  @UseGuards(AuthTokenGuard)
  @SetRoutePolicies(RoutePoliciesEnum.uploadFile)
  @UseInterceptors(FileInterceptor('file'))
  @Post('file')
  async uploadFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * (1024 * 1024) }),
          new FileTypeValidator({ fileType: /(jpg|jpeg|png)$/ }),
        ],
      }),
    )
    file: Express.Multer.File,
    @TokenPayloadParam() tokenPayloadDto: TokenPayloadDto,
  ) {
    return this.userService.uploadFile(file, tokenPayloadDto);
  }
}
