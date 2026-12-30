// Run with node --test tests/*.test.cjs. The actual application handlers run against a minimal DOM/vault mock.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
function section(a,b) {
  const i = script.indexOf(a), j = script.indexOf(b,i);
  assert.ok(i >= 0 && j > i, 'Expected application section: ' + a);
  return script.slice(i,j);
}
function harness() {
  return new Function([
    "const elements=new Map();",
    "function node(){return {hidden:false,disabled:false,value:'',textContent:'',attrs:{},events:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,fn){this.events[k]=fn},focus(){},scrollIntoView(){}}}",
    "function $(id){if(!elements.has(id))elements.set(id,node());return elements.get(id)}",
    "const favorites=node(), fields=[node(),node()]; favorites.querySelectorAll=()=>fields;",
    "const document={querySelector:()=>favorites};",
    "let profileMode='encrypted',profileBusy=false,writeFailed=false,profileDB={},profileRecord={revision:'old'},syncing=false,importBusy=false,saveChain=Promise.resolve();",
    "let vault={revision:'old'},marked=true,hydrated=false,notified=false;",
    "const globalThis={crypto:{subtle:{}}};",
    "const STORAGE_KEY='settings',PROFILE_MARKER='marker';",
    "const localStorage={removeItem(key){if(key===PROFILE_MARKER)marked=false}};",
    "const profileActionAllowed=()=>true, isProfileOrigin=()=>true, confirm=()=>true, markEncrypted=()=>{marked=true;return true},clearSecret=()=>{},normalizeSettings=()=>({bookmarks:[]}),hydrateProfile=()=>{hydrated=true},profileMessage=()=>{},notifyOtherTabs=()=>{notified=true},renderBookmarks=()=>{};",
    "async function writeProfile(next,expected){if((vault?.revision||null)!==expected)throw Error('conflict');vault=next}",
    "function setProfileBusy(value){profileBusy=value;syncProfileControls()}",
    "const settings={name:''}, updateGreeting=()=>{}, saveSettings=()=>{saves++}; let saves=0;",
    section("function normalizeProfileName(", "function normalizeSettings("),
    section("function periodAt(", "// Four clock-driven palettes"),
    section("function greetingText(", "function updateGreeting("),
    section("function syncProfileControls()", "function clearSecret()"),
    section("function toggleSettings(open)", "$('settings-toggle').addEventListener"),
    section("$('profile-lock').addEventListener", "function maybeAutoSync()"),
    section("$('profile-start-fresh').addEventListener", "// Pasting a provisioning URL"),
    "return {$,fields,favorites,toggleSettings,syncProfileControls,state:()=>({profileMode,profileBusy,vault,marked,hydrated,notified}),setVault:v=>{vault=v},setMode:v=>{profileMode=v;syncProfileControls()},greetingText,settings,saves:()=>saves};"
  ].join('\n'))();
}
test('cog exposes expanded state and accessible open/close names', () => {
  const ui=harness();
  ui.toggleSettings(true);
  assert.equal(ui.$('settings').hidden,false);
  assert.equal(ui.$('settings-toggle').attrs['aria-expanded'],'true');
  assert.equal(ui.$('settings-toggle').attrs['aria-label'],'Close settings');
  ui.toggleSettings(false);
  assert.equal(ui.$('settings').hidden,true);
  assert.equal(ui.$('settings-toggle').attrs['aria-expanded'],'false');
  assert.equal(ui.$('settings-toggle').attrs['aria-label'],'Open settings');
  for (const id of ['add-first','motion-enabled','bookmark-export','settings-close']) {
    assert.ok(!html.includes('id="'+id+'"'));
    assert.ok(!script.includes("$('"+id+"')"));
  }
});
test('forget leaves search and recovery available without enabling plaintext edits', async () => {
  const ui=harness();
  ui.syncProfileControls();
  assert.equal(ui.fields[0].disabled,false);
  await ui.$('profile-lock').events.click();
  assert.equal(ui.state().profileMode,'locked');
  assert.equal(ui.state().vault,null);
  assert.equal(ui.state().marked,true);
  assert.equal(ui.state().hydrated,true);
  assert.equal(ui.$('provider').disabled,false);
  assert.equal(ui.$('profile-actions').hidden,true);
  assert.equal(ui.$('profile-recovery').hidden,false);
  assert.equal(ui.$('profile-restore').disabled,false);
  assert.equal(ui.favorites.hidden,true);
  assert.equal(ui.fields[0].disabled,true);
});
test('explicit fresh local mode works only when the vault is empty', async () => {
  const ui=harness();
  await ui.$('profile-lock').events.click();
  ui.setVault({revision:'other-tab'});
  await ui.$('profile-start-fresh').events.click();
  assert.equal(ui.state().profileMode,'locked');
  assert.equal(ui.state().vault.revision,'other-tab');
  assert.equal(ui.state().marked,true);
  ui.setVault(null);
  await ui.$('profile-start-fresh').events.click();
  assert.equal(ui.state().profileMode,'local');
  assert.equal(ui.state().marked,false);
  assert.equal(ui.fields[0].disabled,false);
  assert.equal(ui.$('profile-create').disabled,false);
  assert.equal(ui.$('profile-recovery').hidden,true);
});

