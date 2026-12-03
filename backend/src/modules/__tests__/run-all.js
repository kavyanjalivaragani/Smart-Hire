// node src/modules/__tests__/run-all.js  -> runs every module test file, fails if any fails
const { spawnSync } = require('child_process');
const path = require('path');
let failed = 0;
for (const f of ['run-tests.js', 'interview.tests.js', 'interview.routes.tests.js']) {
  console.log(`\n=== ${f} ===`);
  const r = spawnSync('node', [path.join(__dirname, f)], { stdio: 'inherit' });
  if (r.status !== 0) failed++;
}
console.log(failed ? `\n${failed} test file(s) FAILED` : '\nALL TEST FILES PASSED');
process.exit(failed ? 1 : 0);
