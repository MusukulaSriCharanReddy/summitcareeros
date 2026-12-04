import { sanitizeErrorForLog } from './aiHelpers.ts';

/** Minimal logger interface compatible with model fallback instrumentation. */
export interface ServerLogger {
  log: (message: string) => void;
  info: (message: string) => void;
  warn: (message: string) => void;
  error: (message: string, err?: unknown) => void;
}

function writeLine(stream: NodeJS.WriteStream, level: string, message: string): void {
  const line = `[${new Date().toISOString()}] [${level}] ${message}\n`;
  stream.write(line);
}

/** Structured server logger that sanitizes secrets and avoids direct console.* calls. */
export const logger: ServerLogger = {
  log(message: string): void {
    writeLine(process.stdout, 'INFO', message);
  },
  info(message: string): void {
    writeLine(process.stdout, 'INFO', message);
  },
  warn(message: string): void {
    writeLine(process.stderr, 'WARN', message);
  },
  error(message: string, err?: unknown): void {
    const suffix = err === undefined ? '' : ` ${sanitizeErrorForLog(err)}`;
    writeLine(process.stderr, 'ERROR', `${message}${suffix}`);
  },
};