test('personalized greeting signals an unlocked encrypted profile only', () => {
  const ui=harness();
  assert.equal(ui.greetingText(8,'encrypted','  Sample User  '),'Good morning, Sample User');
  assert.equal(ui.greetingText(14,'encrypted','Sample User'),'Good afternoon, Sample User');
  assert.equal(ui.greetingText(20,'encrypted','Sample User'),'Good evening, Sample User');
  assert.equal(ui.greetingText(20,'locked','Sample User'),'Good evening');
  assert.equal(ui.greetingText(20,'local','Sample User'),'Good evening');
  assert.equal(ui.greetingText(20,'starting','Sample User'),'Good evening');
  assert.equal(ui.greetingText(20,'encrypted',''),'Good evening');
});
test('name setting is saved only while encrypted and can be cleared', async () => {
  const ui=harness();
  ui.syncProfileControls();
  assert.equal(ui.$('profile-name-form').hidden,false);
  const submit=()=>ui.$('profile-name-form').events.submit({preventDefault(){}});
  ui.$('profile-name').value='  Sample User  ';
  submit();
  assert.equal(ui.settings.name,'Sample User');
  assert.equal(ui.saves(),1);
  ui.$('profile-name').value='';
  submit();
  assert.equal(ui.settings.name,'');
  assert.equal(ui.saves(),2);
  await ui.$('profile-lock').events.click();
  assert.equal(ui.$('profile-name-form').hidden,true);
  ui.$('profile-name').value='Not saved';
  submit();
  assert.equal(ui.settings.name,'');
  assert.equal(ui.saves(),2);
});

test('bookmark panel shows the correct local vault label and lock icon', () => {
  const ui=harness();
  ui.syncProfileControls();
  assert.equal(ui.$('bookmark-vault').hidden,false);
  assert.equal(ui.$('bookmark-vault-label').textContent,'Local encrypted bookmark vault');
  assert.equal(ui.$('vault-icon-closed').hidden,false);
  assert.equal(ui.$('vault-icon-open').hidden,true);
  ui.setMode('local');
  assert.equal(ui.$('bookmark-vault').hidden,false);
  assert.equal(ui.$('bookmark-vault-label').textContent,'Local bookmark vault');
  assert.equal(ui.$('vault-icon-closed').hidden,true);
  assert.equal(ui.$('vault-icon-open').hidden,false);
  ui.setMode('starting');
  assert.equal(ui.$('bookmark-vault').hidden,true);
  ui.setMode('locked');
  assert.equal(ui.$('bookmark-vault').hidden,true);
});
test('forget hides the vault until an encrypted or local profile is available', async () => {
  const ui=harness();
  ui.syncProfileControls();
  await ui.$('profile-lock').events.click();
  assert.equal(ui.$('bookmark-vault').hidden,true);
  await ui.$('profile-start-fresh').events.click();
  assert.equal(ui.$('bookmark-vault').hidden,false);
  assert.equal(ui.$('bookmark-vault-label').textContent,'Local bookmark vault');
  assert.equal(ui.$('vault-icon-open').hidden,false);
});
