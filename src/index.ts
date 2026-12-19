import { env } from './config/env.js';
import { connectMongo } from './db/mongo.js';
import { createApp } from './http/app.js';

await connectMongo();
createApp({ mcpEnabled: env.MCP_ENABLED }).listen(env.PORT, () =>
  console.log(`API on http://localhost:${env.PORT} (MCP ${env.MCP_ENABLED ? 'enabled' : 'disabled'})`));
