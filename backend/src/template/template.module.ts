import { Module } from '@nestjs/common';
import { TemplateService } from './template.service';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule],
  providers: [TemplateService],
  exports: [TemplateService],
})
export class TemplateModule {}
