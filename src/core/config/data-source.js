import { DataSource } from 'typeorm';
export default new DataSource({
    type: process.env.DATABASE_TYPE,
    host: process.env.DATABASE_HOST,
    port: process.env.DATABASE_PORT,
    username: process.env.DATABASE_USER,
    database: process.env.DATABASE_SCHEMA,
    password: process.env.DATABASE_PASSWORD,
    migrationsTableName: 'migration_history_typeorm',
    migrations: ['src/migrations/*{.ts,.js}'],
    entities: ['src/**/*.entity{.ts,.js}'],
});
