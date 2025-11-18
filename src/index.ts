import { WhatsAppBot } from './bot/whatsappClient';
import logger from './utils/logger';
import config from './config/config';

const botConfig = config.get();

async function main() {
  logger.info('='.repeat(50));
  logger.info(`Starting ${botConfig.botName}`);
  logger.info('='.repeat(50));

  const bot = new WhatsAppBot();

  // Handle graceful shutdown
  const shutdown = async () => {
    logger.info('Shutting down gracefully...');
    try {
      await bot.stop();
      process.exit(0);
    } catch (error) {
      logger.error('Error during shutdown:', error);
      process.exit(1);
    }
  };

  // Register shutdown handlers
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  // Handle uncaught errors
  process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception:', error);
    shutdown();
  });

  process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  });

  try {
    await bot.start();
  } catch (error) {
    logger.error('Failed to start bot:', error);
    process.exit(1);
  }
}

// Start the bot
main().catch((error) => {
  logger.error('Fatal error:', error);
  process.exit(1);
});
