import * as dotenv from 'dotenv';
dotenv.config({
  path: `../../../.env.${process.env.APP_ENV}`,
});


export default () => ({
  database: {
    type: process.env.DATABASE_TYPE || 'postgres',
    host: process.env.DATABASE_HOST,
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    schema: process.env.DATABASE_SCHEMA,
    port: parseInt(process.env.DATABASE_PORT, 10) || 3306,
    charset: 'utf8mb4',
    connectionLimit: process.env.DATABASE_CONNECTION_LIMIT || 10,
  },
  app: {
    version: process.env.APP_VERSION || 'v1',
    port: parseInt(process.env.APP_PORT, 10) || 3000,
    jwtSecret: process.env.JWT_SECRET,
    jwtSecretExp: process.env.JWT_SECRET_EXP,
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
    jwtRefreshSecretExp: process.env.JWT_REFRESH_SECRET_EXP,
    isProd: process.env.NODE_ENV === 'prod' || false,
    webPortalUrl: process.env.WEB_PORTAL_URL || 'http://localhost:4200/#',
    environment: process.env.NODE_ENV || 'dev',
    localUpload: process.env.LOCAL_UPLOAD || '/tmp',
    maxUploadSize: process.env.MAX_UPLOAD_SIZE || 41943040,
    corsWhiteList: process.env.CORS_WHITELIST,
    systemId: process.env.SYSTEM_ID || 47913
  },
  mail: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT, 10) || 1025,
    secure: process.env.SMTP_SECURE === 'true',
    ignoreTLS: process.env.SMTP_SECURE !== 'false',
    defaultFrom:
      process.env.MAIL_DEFAULT_FROM || '"No Reply" <no-reply@aguard.io>',
    auth: {
      user: process.env.SMTP_AUTH_USER || 'username',
      pass: process.env.SMTP_AUTH_PASS || 'password',
    },
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT) || 6379,
    password: process.env.REDIS_PASSWORD,
    ttl: process.env.REDIS_CACHE_TTL,
  },
  aws: {
    s3: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
      avatarBucketName: process.env.AWS_S3_AVATAR_BUCKET_NAME || '',
      fileBucketName: process.env.AWS_S3_FILE_BUCKET_NAME || '',
      imageBucketName: process.env.AWS_S3_IMAGE_BUCKET_NAME || '',
      endPoint: process.env.AWS_S3_END_POINT || '',
      region: process.env.AWS_S3_REGION || '',
    }
  },
  password_reset: {
      email_url: process.env.PASSWORD_RESET_URL || '',
    
  },
  payment:{
    apiLoginKey:process.env.AUTHORIZE_API_LOGIN_KEY,
    transactionKey:process.env.AUTHORIZE_TRANSACTION_KEY
  },
  emails: {
    removalsInbox: process.env.EMAIL_REMOVALS_INBOX,
    quotesInbox: process.env.EMAIL_QUOTES_INBOX,
  },
  google_api_key :{
    api_key: process.env.GOOGLEMAPS_APIKEY
   },
  rl_dashboard_url: process.env.RL_SUB_DOMAIN_URL,
});
