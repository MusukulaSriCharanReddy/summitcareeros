import 'dotenv/config';
import { createApp } from './src/server/app.ts';
import { SERVER_HOST, SERVER_PORT } from './src/server/config.ts';
import { logger } from './src/server/logger.ts';

async function startServer(): Promise<void> {
  const app = await createApp();
  app.listen(SERVER_PORT, SERVER_HOST, () => {
    logger.info(`Summit — AI Career OS running on http://localhost:${SERVER_PORT}`);
  });
}

startServer().catch((err: unknown) => {
  logger.error('Failed to start server:', err);
  process.exit(1);
});
