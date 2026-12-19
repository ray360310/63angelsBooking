import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
export default {
  output: 'export',
  agentRules: false,
  experimental: { agentUpgrade: false },
  basePath,
  turbopack: { root: dirname(fileURLToPath(import.meta.url)) },
  images: { unoptimized: true },
  trailingSlash: true,
  devIndicators: false
};
