import { Injectable } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as Handlebars from 'handlebars';
import { ConfigService } from '@nestjs/config';
import { AllConfigType } from 'src/config/config.type';

@Injectable()
export class TemplateService {
  constructor(private readonly configService: ConfigService<AllConfigType>) {
    this.registerPartials();
  }

  private async registerPartials() {
    const theme = this.configService.get('app.theme', { infer: true }) || 'default';
    const partialsDir = path.join(
      this.configService.getOrThrow('app.workingDirectory', { infer: true }),
      'src',
      'mail',
      'themes',
      theme,
      'partials',
    );

    try {
      const files = await fs.readdir(partialsDir);
      for (const file of files) {
        if (path.extname(file) === '.hbs') {
          const partialName = path.basename(file, '.hbs');
          const partialPath = path.join(partialsDir, file);
          const template = await fs.readFile(partialPath, 'utf-8');
          Handlebars.registerPartial(partialName, template);
        }
      }
    } catch (error) {
      // It's okay if partials directory doesn't exist
    }
  }

  async render(templateName: string, context: Record<string, unknown>): Promise<string> {
    const theme = this.configService.get('app.theme', { infer: true }) || 'default';
    const layoutPath = path.join(
      this.configService.getOrThrow('app.workingDirectory', { infer: true }),
      'src',
      'mail',
      'themes',
      theme,
      'layouts',
      'default.hbs',
    );
    const templatePath = path.join(
      this.configService.getOrThrow('app.workingDirectory', { infer: true }),
      'src',
      'mail',
      'themes',
      theme,
      'templates',
      `${templateName}.hbs`,
    );

    const layoutTemplate = await fs.readFile(layoutPath, 'utf-8');
    const pageTemplate = await fs.readFile(templatePath, 'utf-8');

    const page = Handlebars.compile(pageTemplate)(context);
    const layout = Handlebars.compile(layoutTemplate)({
      ...context,
      body: page,
    });

    return layout;
  }
}
