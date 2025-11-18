import * as fs from 'fs';
import * as path from 'path';
import logger from '../utils/logger';
import config from '../config/config';

export interface Template {
  name: string;
  content: string;
  description?: string;
  variables?: string[];
  category?: string;
}

export interface TemplateCollection {
  [key: string]: Template;
}

class TemplateManager {
  private templates: TemplateCollection = {};
  private templatesDir: string;

  constructor() {
    const botConfig = config.get();
    this.templatesDir = path.resolve(botConfig.templatesDir);
    this.loadTemplates();
  }

  private loadTemplates(): void {
    try {
      // Create templates directory if it doesn't exist
      if (!fs.existsSync(this.templatesDir)) {
        fs.mkdirSync(this.templatesDir, { recursive: true });
        logger.info(`Created templates directory: ${this.templatesDir}`);
        this.createDefaultTemplates();
        return;
      }

      const files = fs.readdirSync(this.templatesDir);
      const jsonFiles = files.filter(file => file.endsWith('.json'));

      if (jsonFiles.length === 0) {
        logger.warn('No template files found. Creating default templates...');
        this.createDefaultTemplates();
        return;
      }

      jsonFiles.forEach(file => {
        try {
          const filePath = path.join(this.templatesDir, file);
          const content = fs.readFileSync(filePath, 'utf-8');
          const template: Template = JSON.parse(content);

          if (!template.name || !template.content) {
            logger.warn(`Invalid template in ${file}: missing name or content`);
            return;
          }

          this.templates[template.name.toLowerCase()] = template;
          logger.info(`Loaded template: ${template.name}`);
        } catch (error) {
          logger.error(`Error loading template file ${file}:`, error);
        }
      });

      logger.info(`Loaded ${Object.keys(this.templates).length} template(s)`);
    } catch (error) {
      logger.error('Error loading templates:', error);
    }
  }

  private createDefaultTemplates(): void {
    const defaultTemplates: Template[] = [
      {
        name: 'welcome',
        content: 'Welcome to {{botName}}! 👋\n\nI\'m here to help you. Type !help to see available commands.',
        description: 'Welcome message for new users',
        variables: ['botName'],
        category: 'greetings',
      },
      {
        name: 'help',
        content: '📋 *Available Commands:*\n\n!help - Show this help message\n!templates - List all available templates\n!template <name> - Use a specific template\n\nFor admin commands, please contact the administrator.',
        description: 'Help message showing available commands',
        category: 'info',
      },
      {
        name: 'goodbye',
        content: 'Goodbye {{name}}! 👋\n\nThank you for using our service. Have a great day!',
        description: 'Goodbye message',
        variables: ['name'],
        category: 'greetings',
      },
      {
        name: 'error',
        content: '❌ An error occurred: {{error}}\n\nPlease try again or contact support.',
        description: 'Generic error message',
        variables: ['error'],
        category: 'system',
      },
    ];

    defaultTemplates.forEach(template => {
      const filePath = path.join(this.templatesDir, `${template.name}.json`);
      fs.writeFileSync(filePath, JSON.stringify(template, null, 2), 'utf-8');
      this.templates[template.name.toLowerCase()] = template;
      logger.info(`Created default template: ${template.name}`);
    });
  }

  public getTemplate(name: string): Template | undefined {
    return this.templates[name.toLowerCase()];
  }

  public getAllTemplates(): Template[] {
    return Object.values(this.templates);
  }

  public getTemplatesByCategory(category: string): Template[] {
    return Object.values(this.templates).filter(
      template => template.category?.toLowerCase() === category.toLowerCase()
    );
  }

  public renderTemplate(name: string, variables?: Record<string, string>): string | null {
    const template = this.getTemplate(name);
    if (!template) {
      logger.warn(`Template not found: ${name}`);
      return null;
    }

    let rendered = template.content;

    if (variables) {
      Object.keys(variables).forEach(key => {
        const regex = new RegExp(`{{${key}}}`, 'g');
        rendered = rendered.replace(regex, variables[key]);
      });
    }

    // Replace any remaining variables with empty string
    rendered = rendered.replace(/{{.*?}}/g, '');

    return rendered;
  }

  public addTemplate(template: Template): boolean {
    try {
      if (!template.name || !template.content) {
        logger.error('Cannot add template: missing name or content');
        return false;
      }

      const filePath = path.join(this.templatesDir, `${template.name}.json`);
      fs.writeFileSync(filePath, JSON.stringify(template, null, 2), 'utf-8');
      this.templates[template.name.toLowerCase()] = template;
      logger.info(`Added template: ${template.name}`);
      return true;
    } catch (error) {
      logger.error(`Error adding template:`, error);
      return false;
    }
  }

  public deleteTemplate(name: string): boolean {
    try {
      const template = this.getTemplate(name);
      if (!template) {
        logger.warn(`Template not found: ${name}`);
        return false;
      }

      const filePath = path.join(this.templatesDir, `${name}.json`);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      delete this.templates[name.toLowerCase()];
      logger.info(`Deleted template: ${name}`);
      return true;
    } catch (error) {
      logger.error(`Error deleting template:`, error);
      return false;
    }
  }

  public reloadTemplates(): void {
    this.templates = {};
    this.loadTemplates();
  }
}

export default new TemplateManager();
