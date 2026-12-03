#!/usr/bin/env node
// The demo (`npm run guard:demo`, offline form) must run end to end and clean up after itself; `--keep` must keep the files.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
let failures = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) failures++; };
const demoDirs = () => fs.readdirSync(os.tmpdir()).filter(n => n.startsWith('pg-demo-')).sort();
const before = demoDirs();
const run = (...a) => spawnSync(process.execPath, [path.join(__dirname, 'demo.js'), ...a], { encoding: 'utf8', timeout: 240000 });
let r = run();
ok(r.status === 0 && /Demo finished\./.test(r.stdout), `the offline demo runs end to end (exit ${r.status})`);
ok(/\[CONFIRMED\] Duplicate declaration: plugin-a \+ plugin-b/.test(r.stdout) && /function_exists/.test(r.stdout) && /fixture hash before == after: yes/.test(r.stdout), 'it shows the confirmed cause, the patch, and proves the fixture was not changed');
ok(JSON.stringify(demoDirs()) === JSON.stringify(before), 'it deletes its temporary folder afterwards');
r = run('--keep');
const kept = demoDirs().filter(n => !before.includes(n));
ok(r.status === 0 && kept.length === 1 && /Kept: /.test(r.stdout) && fs.existsSync(path.join(os.tmpdir(), kept[0], 'issues', 'index.html')), '--keep leaves the folder, with the Issues index in it');
// README "Example report": every quoted line must be a real line of this demo run (its output or its ISSUE-REPORT.md), with the temporary folder shown as [temp folder].
// It does not depend on PHP: the php -l lines are not quoted in the README.
{
    const readme = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');
    const m = /<!-- demo-example:start -->\s*```text\n([\s\S]*?)\n```\s*<!-- demo-example:end -->/.exec(readme);
    const quoted = m ? m[1].split('\n').map(l => l.trim()).filter(Boolean) : [];
    ok(quoted.length >= 6, `the README example block is there and holds at least 6 lines (${quoted.length})`);
    const keptDir = /Kept: (\S+)/.exec(r.stdout)?.[1] || '', issuesDir = path.join(keptDir, 'issues');
    const repDir = fs.existsSync(issuesDir) ? fs.readdirSync(issuesDir).filter(n => /^iss-/.test(n)) : [];
    const report = repDir.length === 1 ? fs.readFileSync(path.join(issuesDir, repDir[0], 'result', 'ISSUE-REPORT.md'), 'utf8') : '';
    const real = new Set((r.stdout + '\n' + report).split(keptDir).join('[temp folder]').split('\n').map(l => l.trim()));
    ok(report.length > 0 && keptDir.length > 0, 'the kept demo folder holds exactly one ISSUE-REPORT.md to compare with');
    const missing = quoted.filter(l => !real.has(l));
    ok(quoted.length > 0 && missing.length === 0, `every quoted README line is a real line of the demo run${missing.length ? ' (not found: ' + missing[0].slice(0, 90) + ')' : ''}`);
    ok(!/php-l/.test(quoted.join('\n')), 'the README example quotes no php-l line (those differ on a computer without PHP)');
}
for (const k of kept) fs.rmSync(path.join(os.tmpdir(), k), { recursive: true, force: true });
console.log(failures ? `\n${failures} FAILED` : '\nAll checks passed');
process.exit(failures ? 1 : 0);
