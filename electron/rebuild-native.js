const { spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');

function runNpmRebuild() {
  const electronVersion = require('electron/package.json').version;
  const serverDir = path.join(__dirname, '..', 'server');

  console.log(`Rebuilding better-sqlite3 for Electron ${electronVersion}...`);

  const buildDir = path.join(serverDir, 'node_modules', 'better-sqlite3', 'build');
  if (fs.existsSync(buildDir)) {
    fs.rmSync(buildDir, { recursive: true, force: true });
  }

  const result = spawnSync('npm', ['rebuild', 'better-sqlite3'], {
    cwd: serverDir,
    stdio: 'inherit',
    env: {
      ...process.env,
      npm_config_runtime: 'electron',
      npm_config_target: electronVersion,
      npm_config_disturl: 'https://www.electronjs.org/headers',
      npm_config_fetch_retries: '5',
      npm_config_fetch_retry_maxtimeout: '120000'
    }
  });

  const exitCode = result.status ?? 1;
  if (exitCode !== 0) {
    process.exit(exitCode);
  }

  console.log('Native module rebuild complete.');
}

runNpmRebuild();
