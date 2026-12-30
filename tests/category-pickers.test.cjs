// Run with node --test tests/category-pickers.test.cjs.
// Exercise actual picker construction and selection logic using a minimal radio-group mock.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function section(a,b){const i=script.indexOf(a),j=script.indexOf(b,i);assert.ok(i>=0&&j>i,a);return script.slice(i,j);}
function harness(){
  return new Function([
    "const elements=new Map(),radios=[];",
    "function node(tag){const n={tag,children:[],attrs:{},events:{},value:'',style:{setProperty(k,v){this[k]=v}},append(...items){this.children.push(...items)},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,fn){this.events[k]=fn},querySelectorAll(){return this.children.flatMap(c=>c.children.filter(x=>x.type==='radio'))},querySelector(){return this.querySelectorAll().find(x=>x.checked)},reset(){for(const radio of radios)radio.checked=radio.defaultChecked; $('category-name').value=''}};let checked=false;Object.defineProperty(n,'checked',{get(){return checked},set(v){if(v)for(const radio of radios)if(radio!==n&&radio.name===n.name)radio.checked=false;checked=v;}});if(tag==='input')radios.push(n);return n;}",
    "function $(id){if(!elements.has(id))elements.set(id,node(id));return elements.get(id)}",
    "const document={createElement:node};let editingCategory=null,preview=null;",
    "function categoryHeading(node,value){preview=value;}",
    section('const CATEGORY_COLORS', 'function cleanCategories('),
    section('function iconMarkup(', 'function categoryHeading('),
    section('function selectedCategoryOption(', 'function changeBookmarks('),
    "initCategoryControls();return {$,selectedCategoryOption,selectCategoryOption,resetCategoryEditor,updateCategoryPreview,preview:()=>preview};"
  ].join('\n'))();
}
test('renders 22 labelled inline icon choices and eight labelled Flexoki swatches',()=>{
  const ui=harness(),icons=ui.$('category-icon').children,colors=ui.$('category-color').children;
  assert.equal(icons.length,22);assert.equal(colors.length,8);
  for(const label of [...icons,...colors]){
    const [radio,tile]=label.children;
    assert.equal(radio.type,'radio');assert.ok(radio.attrs['aria-label']);assert.equal(tile.attrs['aria-hidden'],'true');
  }
  assert.ok(icons.every(l=>l.children[1].innerHTML.includes('<svg')));
  assert.equal(colors.find(l=>l.children[0].value==='green').children[1].children[0].style['--swatch-color'],'#879A39');
  assert.equal(ui.selectedCategoryOption('category-icon'),'folder');
  assert.equal(ui.selectedCategoryOption('category-color'),'blue');
});
test('existing selections and changes update preview; reset restores defaults',()=>{
  const ui=harness();
  ui.$('category-name').value='Finance';
  ui.selectCategoryOption('category-icon','landmark');ui.selectCategoryOption('category-color','green');
  ui.updateCategoryPreview();
  assert.deepEqual(ui.preview(),{icon:'landmark',color:'green',name:'Finance'});
  ui.$('category-color').children.find(l=>l.children[0].value==='red').children[0].checked=true;
  ui.$('category-color').events.change();
  assert.equal(ui.preview().color,'red');
  ui.selectCategoryOption('category-icon','invalid');assert.equal(ui.selectedCategoryOption('category-icon'),'folder');
  ui.resetCategoryEditor();assert.deepEqual(ui.preview(),{icon:'folder',color:'blue',name:'Category'});
});
test('uses native radio groups, visible focus and checked states instead of textual selects',()=>{
  assert.ok(!/<select id="category-(icon|color)"/.test(html));
  assert.match(html,/<fieldset class="category-picker">\s*<legend>Icon<\/legend>/);
  assert.match(html,/<fieldset class="category-picker">\s*<legend>Color<\/legend>/);
  assert.ok(html.includes('input:focus-visible + .picker-tile'));
  assert.ok(html.includes('input:checked + .picker-tile'));
  assert.ok(script.includes("icon:selectedCategoryOption('category-icon'),color:selectedCategoryOption('category-color')"));
});
