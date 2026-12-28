// Run with Node and jsdom. Pass the optional standalone HTML as an argument.
const {JSDOM,VirtualConsole}=require('jsdom');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const base=path.resolve(__dirname,'..');
const file=p=>fs.readFileSync(path.join(base,p));
async function check(filename) {
  const html=filename?fs.readFileSync(filename,'utf8'):file('index.html').toString();
  const errors=[];
  const logs=new VirtualConsole().on('jsdomError',err=>errors.push(err.message));
  const dom=new JSDOM(html,{runScripts:'dangerously',url:'file:///index.html',virtualConsole:logs});
  const w=dom.window, d=w.document;
  const get=id=>d.getElementById(id), q=s=>d.querySelector(s), list=s=>[...d.querySelectorAll(s)];
  const click=s=>q(s).click();
  const set=(id,v)=>{get(id).value=v; get(id).dispatchEvent(new w.Event('change'))};
  if (!filename) for(const script of list('script[src]'))w.eval(file(script.getAttribute('src')).toString());
  assert.deepEqual(errors,[]);
  const ids=list('[id]').map(x=>x.id);
  assert.equal(ids.length,new Set(ids).size);
  const anchors=()=>list('a[href^="#"]').forEach(a=>assert(get(a.hash.slice(1)),a.hash));
  anchors();
  assert(!get('explore').hidden);
  for (const [role,target,tool] of [['hire','experience','people'],['cto','impact','people'],['engineer','studio','studio'],['partner','ongoing','centre'],['all','experience','studio']]){
    set('audience',role);
    assert.equal(get('primary').hash,'#'+target);
    assert.equal(list('.shortlist a').length,role==='all'?0:4);
    assert(!get(tool).hidden);
    anchors();
  }
  for (const b of list('[data-tool]')){
    b.click();
    assert.equal(list('.desk:not([hidden])').length,1);
    assert(!get(b.dataset.tool).hidden);
  }
  click('[data-tool="studio"]');
  for(let i=0;i<5;i++){
    get('system').selectedIndex=i;
    for(let tier of [1,2,3]){
      set('slo',tier);
      set('traffic',100);
      const low=get('capacity').textContent;
      set('traffic',10000);
      assert.notEqual(get('capacity').textContent,low);
      assert(!/NaN|undefined/.test(get('studio').textContent));
      assert(get('topology').textContent.includes(get('system').options[i].textContent));
    }
  }
  get('design-reset').click();set('budget',500);
  assert(q('#capacity .warn'));set('budget',30000);assert(q('#capacity .ok'));
  click('[data-tool="people"]');
  for(let i=0;i<5;i++){
    set('dilemma',i);
    const selections=new Set();
    for(const b of list('#lead-options button')){
      b.click();selections.add(get('lead-result').textContent);
    }
    assert.equal(selections.size,3);
  }
  click('[data-tool="incident"]');
  for(let i=0;i<4;i++){
    get('outage').selectedIndex=i;
    get('outage').dispatchEvent(new w.Event('change'));
    for(const [j,b] of list('.actions4 button').entries()){
      b.click();assert.equal(Boolean(q('#decision .ok')),i===j);
      assert(get('decision').textContent.includes('My call'));
    }
    get('restart').click();assert(!q('.actions4 [aria-pressed=true]'));
  }
  click('[data-tool="radar"]');
  assert.equal(list('#disciplines button').length,7);
  for(const b of list('#disciplines button')){
    b.click();assert.equal(q('#radar-info h3').textContent,b.textContent);
    assert.equal(list('#radial text').length,list('#radar-info a').length);anchors();
  }
  click('[data-tool="centre"]');
  assert.equal(list('#repos>div').length,9);
  assert.equal(list('#history article').length,3);
  for(const a of list('[data-report]')){
    a.addEventListener('click',e=>e.preventDefault());a.click();
    assert(!get(a.dataset.report+'-report').hidden);
  }
  const stored=get('records').textContent;
  w.fetch=async()=>{throw new Error('offline')};
  await get('refresh').onclick();
  assert(get('sync').textContent.includes('unavailable'));
  let calls=0;
  w.fetch=async url=>{
    assert(url.startsWith('https://api.github.com/repos/supersaiyane/'));calls++;
    return {ok:true,json:async()=>url.includes('/releases')?[{tag_name:'test-release'}]:{pushed_at:'2026-12-28',stargazers_count:7,forks_count:2}};
  };
  await get('refresh').onclick();
  assert.equal(calls,18);
  assert.equal(list('#repos>div').filter(r=>r.textContent.includes('test-release')).length,9);
  assert.equal(get('records').textContent,stored);
  assert.equal(list('#quotes figure').length,16);
  for(let i=0;i<16;i++){
    assert.equal(list('#quotes figure')[i].getAttribute('aria-hidden'),'false');
    get('next-quote').click();
  }
  assert.equal(get('quote-number').textContent,'01 / 16');
  get('prev-quote').click();assert.equal(get('quote-number').textContent,'16 / 16');
  for(const [key,length] of Object.entries({featured:4,all:9,cloud:2,operations:2,ml:2,tools:3})){
    click('[data-topic="'+key+'"]');assert.equal(list('#catalog a:not([hidden])').length,length);
  }
  for(const b of list('[data-map]')){b.click();assert(!get(b.dataset.map).hidden)}
  if(filename){
    assert.equal(list('style').length,4);
    assert.equal(list('script[src],img:not([src^="data:"])').length,0);
    for(const a of list('a[download]')){
      const name=a.download;
      assert.deepEqual(Buffer.from(a.href.split(',')[1],'base64'),file(name.endsWith('.py')?'evidence/'+name:name));
    }
  }
  assert.deepEqual(errors,[]);
  console.log(filename||'index.html','passed V4 scenarios, filters, links, records, offline and mocked GitHub checks.');
  w.close();
}
(async()=>{await check();if(process.argv[2])await check(process.argv[2])})().catch(e=>{console.error(e);process.exit(1)});
