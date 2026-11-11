const { spawn } = require('child_process');
const path = require('path');

const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;
env.ELECTRON_ENABLE_LOGGING = '1';

const exePath = path.join(__dirname, '..', 'release', 'win-unpacked', 'ClipNest.exe');

console.log('Testing running packaged ClipNest.exe at:', exePath);
const p = spawn(exePath, [], { env });

let hasError = false;
let output = '';

p.stdout.on('data', d => {
  const str = d.toString();
  output += str;
  console.log('[STDOUT]:', str);
});

p.stderr.on('data', d => {
  const str = d.toString();
  output += str;
  console.log('[STDERR]:', str);
  if (str.includes('SyntaxError') || str.includes('ReferenceError') || str.includes('Uncaught Exception') || str.includes('Error:')) {
    hasError = true;
  }
});

setTimeout(() => {
  console.log('Packaged ClipNest.exe ran successfully for 5 seconds. Terminating test...');
  p.kill();
  if (hasError) {
    console.error('FAILED: Errors detected in packaged app output!');
    process.exit(1);
  } else {
    console.log('SUCCESS: Packaged application launched cleanly with 0 errors!');
    process.exit(0);
  }
}, 5000);

