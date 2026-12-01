import { createApp } from "./app.js";
import { config } from "./config/environment.js";
import { logger } from "./utils/logger.js";

const app = createApp();

app.listen(config.port, () => {
  logger.info(`API listening on port ${config.port}`);
});