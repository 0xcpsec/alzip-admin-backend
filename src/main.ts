import { ValidationPipe } from '@nestjs/common';
import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './utils/http-exception.filter';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    // logger: new MyLogger()
  });
  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: false,
  }));
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    // Access-Control-Allow-Methods & Access-Control-Allow-Headers should be commented for the preflight 204 request.
    res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,PATCH,DELETE');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Accept');
    next();
  });
  app.enableCors({
    allowedHeaders: "*",
    origin: "*"
  });
  const { httpAdapter } = app.get(HttpAdapterHost);
  app.useGlobalFilters(new AllExceptionsFilter(httpAdapter));

  const port = parseInt(process.env.PORT ?? '5002', 10);
  await app.listen(port);
}
bootstrap();
