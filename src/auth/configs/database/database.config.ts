import { registerAs } from '@nestjs/config';

export default registerAs('databaseConfigurations', () => {
  return {
    database_type: process.env.DB_TYPE as 'postgres',
    database_host: process.env.DB_HOST,
    database_port: Number(process.env.DB_PORT ?? 5433),
    database_database: process.env.DB_DATABASE,
    database_username: process.env.DB_USERNAME,
    database_password: process.env.DB_PASSWORD,
    database_auto_load_entities: Boolean(process.env.DB_AUTO_LOAD_ENTITIES),
    database_synchronize: Boolean(process.env.DB_SYNCHRONIZE),
  };
});
