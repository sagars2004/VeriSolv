import fs from 'fs';
import path from 'path';
// @ts-ignore
import solc from 'solc';

const evmDir = path.resolve('contracts/evm');
const artifactsDir = path.join(evmDir, 'artifacts');

if (!fs.existsSync(artifactsDir)) {
  fs.mkdirSync(artifactsDir, { recursive: true });
}

const sources: Record<string, { content: string }> = {};
const solFiles = ['IVeriSolvConsumer.sol', 'VeriSolvLendingBoost.sol', 'VeriSolvRentalGate.sol', 'VeriSolvOTCDesk.sol'];

for (const file of solFiles) {
  const filePath = path.join(evmDir, file);
  sources[file] = {
    content: fs.readFileSync(filePath, 'utf8'),
  };
}

const input = {
  language: 'Solidity',
  sources: sources,
  settings: {
    optimizer: {
      enabled: true,
      runs: 200,
    },
    outputSelection: {
      '*': {
        '*': ['abi', 'evm.bytecode'],
      },
    },
  },
};

console.log('\x1b[36m[EVM Compiler]\x1b[0m Compiling Solidity consumer contracts...');
const output = JSON.parse(solc.compile(JSON.stringify(input)));

if (output.errors) {
  let hasError = false;
  for (const error of output.errors) {
    if (error.severity === 'error') {
      hasError = true;
      console.error('\x1b[31m[Solidity Error]\x1b[0m', error.formattedMessage);
    } else {
      console.warn('\x1b[33m[Solidity Warning]\x1b[0m', error.formattedMessage);
    }
  }
  if (hasError) {
    process.exit(1);
  }
}

const compiledContracts: Record<string, any> = {};

for (const sourceName in output.contracts) {
  for (const contractName in output.contracts[sourceName]) {
    const contract = output.contracts[sourceName][contractName];
    const artifact = {
      contractName,
      sourceName,
      abi: contract.abi,
      bytecode: contract.evm.bytecode.object,
    };
    fs.writeFileSync(
      path.join(artifactsDir, `${contractName}.json`),
      JSON.stringify(artifact, null, 2)
    );
    compiledContracts[contractName] = artifact;
    console.log(`  ✓ Compiled \x1b[32m${contractName}\x1b[0m -> artifacts/${contractName}.json`);
  }
}

console.log('\x1b[32m[EVM Compiler] Successfully compiled all EVM consumer contracts!\x1b[0m\n');
