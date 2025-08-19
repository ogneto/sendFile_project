import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  IsStrongPassword,
  MaxLength,
  MinLength,
} from 'class-validator';
import { RoutePoliciesEnum } from 'src/auth/enum/route-policies.enum';

export class CreateUserDto {
  @IsString()
  @MaxLength(20)
  @MinLength(8)
  username: string;

  @IsEmail()
  @MinLength(10)
  userEmail: string;

  @IsStrongPassword()
  @IsNotEmpty()
  @MinLength(10)
  userPassword: string;

  @IsEnum(RoutePoliciesEnum, { each: true })
  routePolicies: RoutePoliciesEnum[];
}
