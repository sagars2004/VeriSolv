import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const MAGENTA = '\x1b[35m';
const CYAN = '\x1b[36m';
const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';
const DIM = '\x1b[2m';

console.log(`${BOLD}${CYAN}⚡ VeriSolv Development Environment Starting...${RESET}\n`);

// 1. Spawn Relayer & VIA Labs Adapter
const relay = spawn('npx', ['tsx', 'relay/index.ts'], {
  cwd: rootDir,
  env: { ...process.env, START_RELAY: 'true' },
  stdio: ['inherit', 'pipe', 'pipe'],
});

relay.stdout.on('data', (data) => {
  const lines = data.toString().split('\n');
  for (const line of lines) {
    if (line.trim().length > 0) {
      console.log(`${MAGENTA}[RELAY]${RESET} ${line}`);
    }
  }
});

relay.stderr.on('data', (data) => {
  const lines = data.toString().split('\n');
  for (const line of lines) {
    if (line.trim().length > 0) {
      console.error(`${MAGENTA}[RELAY:ERR]${RESET} ${line}`);
    }
  }
});

// 2. Spawn Web Frontend (Vite)
const web = spawn('npx', ['vite'], {
  cwd: path.resolve(rootDir, 'web'),
  env: { ...process.env, FORCE_COLOR: '1' },
  stdio: ['inherit', 'pipe', 'pipe'],
});

web.stdout.on('data', (data) => {
  const lines = data.toString().split('\n');
  for (const line of lines) {
    if (line.trim().length > 0) {
      console.log(`${CYAN}[WEB]${RESET}   ${line}`);
    }
  }
});

web.stderr.on('data', (data) => {
  const lines = data.toString().split('\n');
  for (const line of lines) {
    if (line.trim().length > 0) {
      console.error(`${CYAN}[WEB:ERR]${RESET}   ${line}`);
    }
  }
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
