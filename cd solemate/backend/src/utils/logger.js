export const logger = {
  info(message) {
    console.info(`[solemate-api] ${message}`);
  },
  error(error) {
    console.error("[solemate-api]", error);
  },
};
