const { spawn } = require('child_process');
const path = require('path');

const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;
env.ELECTRON_ENABLE_LOGGING = '1';

const electronExe = path.join(__dirname, '..', 'node_modules', 'electron', 'dist', 'electron.exe');
const appDir = path.join(__dirname, '..');

console.log('Testing running built app with electron.exe...');
const p = spawn(electronExe, [appDir], { env });

let hasError = false;
p.stdout.on('data', d => {
  console.log('[STDOUT]:', d.toString());
});

p.stderr.on('data', d => {
  const errStr = d.toString();
  console.log('[STDERR]:', errStr);
  if (errStr.includes('SyntaxError') || errStr.includes('ReferenceError') || errStr.includes('Uncaught Exception')) {
    hasError = true;
  }
});

setTimeout(() => {
  p.kill();
  if (hasError) {
    console.error('FAILED: Critical error found in stderr!');
    process.exit(1);
  } else {
    console.log('SUCCESS: No critical errors during launch!');
    process.exit(0);
  }
}, 4000);

