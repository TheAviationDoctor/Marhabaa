// node --test tests/search.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const section=(a,b)=>{const i=script.indexOf(a),j=script.indexOf(b,i);assert.ok(i>=0&&j>i);return script.slice(i,j)};
const {providers,searchUrl,normalizeSettings}=new Function(
  section('const providers =','function safeUrl')+
  section('function safeUrl(', 'function loadSettings(')+
  section('function searchUrl(', 'function syncQueryControls(')+
  'return {providers,searchUrl,normalizeSettings};'
)();
test('provider groups are alphabetical and complete; DuckDuckGo is default',()=>{
  const picker=html.match(/<select id="provider"[\s\S]*?<\/select>/)[0];
  const groups=[...picker.matchAll(/<optgroup label="([^"]+)">([\s\S]*?)<\/optgroup>/g)];
  assert.deepEqual(groups.map(g=>g[1]),['Web search','AI assistants','Reference']);
  const values=[];
  for(const group of groups){
    const options=[...group[2].matchAll(/<option value="([^"]+)"(?: selected)?>([^<]+)<\/option>/g)];
    const labels=options.map(o=>o[2]);
    assert.deepEqual(labels,[...labels].sort((a,b)=>a.localeCompare(b,'en')));
    values.push(...options.map(o=>o[1]));
  }
  assert.deepEqual(values.sort(),Object.keys(providers).sort());
  assert.ok(picker.includes('<option value="duckduckgo" selected>'));
  assert.equal(normalizeSettings({}).provider,'duckduckgo');
  assert.equal(normalizeSettings({provider:'wikipedia'}).provider,'wikipedia');
});
test('Wikipedia query preserves Unicode and reserved characters',()=>{
  const query='Café & aviation? #航';
  const url=new URL(searchUrl('wikipedia',query));
  assert.equal(url.origin,'https://en.wikipedia.org');
  assert.equal(url.pathname,'/w/index.php');
  assert.equal(url.searchParams.get('title'),'Special:Search');
  assert.equal(url.searchParams.get('search'),query);
  assert.equal(url.hash,'');
});
test('ambient layers have visible linear motion and explicit stacking',()=>{
  assert.match(html,/#wallpaper\s*\{[\s\S]*?z-index:\s*0;/);
  assert.match(html,/main,\s*#settings,\s*footer\s*\{\s*position:\s*relative;\s*z-index:\s*2;/);
  assert.match(html,/animation:\s*ambient-drift-a 64s linear infinite/);
  assert.match(html,/animation:\s*ambient-drift-b 83s linear infinite/);
  assert.match(html,/@media \(prefers-reduced-motion: reduce\)/);
  assert.match(html,/animation-play-state:\s*paused/);
});
