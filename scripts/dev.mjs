import { spawn } from 'node:child_process';

const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const useShell = process.platform === 'win32';

const procs = [
  spawn(npmCmd, ['--prefix', 'backend', 'run', 'dev'], {
    stdio: 'inherit',
    shell: useShell,
  }),
  spawn(npmCmd, ['run', 'dev'], {
    stdio: 'inherit',
    shell: useShell,
  }),
];

function shutdown(signal) {
  for (const proc of procs) {
    if (!proc.killed) {
      proc.kill(signal);
    }
  }
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

for (const proc of procs) {
  proc.on('exit', (code) => {
    if (code && code !== 0) {
      shutdown('SIGTERM');
    }
  });
}
