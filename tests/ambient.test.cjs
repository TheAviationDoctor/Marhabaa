// Test the actual ambient rendering and lifecycle functions without a browser.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const start = script.indexOf('function periodAt(');
const end = script.indexOf('function searchUrl(', start);
assert.ok(start >= 0 && end > start);
function harness(contextAvailable = true) {
  return new Function([
    "const timers=new Map(); let nextTimer=0; const setInterval=(fn,ms)=>{timers.set(++nextTimer,{fn,ms});return nextTimer}; const clearInterval=id=>timers.delete(id);",
    "const gradients=[]; const fills=[]; const ctx={fillRect(...args){fills.push(args)},createRadialGradient(...args){const stops=[];gradients.push({args,stops});return {addColorStop:(p,c)=>stops.push([p,c])}}};",
    "const canvas={width:300,height:150,hidden:true,getContext:()=>"+(contextAvailable?"ctx":"null")+"}; const wall={clientWidth:2560,clientHeight:1440,style:{setProperty(){}}}; const greeting={textContent:''};",
    "const $=id=>({'ambient-canvas':canvas,wallpaper:wall,greeting}[id]); const motion={matches:false,addEventListener(){}};",
    "const document={hidden:false,addEventListener(){}}; const window={matchMedia:()=>motion,addEventListener(){}}; const profileMode='local',settings={name:''},normalizeProfileName=v=>v;",
    script.slice(start,end),
    "return {canvas,wall,document,motion,timers,gradients,fills,paintAmbient,syncMotion,updateAmbient,ambientDimensions,ambientOrbits,paletteAt};"
  ].join('\n'))();
}

test('canvas paints actual gradients and changes their positions over time',()=>{
  const a=harness();
  assert.equal(a.canvas.hidden,false);
  assert.deepEqual([a.canvas.width,a.canvas.height],[640,360]);
  a.paintAmbient(0);
  const first=a.gradients.slice(-3).map(g=>g.args);
  a.paintAmbient(4);
  const second=a.gradients.slice(-3).map(g=>g.args);
  assert.notDeepEqual(first,second);
  assert.equal(a.gradients.slice(-1)[0].stops.length,3);
  assert.equal([...a.timers.values()].filter(t=>t.ms===80).length,1);
});
test('hidden tabs and reduced motion stop the timer, reduced motion freezes the geometry',()=>{
  const a=harness();
  a.document.hidden=true;
  a.syncMotion();
  assert.equal([...a.timers.values()].filter(t=>t.ms===80).length,0);
  const count=a.fills.length;
  a.paintAmbient(10);
  assert.equal(a.fills.length,count);
  a.document.hidden=false;
  a.motion.matches=true;
  a.syncMotion();
  a.paintAmbient(0);
  const first=a.gradients.slice(-3).map(g=>g.args);
  a.paintAmbient(20);
  assert.deepEqual(a.gradients.slice(-3).map(g=>g.args),first);
  assert.equal([...a.timers.values()].filter(t=>t.ms===80).length,0);
  a.motion.matches=false;
  a.syncMotion();
  a.syncMotion();
  assert.equal([...a.timers.values()].filter(t=>t.ms===80).length,1);
});
test('canvas unavailable leaves static CSS fallback without frame timer',()=>{
  const a=harness(false);
  assert.equal(a.canvas.hidden,true);
  assert.equal([...a.timers.values()].filter(t=>t.ms===80).length,0);
});
