import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

@Injectable()
export class UserExceptions {
  noData(): never {
    throw new NotFoundException(`There are no users in the database!`);
  }

  doubleUsername(username: string): never {
    throw new ConflictException(
      `The username: '${username}' already exists in the database.`,
    );
  }

  doubleEmail(email: string): never {
    throw new ConflictException(
      `The email: '${email}' already exists in the database.`,
    );
  }

  notFoundUser(id: string): never {
    throw new NotFoundException(`There isn't any user with this id: '${id}'`);
  }

  noUuid(invalidUuid: string) {
    throw new BadRequestException(
      `'${invalidUuid}' isn't a valid id in the database.`,
    );
  }

  noChangeUsername(username: string): never {
    throw new BadRequestException(
      `Your current username in the database is already ${username}`,
    );
  }

  noChangeEmail(email: string): never {
    throw new BadRequestException(
      `Your current email in the database is already ${email}`,
    );
  }

  noChangePassword(): never {
    throw new BadRequestException(
      `If you want to update your password, it needs to be different`,
    );
  }

  noChangeRoutePolicies(): never {
    throw new BadRequestException(
      `There weren't changes in the route policies.`,
    );
  }
}
