import { Client, Message } from 'whatsapp-web.js';
import logger from '../utils/logger';
import config from '../config/config';
import templateManager from '../services/templateManager';
import { parseCommand, getSenderNumber, isGroupMessage, splitMessage } from '../utils/helpers';

export class MessageHandler {
  private client: Client;
  private botConfig = config.get();

  constructor(client: Client) {
    this.client = client;
  }

  public async handleMessage(message: Message): Promise<void> {
    // Ignore messages from status broadcast
    if (message.from === 'status@broadcast') {
      return;
    }

    // Ignore messages sent by the bot itself
    if (message.fromMe) {
      return;
    }

    const senderNumber = getSenderNumber(message);
    const isAdmin = config.isAdmin(senderNumber);

    logger.info(`Message from ${senderNumber}: ${message.body.substring(0, 50)}...`);

    // Check if message is a command
    const parsedCommand = parseCommand(message.body, this.botConfig.botPrefix);

    if (parsedCommand) {
      await this.handleCommand(message, parsedCommand.command, parsedCommand.args, isAdmin);
    }
  }

  private async handleCommand(
    message: Message,
    command: string,
    args: string[],
    isAdmin: boolean
  ): Promise<void> {
    try {
      // Show typing indicator if enabled
      if (this.botConfig.enableTypingIndicator) {
        const chat = await message.getChat();
        await chat.sendStateTyping();
      }

      logger.info(`Processing command: ${command} with args: ${args.join(', ')}`);

      switch (command) {
        case 'help':
          await this.handleHelp(message);
          break;

        case 'templates':
        case 'listtemplate':
        case 'listtemplates':
          await this.handleListTemplates(message);
          break;

        case 'template':
        case 't':
          await this.handleTemplate(message, args);
          break;

        case 'ping':
          await this.handlePing(message);
          break;

        case 'info':
          await this.handleInfo(message);
          break;

        // Admin commands
        case 'reload':
          if (isAdmin) {
            await this.handleReloadTemplates(message);
          } else {
            await message.reply('❌ You do not have permission to use this command.');
          }
          break;

        case 'broadcast':
          if (isAdmin) {
            await this.handleBroadcast(message, args);
          } else {
            await message.reply('❌ You do not have permission to use this command.');
          }
          break;

        default:
          await message.reply(
            `❓ Unknown command: *${command}*\n\nType *${this.botConfig.botPrefix}help* for available commands.`
          );
      }

      // Clear typing indicator
      if (this.botConfig.enableTypingIndicator) {
        const chat = await message.getChat();
        await chat.clearState();
      }
    } catch (error) {
      logger.error(`Error executing command ${command}:`, error);
      await message.reply('❌ An error occurred while processing your command. Please try again.');
    }
  }

  private async handleHelp(message: Message): Promise<void> {
    const helpTemplate = templateManager.renderTemplate('help');
    if (helpTemplate) {
      await message.reply(helpTemplate);
    } else {
      const helpText = `📋 *${this.botConfig.botName} - Help*\n\n` +
        `*Available Commands:*\n` +
        `${this.botConfig.botPrefix}help - Show this help message\n` +
        `${this.botConfig.botPrefix}templates - List all available templates\n` +
        `${this.botConfig.botPrefix}template <name> [vars] - Use a template\n` +
        `${this.botConfig.botPrefix}ping - Check bot status\n` +
        `${this.botConfig.botPrefix}info - Show bot information\n\n` +
        `*Examples:*\n` +
        `${this.botConfig.botPrefix}template welcome\n` +
        `${this.botConfig.botPrefix}template goodbye name=John`;

      await message.reply(helpText);
    }
  }

  private async handleListTemplates(message: Message): Promise<void> {
    const templates = templateManager.getAllTemplates();

    if (templates.length === 0) {
      await message.reply('📝 No templates available.');
      return;
    }

    let response = `📝 *Available Templates (${templates.length}):*\n\n`;

    // Group templates by category
    const categorized: { [key: string]: typeof templates } = {};
    templates.forEach(template => {
      const category = template.category || 'Other';
      if (!categorized[category]) {
        categorized[category] = [];
      }
      categorized[category].push(template);
    });

    Object.keys(categorized).sort().forEach(category => {
      response += `*${category}:*\n`;
      categorized[category].forEach(template => {
        response += `• *${template.name}*`;
        if (template.description) {
          response += ` - ${template.description}`;
        }
        if (template.variables && template.variables.length > 0) {
          response += ` (vars: ${template.variables.join(', ')})`;
        }
        response += '\n';
      });
      response += '\n';
    });

    response += `\nUse *${this.botConfig.botPrefix}template <name>* to use a template.`;

    await message.reply(response);
  }

