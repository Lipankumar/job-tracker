import { z } from 'zod';

const schema = z.object({
  PORT: z.coerce.number().default(4000),
  MYSQL_URL: z.string().min(1),
  MONGO_URL: z.string().min(1),
  MCP_ENABLED: z.enum(['true', 'false']).default('false').transform((v) => v === 'true'),
});

export const env = schema.parse(process.env);
