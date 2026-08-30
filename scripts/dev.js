import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const MAGENTA = '\x1b[35m';
const CYAN = '\x1b[36m';
const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';
const DIM = '\x1b[2m';
const GREEN = '\x1b[32m';

console.log(`${BOLD}${CYAN}⚡ VeriSolv Development Environment Starting...${RESET}\n`);

// Resolve tsx and vite binaries directly to avoid npx cache lock delays
const tsxBin = path.resolve(rootDir, 'node_modules/tsx/dist/cli.mjs');
const viteBin = path.resolve(rootDir, 'web/node_modules/vite/bin/vite.js');

// 1. Spawn Relayer & VIA Labs Adapter
const relay = spawn(process.execPath, [tsxBin, 'relay/index.ts'], {
  cwd: rootDir,
  env: { ...process.env, START_RELAY: 'true' },
  stdio: 'inherit',
});

// 2. Spawn Web Frontend (Vite)
const web = spawn(process.execPath, [viteBin], {
  cwd: path.resolve(rootDir, 'web'),
  env: { ...process.env, FORCE_COLOR: '1' },
  stdio: 'inherit',
});

// Clean termination handler
function cleanup() {
  console.log(`\n${DIM}Shutting down VeriSolv development servers...${RESET}`);
  try {
    relay.kill('SIGINT');
  } catch {}
  try {
    web.kill('SIGINT');
  } catch {}
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
process.on('exit', cleanup);