  private async handleTemplate(message: Message, args: string[]): Promise<void> {
    if (args.length === 0) {
      await message.reply(
        `⚠️ Please specify a template name.\n\nUsage: *${this.botConfig.botPrefix}template <name> [variables]*\n\nExample: *${this.botConfig.botPrefix}template welcome botName=MyBot*`
      );
      return;
    }

    const templateName = args[0];
    const variables: Record<string, string> = {};

    // Parse variables from args (format: key=value)
    for (let i = 1; i < args.length; i++) {
      const parts = args[i].split('=');
      if (parts.length === 2) {
        variables[parts[0].trim()] = parts[1].trim();
      }
    }

    // Add default variables
    variables['botName'] = variables['botName'] || this.botConfig.botName;
    variables['name'] = variables['name'] || (await message.getContact()).pushname || 'User';

    const rendered = templateManager.renderTemplate(templateName, variables);

    if (rendered) {
      await message.reply(rendered);
    } else {
      await message.reply(
        `❌ Template *${templateName}* not found.\n\nUse *${this.botConfig.botPrefix}templates* to see available templates.`
      );
    }
  }

  private async handlePing(message: Message): Promise<void> {
    const startTime = Date.now();
    const reply = await message.reply('🏓 Pong!');
    const endTime = Date.now();
    const latency = endTime - startTime;

    await reply.edit(`🏓 Pong!\n\n⏱️ Response time: ${latency}ms`);
  }

  private async handleInfo(message: Message): Promise<void> {
    const chat = await message.getChat();
    const contact = await message.getContact();

    let info = `ℹ️ *Bot Information:*\n\n`;
    info += `*Bot Name:* ${this.botConfig.botName}\n`;
    info += `*Prefix:* ${this.botConfig.botPrefix}\n`;
    info += `*Chat Type:* ${isGroupMessage(message) ? 'Group' : 'Private'}\n`;
    if (isGroupMessage(message)) {
      info += `*Group Name:* ${chat.name}\n`;
    }
    info += `*Your Name:* ${contact.pushname || 'Unknown'}\n`;
    info += `*Templates Loaded:* ${templateManager.getAllTemplates().length}\n`;

    await message.reply(info);
  }

  private async handleReloadTemplates(message: Message): Promise<void> {
    try {
      templateManager.reloadTemplates();
      const count = templateManager.getAllTemplates().length;
      await message.reply(`✅ Templates reloaded successfully!\n\n📝 Loaded ${count} template(s).`);
      logger.info('Templates reloaded by admin');
    } catch (error) {
      logger.error('Error reloading templates:', error);
      await message.reply('❌ Failed to reload templates. Check logs for details.');
    }
  }

  private async handleBroadcast(message: Message, args: string[]): Promise<void> {
    if (args.length === 0) {
      await message.reply(
        `⚠️ Please provide a message to broadcast.\n\nUsage: *${this.botConfig.botPrefix}broadcast <message>*`
      );
      return;
    }

    const broadcastMessage = args.join(' ');

    try {
      const chats = await this.client.getChats();
      let successCount = 0;
      let failCount = 0;

      await message.reply(`📢 Starting broadcast to ${chats.length} chat(s)...`);

      for (const chat of chats) {
        try {
          // Skip broadcast list and status
          if (chat.id._serialized === 'status@broadcast') continue;

          await chat.sendMessage(broadcastMessage);
          successCount++;

          // Add delay to avoid spam detection
          await new Promise(resolve => setTimeout(resolve, 1000));
        } catch (error) {
          logger.error(`Failed to broadcast to ${chat.id._serialized}:`, error);
          failCount++;
        }
      }

      await message.reply(
        `✅ Broadcast complete!\n\n` +
        `✔️ Success: ${successCount}\n` +
        `❌ Failed: ${failCount}`
      );

      logger.info(`Broadcast completed: ${successCount} success, ${failCount} failed`);
    } catch (error) {
      logger.error('Error during broadcast:', error);
      await message.reply('❌ Broadcast failed. Check logs for details.');
    }
  }
}
