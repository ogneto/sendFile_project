import { forwardRef, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigType } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './user/user.module';
import databaseConfig from './auth/configs/database/database.config';
import { AuthModule } from './auth/auth.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import * as path from 'path';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule.forFeature(databaseConfig)],
      inject: [databaseConfig.KEY],
      useFactory: (
        databaseConfigurations: ConfigType<typeof databaseConfig>,
      ) => {
        return {
          host: databaseConfigurations.database_host,
          port: databaseConfigurations.database_port,
          type: databaseConfigurations.database_type,
          username: databaseConfigurations.database_username,
          password: databaseConfigurations.database_password,
          database: databaseConfigurations.database_database,
          autoLoadEntities: databaseConfigurations.database_auto_load_entities,
          synchronize: databaseConfigurations.database_synchronize,
        };
      },
    }),
    ServeStaticModule.forRoot({
      rootPath: path.resolve(process.cwd(), 'dev/pictures'),
      serveRoot: '/pictures',
    }),
    UserModule,
    forwardRef(() => AuthModule),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
