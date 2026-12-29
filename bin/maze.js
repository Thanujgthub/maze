#!/usr/bin/env node
import { main } from '../src/interfaces/cli.js';

process.env.NoDefaultCurrentDirectoryInExePath = '1';

main(process.argv.slice(2)).catch((error) => {
  console.error(`maze: ${String(error.message || error).split('\n')[0]}`);
  process.exitCode = 1;
});
