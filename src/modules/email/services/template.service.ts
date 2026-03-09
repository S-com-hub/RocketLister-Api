import { Injectable } from '@nestjs/common';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import Handlebars from 'handlebars';

type TemplateCacheEntry = Handlebars.TemplateDelegate;

@Injectable()
export class TemplateService {
  private readonly templatesDir = path.join(process.cwd(), 'dist', 'modules', 'email', 'templates');
  // If you run in ts-node/dev and want src paths, see note below.

  private cache = new Map<string, TemplateCacheEntry>();
  private partialsLoaded = false;

  constructor() {
    // Example helper(s)
    Handlebars.registerHelper('upper', (v: string) => String(v ?? '').toUpperCase());
    Handlebars.registerHelper('year', () => new Date().getFullYear());
  }

  private async loadPartialsOnce() {
    if (this.partialsLoaded) return;

    const partialsDir = path.join(this.templatesDir, 'partials');
    try {
      const files = await fs.readdir(partialsDir);
      await Promise.all(
        files
          .filter((f) => f.endsWith('.hbs'))
          .map(async (f) => {
            const name = path.basename(f, '.hbs');
            const fullPath = path.join(partialsDir, f);
            const content = await fs.readFile(fullPath, 'utf8');
            Handlebars.registerPartial(name, content);
          }),
      );
    } catch (err: any) {
      if (err?.code !== 'ENOENT') {
        throw err;
      }
      // No partials folder is fine
    }

    this.partialsLoaded = true;
  }

  async render(templateName: string, data: Record<string, any>) {
    await this.loadPartialsOnce();

    const safeName = templateName.replace(/[^a-zA-Z0-9-_]/g, '');
    if (!safeName) throw new Error(`Invalid template name: "${safeName}"` );

    const cached = this.cache.get(safeName);
    if (cached) return cached(data);

    const filePath = path.join(this.templatesDir, 'pages', `${safeName}.hbs`);
    const source = await fs.readFile(filePath, 'utf8');


    try {
      const compiled = Handlebars.compile(source, { strict: true });
      this.cache.set(safeName, compiled);

      return compiled(data);
    } catch (e) {
      console.error('Template render error:', e);
      throw e;
    }
  }
}
