import { execSync } from 'child_process';

console.log('\x1b[36m====================================================================\x1b[0m');
console.log('\x1b[36m             VeriSolv Comprehensive Test Suite Execution            \x1b[0m');
console.log('\x1b[36m====================================================================\x1b[0m\n');

const testSuites = [
  { name: '1. Compact ZK Contract Circuits', cmd: 'npx tsx test/contract.test.ts' },
  { name: '2. EVM Destination Consumer Contracts', cmd: 'npx tsx test/evm-contracts.test.ts' },
  { name: '3. Prover Engine & Witness Bridge', cmd: 'npx tsx test/prover.test.ts' },
  { name: '4. Cross-Chain Relayer & VIA Labs', cmd: 'npx tsx test/relay.test.ts' },
  { name: '5. End-to-End Integration Pipeline', cmd: 'npx tsx test/e2e-integration.test.ts' },
];

let allPassed = true;

for (const suite of testSuites) {
  console.log(`\n\x1b[34m>>> Running Suite: ${suite.name}...\x1b[0m`);
  try {
    const output = execSync(suite.cmd, { stdio: 'inherit', env: { ...process.env, NODE_ENV: 'test' } });
    console.log(`\x1b[32m✔ ${suite.name} PASSED!\x1b[0m`);
  } catch (err) {
    console.error(`\x1b[31m✘ ${suite.name} FAILED!\x1b[0m`);
    allPassed = false;
    break;
  }
}

if (allPassed) {
  console.log('\n\x1b[32m====================================================================\x1b[0m');
  console.log('\x1b[32m  ✔ ALL TEST SUITES PASSED (100% SUCCESS ACROSS FULL ARCHITECTURE)   \x1b[0m');
  console.log('\x1b[32m====================================================================\x1b[0m\n');
  process.exit(0);
} else {
  process.exit(1);
}
