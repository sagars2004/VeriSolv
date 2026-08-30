import { spawn, execSync } from 'child_process';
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

// Automatically free ports 5199 & 8787 from any previous crashed runs
try {
  const stalePids = execSync('lsof -ti:5199,8787 2>/dev/null || true', { encoding: 'utf-8' }).trim();
  if (stalePids) {
    const pids = stalePids
      .split('\n')
      .map((p) => p.trim())
      .filter(Boolean)
      .filter((p) => Number(p) !== process.pid);
    if (pids.length > 0) {
      execSync(`kill -9 ${pids.join(' ')} 2>/dev/null || true`);
    }
  }
} catch {}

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

// Keep event loop alive
const keepAlive = setInterval(() => {}, 2147483647);

let isShuttingDown = false;
function shutdown(code = 0) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  clearInterval(keepAlive);
  console.log(`\n${DIM}Shutting down VeriSolv development servers...${RESET}`);
  try {
    relay.kill('SIGTERM');
  } catch {}
  try {
    web.kill('SIGTERM');
  } catch {}
  setTimeout(() => process.exit(code), 200);
}

relay.on('error', (err) => console.error(`${MAGENTA}[Relay Error]${RESET}`, err));
web.on('error', (err) => console.error(`${CYAN}[Web Error]${RESET}`, err));

relay.on('exit', (code) => {
  if (!isShuttingDown && code !== 0 && code !== null) {
    console.log(`${MAGENTA}[Relay exited with code ${code}]${RESET}`);
  }
});

web.on('exit', (code) => {
  if (!isShuttingDown && code !== 0 && code !== null) {
    console.log(`${CYAN}[Web exited with code ${code}]${RESET}`);
  }
});

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
