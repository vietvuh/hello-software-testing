/** Raised when `/config.json` cannot be loaded or is invalid. The message is fit for display. */
export class ConfigError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'ConfigError';
  }
}
