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
    "let profileMode='encrypted',profileBusy=false,writeFailed=false,profileDB={},profileRecord={revision:'old'},syncing=false,saveChain=Promise.resolve();",
    "let vault={revision:'old'},marked=true,hydrated=false,notified=false;",
    "const globalThis={crypto:{subtle:{}}};",
    "const STORAGE_KEY='settings',PROFILE_MARKER='marker';",
    "const localStorage={removeItem(key){if(key===PROFILE_MARKER)marked=false}};",
    "const profileActionAllowed=()=>true, isProfileOrigin=()=>true, confirm=()=>true, markEncrypted=()=>{marked=true;return true},clearSecret=()=>{},normalizeSettings=()=>({bookmarks:[]}),hydrateProfile=()=>{hydrated=true},profileMessage=()=>{},notifyOtherTabs=()=>{notified=true},renderBookmarks=()=>{};",
    "async function writeProfile(next,expected){if((vault?.revision||null)!==expected)throw Error('conflict');vault=next}",
    "function setProfileBusy(value){profileBusy=value;syncProfileControls()}",
    section("function syncProfileControls()", "function clearSecret()"),
    section("function toggleSettings(open)", "$('settings-toggle').addEventListener"),
    section("$('profile-lock').addEventListener", "function maybeAutoSync()"),
    section("$('profile-start-fresh').addEventListener", "// Pasting a provisioning URL"),
    "return {$,fields,favorites,toggleSettings,syncProfileControls,state:()=>({profileMode,profileBusy,vault,marked,hydrated,notified}),setVault:v=>{vault=v}};"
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
