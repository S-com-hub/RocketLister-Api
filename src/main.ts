import { UnauthorizedException, ValidationPipe } from '@nestjs/common';
import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { AppModule } from './app.module';
import configuration from './core/config/configuration';
import { customExceptionFactory, ValidationFilter } from './core/validation';
import { FormatResponseInterceptor } from './core/interceptors/format-response.interceptor';
import { FormatExceptionFilter } from './core/filter/format-exception.filter';
import * as Sentry from "@sentry/nestjs"
import { nodeProfilingIntegration } from "@sentry/profiling-node";
import { GlobalExceptionFilter } from './core/filter/global.filter';

async function bootstrap() {
  console.log('in bootstrap');
  console.log('NODE_ENV = ' + process.env.NODE_ENV);
  console.log('DATABASE_TYPE = ' + process.env.DATABASE_TYPE);
  console.log('DATABASE_USER = ' + process.env.DATABASE_USER);
  console.log('DATABASE_HOST = ' + process.env.DATABASE_HOST);
  console.log('DATABASE_CONNECTION_LIMIT = ' + process.env.DATABASE_CONNECTION_LIMIT);

  Sentry.init({
    dsn: process.env.SENTRY_DNS,
    integrations: [
      nodeProfilingIntegration(),
    ],
    // Tracing
    environment: process.env.NODE_ENV || 'development',
    tracesSampleRate: 0.8, //  Capture 100% of the transactions
    beforeSend(event, hint) {
      const exception = hint.originalException as any;
      const message = exception?.message ?? '';

      if (message === 'Cannot GET /' || message === 'Unauthorized') {
        return null;
      }

      return event;
    }
  });
const app = await NestFactory.create(AppModule);
const httpAdapter = app.get(HttpAdapterHost);
app.useGlobalFilters(new GlobalExceptionFilter(httpAdapter));
  // Set global api end point
  app.setGlobalPrefix(`${configuration().app.version}`);
  // security
  app.use(helmet());
  app.use(
    helmet.contentSecurityPolicy({
      directives: {
        defaultSrc: ["'self'"],
      },
    }),
  );
  app.use(
    helmet.permittedCrossDomainPolicies({
      permittedPolicies: 'none',
    }),
  );

  app.use(
    rateLimit({
      windowMs: 2 * 60 * 1000, // 2 minutes
      max: 500, // limit each IP to 500 requests per windowMs
    }),
  );

  // Global Filters
  console.log('before enable CORS');
  console.log('app.corsWhiteList = ' + configuration().app.corsWhiteList);
  console.log('all app settings');
  console.log(configuration().app);
  const whitelist = configuration().app.corsWhiteList.split(', ');
  app.enableCors(
  //   {
  //   origin: (origin, callback) => {
  //     if (!origin || whitelist.indexOf(origin) !== -1) {
  //       callback(null, true);
  //     } else {
  //       callback(new UnauthorizedException('Blocked by CORS policy'));
  //     }
  //   },
  //   credentials: true,
  // }
  );

  app.use(cookieParser());
  //app.useGlobalFilters(new FormatExceptionFilter());
  app.useGlobalFilters(new ValidationFilter());
  app.useGlobalPipes(
    new ValidationPipe({ exceptionFactory: customExceptionFactory, transform: true }),
  );
 app.useGlobalInterceptors(new FormatResponseInterceptor);

  // Swagger documentation config
  const options = new DocumentBuilder()
    .setTitle('ROCKETLISTER API')
    .setDescription('API Documentation')
    .setVersion('1.0.0')
    .addCookieAuth('Authentication')
    .build();
  const doc = SwaggerModule.createDocument(app, options);

  // Swagger API Documentation
  SwaggerModule.setup(`${configuration().app.version}/docs`, app, doc, {
    explorer: true,
    swaggerOptions: {
      docExpansion: 'none',
      filter: true,
      showRequestDuration: true,
    },
  });
  console.log('before listen, port = ' + configuration().app.port);
  await app.listen(configuration().app.port);
}
bootstrap();
