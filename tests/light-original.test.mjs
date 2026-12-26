import assert from 'node:assert';import fs from 'node:fs';
const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const h=read('index.html'),all=['index.html','elite.js','elite.css','premium3d.css','bold-nav.css','audit-fix.css','light-original.css'].map(read).join('\n');
for(const bad of ['theme-switch','data-theme','bp-theme','Switch colour theme','bold-demo-cell','bold-cta','seg-demo','seg-cta'])assert.ok(!all.includes(bad),bad);
assert.ok(h.includes('name="color-scheme" content="light"'));
assert.ok(h.indexOf('class="logo"')<h.indexOf('class="bold-spacer"')&&h.indexOf('class="bold-spacer"')<h.indexOf('id="boldMenuBtn"'));
for(const s of ['Cut path','Brake loss','Proof plan','p3Stage','eliteScrub','bold-bigwords'])assert.ok(h.includes(s),s);
console.log('nfl light original tests pass');
