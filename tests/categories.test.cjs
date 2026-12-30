const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function section(a,b){const i=script.indexOf(a),j=script.indexOf(b,i);assert.ok(i>=0&&j>i);return script.slice(i,j);}
const api=new Function(
  section('const providers =','function loadSettings(')+
  section('function makeCategoryId(', 'function refreshCategorySelect(')+
  section('function importBookmarkTree(', "$('bookmark-import').addEventListener")+
  'return {normalizeSettings,cleanBookmarks,cleanCategories,importBookmarkTree,CATEGORY_ICONS,CATEGORY_COLORS};'
)();
function element(tagName,children=[],textContent='',href=''){
  return {tagName,children,textContent,getAttribute:k=>k==='href'?href:null};
}
const a=(name,url)=>element('A',[],name,url);
const folder=(name,children)=>element('DT',[element('H3',[],name),element('DL',children)]);
test('flat bookmark migration preserves names, URLs, preferences and discards icons',()=>{
  const old={name:'Sample',provider:'claude',motion:false,bookmarks:[{name:'Z',url:'https://z.example',icon:'old'},{name:'A',url:'https://a.example'}]};
  const result=api.normalizeSettings(old);
  assert.equal(result.name,undefined);assert.equal(result.provider,'claude');
  assert.deepEqual(result.bookmarks.map(b=>b.name),['A','Z']);
  assert.ok(result.bookmarks.every(b=>b.category==='favorites'&&!Object.hasOwn(b,'icon')));
});
test('folder import preserves nested paths, root links, sibling DL lists and duplicates',()=>{
  const root=element('ROOT',[element('DL',[
    element('DT',[a('Root','https://root.example')]),
    folder('News',[element('DT',[a('Paper','https://paper.example')]),folder('Local',[element('DT',[a('City','https://city.example')])])]),
    element('DT',[element('H3',[],'Finance')]),
    element('DL',[element('DT',[a('Bank','https://bank.example')]),element('DT',[a('Duplicate','https://paper.example')]),a('Invalid','javascript:alert(1)')])
  ])]);
  const result=api.importBookmarkTree(root,api.cleanCategories([]));
  const clean=api.cleanBookmarks(result.bookmarks,result.categories);
  const names=Object.fromEntries(result.categories.map(c=>[c.id,c.name]));
  assert.deepEqual(clean.map(b=>[b.name,names[b.category]]),[['Bank','Finance'],['City','News / Local'],['Paper','News'],['Root','Favorites']]);
});
test('category deletion reassigns links instead of dropping them',()=>{
  const settings=api.normalizeSettings({categories:[{id:'news',name:'News',icon:'newspaper',color:'magenta'}],bookmarks:[{name:'Paper',url:'https://paper.example',category:'news'}]});
  const result=api.cleanBookmarks(settings.bookmarks,api.cleanCategories(settings.categories.filter(c=>c.id!=='news')));
  assert.equal(result[0].category,'favorites');
  assert.equal(result.length,1);
});
test('eight Flexoki accents and bundled Lucide selection; no favicon service or image requests',()=>{
  assert.equal(Object.keys(api.CATEGORY_COLORS).length,8);
  assert.equal(Object.keys(api.CATEGORY_ICONS).length,22);
  assert.ok(!/icon\.horse|downloadFavicon|enqueueMissingIcons|safeIcon|iconWorkerRunning/.test(html));
  assert.equal((script.match(/\bfetch\(/g)||[]).length,1);
  assert.ok(script.includes('fetch(PROFILE_URL'));
});
