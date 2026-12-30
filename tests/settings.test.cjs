// Actual vault control functions, with minimal DOM and encrypted-storage mocks.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function section(a,b){const i=script.indexOf(a),j=script.indexOf(b,i);assert.ok(i>=0&&j>i,a);return script.slice(i,j);}
function harness(){
  return new Function([
    "const elements=new Map(),fields=[{disabled:false},{disabled:false}];",
    "function node(){return {hidden:false,open:false,disabled:false,value:'',textContent:'',attrs:{},events:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,fn){this.events[k]=fn},focus(){},showModal(){this.open=true},close(){this.open=false},querySelectorAll(){return fields}}}",
    "function $(id){if(!elements.has(id))elements.set(id,node());return elements.get(id)}",
    "let profileMode='encrypted',profileBusy=false,writeFailed=false,profileDB={},profileRecord={revision:'old',dirty:false},syncing=false,importBusy=false,localChanged=false,pendingSaves=0,saveChain=Promise.resolve();",
    "let vault={revision:'old'},marked=true,hydrated=false,notified=false;const globalThis={crypto:{subtle:{}}};",
    "const STORAGE_KEY='settings',PROFILE_MARKER='marker';const localStorage={removeItem(k){if(k===PROFILE_MARKER)marked=false}};",
    "const profileActionAllowed=()=>true,isProfileOrigin=()=>true,confirm=()=>true,markEncrypted=()=>{marked=true;return true},clearSecret=()=>{},normalizeSettings=()=>({bookmarks:[]}),hydrateProfile=()=>{hydrated=true;localChanged=false},profileMessage=()=>{},notifyOtherTabs=()=>{notified=true},canEditBookmarks=()=>['local','encrypted'].includes(profileMode)&&!profileBusy&&!writeFailed&&!importBusy;",
    "const document={activeElement:null};let editingCategory=null,editingUrl=null;const DEFAULT_CATEGORY={id:'favorites'};function refreshCategorySelect(){} function selectCategoryOption(){} function updateCategoryPreview(){} function resetEditor(){editingUrl=null} function resetCategoryEditor(){editingCategory=null}",
    "async function writeProfile(next,expected){if((vault?.revision||null)!==expected)throw Error('conflict');vault=next}",
    "function setProfileBusy(value){profileBusy=value;syncProfileControls()}",
    section('function periodAt(', '// Four clock-driven palettes'),
    section('function greetingText(', 'function updateGreeting('),
    section('function setAddMenu(', 'function vaultMessage('),
    section('function needsExport(', 'function clearSecret('),
    section("$('profile-lock').addEventListener", 'function maybeAutoSync()'),
    section("$('profile-start-fresh').addEventListener", '// Pasting a provisioning URL'),
    "return {$,fields,setAddMenu,setProfilePanel,closeEditor,openEditor,cancelEditor,setImportBusy:v=>{importBusy=v},syncProfileControls,needsExport,greetingText,state:()=>({profileMode,profileBusy,vault,marked,hydrated,notified}),setVault:v=>{vault=v},setMode:v=>{profileMode=v;syncProfileControls()},setChanges:(changed,record,pending=0,failed=false)=>{localChanged=changed;profileRecord=record;pendingSaves=pending;writeFailed=failed;syncExportIndicator()}};"
  ].join('\n'))();
}
test('vault contains accessible add and lock controls instead of the cog',()=>{
  const ui=harness();
  ui.setAddMenu(true);assert.equal(ui.$('vault-add-menu').hidden,false);assert.equal(ui.$('vault-add').attrs['aria-expanded'],'true');
  ui.setProfilePanel(true);assert.equal(ui.$('vault-add-menu').hidden,true);assert.equal(ui.$('profile-panel').hidden,false);
  assert.equal(ui.$('vault-profile-toggle').attrs['aria-expanded'],'true');
  ui.setProfilePanel(false);assert.equal(ui.$('profile-panel').hidden,true);
  for(const id of ['settings','settings-toggle','profile-name-form','profile-name','profile-name-save']) assert.ok(!html.includes('id="'+id+'"'));
});
test('download indicator is driven by local changes, pending saves, and export fingerprints',()=>{
  const ui=harness();ui.syncProfileControls();
  assert.equal(ui.$('vault-download').hidden,true);
  ui.setChanges(false,{dirty:true,exported:null});assert.equal(ui.$('vault-download').hidden,false);
  ui.setChanges(false,{dirty:true,exported:'fingerprint'});assert.equal(ui.$('vault-download').hidden,true);
  ui.setChanges(false,{dirty:true,exported:'fingerprint'},1);assert.equal(ui.$('vault-download').hidden,false);
  ui.setChanges(false,{dirty:false},0,true);assert.equal(ui.$('vault-download').hidden,false);
  ui.setChanges(false,null);ui.setMode('local');assert.equal(ui.$('vault-download').hidden,true);
  ui.setChanges(true,null);assert.equal(ui.$('vault-download').hidden,false);
  ui.setMode('locked');assert.equal(ui.$('vault-download').hidden,true);
});
test('forget leaves a locked vault recovery entry and search, without enabling edits',async()=>{
  const ui=harness();ui.syncProfileControls();await ui.$('profile-lock').events.click();
  assert.equal(ui.state().profileMode,'locked');assert.equal(ui.state().vault,null);assert.equal(ui.state().marked,true);
  assert.equal(ui.$('bookmark-vault').hidden,false);assert.equal(ui.$('bookmarks').hidden,true);
  assert.equal(ui.$('vault-add').hidden,true);assert.equal(ui.$('profile-recovery').hidden,false);
  assert.equal(ui.$('profile-restore').disabled,false);assert.equal(ui.$('provider').disabled,false);
  ui.setAddMenu(true);assert.equal(ui.$('vault-add-menu').hidden,true);
});
test('explicit fresh local mode cannot overwrite a saved encrypted vault',async()=>{
  const ui=harness();await ui.$('profile-lock').events.click();ui.setVault({revision:'other-tab'});
  await ui.$('profile-start-fresh').events.click();assert.equal(ui.state().profileMode,'locked');assert.equal(ui.state().vault.revision,'other-tab');
  ui.setVault(null);await ui.$('profile-start-fresh').events.click();
  assert.equal(ui.state().profileMode,'local');assert.equal(ui.state().marked,false);assert.equal(ui.$('vault-add').hidden,false);
  assert.equal(ui.$('vault-icon-open').hidden,false);assert.equal(ui.$('vault-download').hidden,true);
});
test('greeting never includes a name; locked label does not imply accessible bookmarks',()=>{
  const ui=harness();assert.equal(ui.greetingText(8,'encrypted','Sample User'),'Good morning');assert.equal(ui.greetingText(14),'Good afternoon');assert.equal(ui.greetingText(20),'Good evening');
  ui.syncProfileControls();assert.equal(ui.$('bookmark-vault-label').textContent,'Local encrypted bookmark vault');
  ui.setMode('local');assert.equal(ui.$('bookmark-vault-label').textContent,'Local bookmark vault');
  ui.setMode('locked');assert.equal(ui.$('bookmark-vault-label').textContent,'Local encrypted bookmark vault (locked)');
  ui.setMode('starting');assert.equal(ui.$('bookmark-vault').hidden,true);
});
test('first export generates a key only if local, and cancellation prevents download',async()=>{
  const fn=new Function('mode','created','approved',[
    "let profileMode=mode,generated=0,downloads=0;const confirm=()=>approved;",
    "async function createEncryptedProfile(){generated++;if(created)profileMode='encrypted';return created;}",
    "async function exportEncryptedProfile(){downloads++;}",
    section('async function requestExport()',"$('profile-create').addEventListener"),
    "return async()=>{await requestExport();return {generated,downloads}};"
  ].join('\n'));
  assert.deepEqual(await fn('local',true,true)(),{generated:1,downloads:1});
  assert.deepEqual(await fn('local',false,true)(),{generated:1,downloads:0});
  assert.deepEqual(await fn('local',true,false)(),{generated:1,downloads:0});
  assert.deepEqual(await fn('encrypted',true,true)(),{generated:0,downloads:1});
});

