import assert from 'node:assert';import fs from 'node:fs';
const h=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
for(const s of ['418 players','551','510','Same top speed','eliteScrub','Proof and roadmap'])assert.ok(h.includes(s),s);
assert.ok(!h.includes('\u2014'));console.log('nfl elite tests pass');