test('new and existing items open in a modal; cancel and close reset editor state',()=>{
  const ui=harness();
  ui.openEditor('category');assert.equal(ui.$('vault-editor').open,true);assert.equal(ui.$('category-form').hidden,false);assert.equal(ui.$('bookmark-form').hidden,true);assert.equal(ui.$('vault-editor-title').textContent,'New category');
  ui.cancelEditor();assert.equal(ui.$('vault-editor').open,false);assert.equal(ui.$('category-form').hidden,true);
  ui.openEditor('bookmark',{name:'Example',url:'https://example.org/',category:'favorites'});assert.equal(ui.$('vault-editor').open,true);assert.equal(ui.$('vault-editor-title').textContent,'Edit bookmark');assert.equal(ui.$('bookmark-name').value,'Example');
  ui.closeEditor(true);assert.equal(ui.$('vault-editor').open,false);
  ui.openEditor('import');assert.equal(ui.$('import-panel').hidden,false);ui.setImportBusy(true);ui.cancelEditor();assert.equal(ui.$('vault-editor').open,true);ui.setImportBusy(false);ui.cancelEditor();assert.equal(ui.$('vault-editor').open,false);
  ui.setMode('locked');ui.openEditor('category');assert.equal(ui.$('vault-editor').open,false);
  assert.ok(html.includes('<dialog id="vault-editor"'));
  assert.ok(!script.includes('Favorite moved.'));
});
