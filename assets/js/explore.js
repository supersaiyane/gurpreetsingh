'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const num = n => n.toLocaleString('en-US');
  const usd = n => '$' + num(n);
  const pressed = (el, flag) => el.setAttribute('aria-pressed', String(flag));
  const projectURL = name => 'https://github.com/supersaiyane/' + name;
  const records = JSON.parse($('records').textContent);
  const tabs = all('[data-tool]');
  const routes = {
    all: ['Explore my work','experience','studio',[]],
    hire: ['View career','experience','people',[['impact','Delivery'],['recommendation-title','Recommendations'],['about','Credentials'],['contact','Contact']]],
    cto: ['See delivery impact','impact','people',[['leadership','Leadership'],['systems','Architecture'],['studies','Case studies'],['principles','Principles']]],
    engineer: ['Design a system','studio','studio',[['incident','Incident commander'],['radar','Technology radar'],['results','Test records'],['projects','Source code']]],
    partner: ['See ongoing work','ongoing','centre',[['centre','Project activity'],['projects','Repositories'],['writing','Writing'],['contact','Contact']]]
  };
  const primary = $('primary');
  const shortlist = document.querySelector('.shortlist');
  function personalize() {
    const key = $('audience').value;
    const [label, target, tool, links] = routes[key];
    primary.querySelector('span').textContent = label;
    primary.href = '#' + target;
    $('quick').href = key === 'all' ? '#explore' : '#' + tool;
    $('quick').textContent = key === 'all' ? 'Interactive demos ↓' :
      tabs.find(b => b.dataset.tool === tool).textContent + ' ↓';
    if (key === 'engineer') {
      $('quick').href = '#incident';
      $('quick').textContent = 'Incident commander ↓';
    }
    shortlist.hidden = !links.length;
    shortlist.replaceChildren();
    for (const [id, title] of links) {
      const a = document.createElement('a');
      a.href = '#' + id;
      a.textContent = title + ' ↓';
      shortlist.append(a);
    }
    openTool(tool, false);
  }

  // A simplified capacity model for comparing designs, with fictional prices.
  const designs = [
    ['Banking platform',250,165,480,'API gateway','Ledger API','Primary ledger','Keep one writer for the ledger. Fence the old primary and verify replication before promoting a standby.'],
    ['Travel booking',500,105,280,'Edge cache','Booking API','Inventory store','Cache searches and recheck inventory at purchase. A stale search result must never reserve the same seat twice.'],
    ['Enterprise Kubernetes',400,120,360,'Ingress','Worker pool','Service mesh','Reserve headroom for a node drain. Give each tenant resource quotas so a busy deployment cannot starve its neighbours.'],
    ['AI inference',20,900,600,'Model router','GPU replica','Model cache','Batch compatible requests and bound queue time. An extra replica costs more but can reduce waiting during bursts.'],
    ['Cloud cost optimization',800,75,180,'Load balancer','Elastic worker','Job queue','Move interruptible jobs to spare capacity. Keep the customer-facing path on predictable capacity and track queue age.']
  ];
  function design() {
    const [title,rate,unit,base,front,worker,data,choice] = designs[$('system').selectedIndex];
    const rps = +$('traffic').value, budget = +$('budget').value, tier = +$('slo').value;
    const active = Math.ceil(rps / rate);
    const spare = [0, Math.ceil(active / 2), active, active][tier];
    const fixed = base * (tier === 1 ? 1 : 2);
    const cost = (active + spare) * unit + fixed;
    const mode = ['','Two zones','Warm standby','Dual region'][tier];
    const side = ['','Reserve','Standby','Region B'][tier];
    const policy = ['', 'Two zones share a regional dependency. This reserve covers part of peak load.',
      'Standby compute is reserved. Promotion and data checks still take time.',
      'Split traffic between regions. Each pool is sized for the full peak if the other region fails.'][tier];
    $('traffic-val').textContent = num(rps);
    $('budget-val').textContent = usd(budget);
    $('topology').innerHTML = `<div class="system-name">${title}<span>${mode}</span></div>
      <div class="flow" role="img" aria-label="${front} routes to ${active} primary and ${spare} additional units, with ${data}">
        <div>${front}</div><div class="pools"><span>${tier===3?'Region A':worker} × ${active}</span><span>${side} × ${spare}</span></div><div>${data}</div>
      </div>`;
    $('capacity').innerHTML = `<div class="readings"><div>${num(active+spare)}<small>Compute units</small></div>
      <div>${usd(cost)}<small>Monthly estimate</small></div>
      <div class="${cost>budget?'warn':'ok'}">${usd(Math.abs(cost-budget))}<small>${cost>budget?'Over budget':'Budget left'}</small></div></div>`;
    $('constraint').textContent = choice + ' ' + policy + (cost>budget?' The design exceeds your budget. Review demand or the cost assumption before reducing redundancy.':'');
    $('formula').textContent = 'Assume ' + rate + ' requests per second per ' + worker.toLowerCase() +
      ' at ' + usd(unit) + ' per month. Round peak load up to ' + active + ' units, add ' + spare +
      ' units for redundancy and ' + usd(fixed) + ' for the platform. The target guides the design. It does not guarantee uptime. Transfer, staffing and taxes are excluded.';
  }
  for (const id of ['system','traffic','budget','slo']) {
    $(id).addEventListener('input',design);
    $(id).addEventListener('change',design);
  }
  $('design-reset').onclick = () => {
    $('system').selectedIndex=0; $('slo').value='2'; $('traffic').value=2000; $('budget').value=5000; design();
  };

  // Each response carries its own consequence and decision rationale.
  const challenges = [
    ['Delivery is three weeks late','A partner integration is blocking launch. The customer can use the core workflow without it.',
      [['Move the entire release','This keeps scope intact but delays the working core and postpones feedback.'],
       ['Ship the core in stages','The customer can start earlier. The interface still needs an owner and a date.'],
       ['Add engineers immediately','New people need onboarding. The partner dependency is still unresolved.']],
      'I’d demonstrate the working path to the customer, agree on a smaller acceptance test and name an owner for the integration.',
      'I’d give the sponsor two dates, the impact of each and a checkpoint for the dependency.'],
    ['Architects disagree','One team prefers a queue for checkout. Another wants a synchronous call to show users an immediate answer.',
      [['Follow the senior architect','A quick decision leaves the delayed-confirmation risk untested.'],
       ['Prototype both paths','A short failure drill exposes retry behaviour and what customers see during an outage.'],
       ['Build both for production','Two code paths expand the test and support surface before the user need is settled.']],
      'I’d time-box a prototype and test a timeout, a duplicate request and a delayed confirmation. Then I’d record the tradeoff and choose one path.',
      'I’d ask both architects to sign off on the decision criteria and the trigger for revisiting the design.'],
    ['One engineer holds the knowledge','Only one person can restore the database. A holiday period starts in two weeks.',
      [['Write a runbook','Instructions help, but no one else has tried them.'],
       ['Keep the expert on call','The team remains dependent on one person.'],
       ['Pair on a recovery drill','A second operator can expose gaps without risking customer data.']],
      'I’d have another engineer lead a restore in an isolated environment. The expert observes and records each point of confusion.',
      'I’d schedule a second independent restore before changing the rotation.'],
    ['A 30% cost reduction','Finance wants a 30% cut. Some of the least-used machines provide disaster recovery capacity.',
      [['Reduce every pool equally','An even cut can remove capacity needed to survive a failure.'],
       ['Group spend by service risk','Owners can separate idle resources from deliberately reserved headroom.'],
       ['Commit to long-term capacity','Discounts help steady workloads but can lock in waste.']],
      'I’d start with unused resources and flexible batch work, then test peak load and failover before resizing a critical pool.',
      'I’d report actual savings separately from forecasts, and flag any gap to the target with the risk of closing it.'],
    ['Error budget exhausted','A team wants to release a feature before a campaign. Reliability has already missed its target.',
      [['Ship to every user','The campaign starts on time, with the widest exposure to new failures.'],
       ['Delay all changes','This also delays fixes that could improve reliability.'],
       ['Separate fixes from features','The team can restore service health while limiting additional risk.']],
      'I’d prioritize the recovery change, hold the feature and agree on the signal needed to reopen delivery.',
      'I’d tell product what recovery looks like and set the next review time. Any exception needs an accountable decision maker.']
  ];
  challenges.forEach(([name],i)=>$('dilemma').add(new Option(name,i)));
  function leadership() {
    const [title,brief,options,action,message]=challenges[$('dilemma').selectedIndex];
    $('brief').textContent=brief;
    $('lead-result').innerHTML='<small>Your decision</small><h3>'+title+'</h3><p>Choose a response to see the likely consequence and how I would explain the decision to the team.</p>';
    $('lead-options').replaceChildren();
    options.forEach(([name,effect],i)=>{
      const button=document.createElement('button');
      button.textContent=name; pressed(button,false);
      button.onclick=()=>{
        all('#lead-options button').forEach((b,j)=>pressed(b,j===i));
        $('lead-result').innerHTML=`<small>Likely consequence</small><p>${effect}</p><h3>My approach</h3><p>${action}</p><p>${message}</p>`;
      };
      $('lead-options').append(button);
    });
  }
  $('dilemma').onchange=leadership;

  const events=[
    ['Checkout errors',1200,8,1640,'New revision returns 502s. Previous revision is healthy.','Checkout → inventory · schema mismatch after deploy','Scale the checkout pool.',0,
      ['The last working revision accepts the inventory response.','Both regions run the faulty build.','More replicas repeat the same error.','A trace points to the same deployment change.'],
      'I’d roll back the compatible revision and compare checkout completion with the baseline. Adding replicas leaves the faulty code in place.'],
    ['Regional outage',900,21,3300,'Primary ingress times out. Standby is current and the old writer is fenced.','Edge → primary · no response across zones','Route to the healthy region.',1,
      ['No recent release explains the outage.','Traffic moves to a current standby with enough capacity.','The unavailable region cannot serve new replicas.','The confirmed regional fault continues to affect customers.'],
      'I’d verify fencing and standby capacity before redirecting traffic. Then I’d check writes and reads in the new region.'],
    ['Traffic surge',2400,5,2100,'CPU at 98%. Queue depth rising. No release in progress.','Search → worker pool · queue wait 1.8 s','Roll back the application.',2,
      ['The previous revision has the same capacity limit.','The standby would inherit the same demand.','Additional workers drain the queue.','The queue keeps growing while capacity stays fixed.'],
      'I’d add workers within quota, monitor saturation and protect checkout by limiting optional work. A rollback adds risk without adding capacity.'],
    ['Conflicting signals',1500,3,790,'API reports timeouts. Some payment acknowledgments arrived late.','Payment → ledger · write outcome unknown','Fail over immediately.',3,
      ['The timeout alone does not identify a bad release.','Moving writes before checking their state risks duplicates.','Additional workers cannot confirm which writes committed.','A read-only reconciliation identifies delayed confirmations. Freeze retries until the payment owner confirms the affected IDs.'],
      'I’d pause automatic retries and reconcile writes before any failover. Finding the cause still leaves recovery and customer follow-up open.']
  ];
  const moves=all('.actions4 button');
  function commander(choice=-1) {
    const [,rpm,rate,ms,log,trace,hint,best,effects,why]=events[$('outage').selectedIndex];
    const failed=Math.round(rpm*rate/100);
    const used=failed/1000;
    const bars=[12,16,13,21,17,15,22,19,31,43,62,77,68,89,82,91].map((v,i)=>v+(i>7?rate/3:0));
    $('signals').innerHTML=`<div class="readings"><div>${rate}%<small>Errors</small></div><div>${num(ms)} ms<small>P95 latency</small></div><div>${used.toFixed(3)}%<small>Budget used / min</small></div></div>
      <svg class="spark" viewBox="0 0 360 55" preserveAspectRatio="none" role="img" aria-label="Illustrative rising error trend">
        <path d="M0 15H360M0 34H360M0 53H360" stroke="#354366"/>
        <polyline points="${bars.map((v,i)=>[i*24,54-v/2].join(',')).join(' ')}" stroke="#ffbb86" fill="none" stroke-width="2.5"/></svg>
      <p>${num(rpm)} attempts/min · ${failed} failed attempts/min. At this rate, ${num(failed*5)} attempts could fail in five minutes.</p>
      <details><summary>Budget assumption</summary><p>Assume a monthly error allowance of 100,000 failed requests. Each minute uses ${failed} of those requests. The five-minute estimate assumes unchanged traffic and error rates.</p></details>`;
    moves.forEach((b,i)=>pressed(b,i===choice));
    $('decision').innerHTML=`<small>Simulated evidence</small><p><b>Log</b> · ${log}</p><p><b>Trace</b> · ${trace}</p>
      <p><b>Sample AI suggestion</b> · ${hint}</p>`+(choice<0?
      '<h3>What would you do first?</h3><p>Pick an action. The suggestion may be wrong.</p>':
      `<h3 class="${choice===best?'ok':'warn'}">${moves[choice].textContent}</h3><p>${effects[choice]}</p><p><b>My call</b> · ${why}</p>`);
  }
  moves.forEach((b,i)=>b.onclick=()=>commander(i));
  $('outage').onchange=$('restart').onclick=()=>commander();

  // A ring denotes context of use. Every dot also has a text link.
  const rings=['Professional work','Project implementation','Exploration'];
  const groups=[
    ['Cloud',['AWS',0,'experience'],['Azure',0,'experience'],['Amazon EKS',1,projectURL('gitops_aws')]],
    ['Platform',['Kubernetes',0,'experience'],['Terraform',0,'cloud-story'],['Backstage',0,'cloud-story'],['Argo CD',0,'systems']],
    ['Programming',['Python',0,'Gurpreet-Singh-Resume.pdf'],['Go',0,'Gurpreet-Singh-Resume.pdf'],['TypeScript',1,projectURL('AmplifyrMCP')]],
    ['Observability',['Mimir',0,'experience'],['CloudWatch',0,'travel-story'],['ELK',0,'travel-story']],
    ['AI infrastructure',['Ollama routing',1,'gateway'],['MCP',1,projectURL('AmplifyrMCP')],['Approval policies',1,'work']],
    ['Security',['Policy as code',1,projectURL('IDP_Backstage')],['Tenant isolation',1,projectURL('FinOps')],['Desktop isolation',2,'ongoing']],
    ['Operating systems',['Fedora KDE',2,'ongoing'],['VM lifecycle',2,'ongoing'],['Installer recovery',2,'ongoing']]
  ];
  const colors=['#9ee7cf','#a8bdff','#ffd29d'];
  function radar(index) {
    all('#disciplines button').forEach((b,i)=>pressed(b,i===index));
    const [name,...tech]=groups[index];
    const dots=tech.map(([label,ring],i)=>{
      const angle=(i/tech.length)*2*Math.PI-1.18;
      const radius=[39,69,100][ring];
      const x=150+Math.cos(angle)*radius,y=114+Math.sin(angle)*radius;
      return `<circle cx="${x}" cy="${y}" r="11" fill="${colors[ring]}"/><text x="${x}" y="${y+4}" font-size="12" font-weight="bold" text-anchor="middle" fill="#11203c">${i+1}</text>`;
    });
    $('radial').innerHTML=`<svg viewBox="0 0 300 228" aria-hidden="true">
      <path d="M150 6V222M40 114H260M75 39L225 189M75 189L225 39" stroke="#374362"/>
      ${[100,69,39].map((r,i)=>`<circle cx="150" cy="114" r="${r}" stroke="${colors[2-i]}" stroke-opacity=".5" fill="${colors[2-i]}" fill-opacity=".04"/>`).join('')}
      <circle cx="150" cy="114" r="4" fill="#fff"/>${dots.join('')}</svg>`;
    $('radar-info').innerHTML='<h3>'+name+'</h3>';
    tech.forEach(([label,ring,target],i)=>{
      const a=document.createElement('a');
      a.innerHTML=`<b style="color:${colors[ring]}">${i+1} · ${label}</b><span>${rings[ring]} ↗</span>`;
      if (target.endsWith('.pdf')) {
        a.href=document.querySelector('.hero a[download]').href;
        a.download='Gurpreet-Singh-Resume.pdf';
      } else a.href=target.startsWith('https:')?target:'#'+target;
      $('radar-info').append(a);
    });
  }
  groups.forEach(([title],i)=>{
    const button=document.createElement('button');
    button.textContent=title;button.onclick=()=>radar(i);
    $('disciplines').append(button);
  });

  const snapshot=[["auto-agent-k8s","81d0744","2026-12-18"],["smart_llm_gateway","32b9318","2026-03-28"],["loopEngineering","6387bc4","2026-07-20"],["FinOps","d65ef75","2026-02-17"],["gitops_aws","d0515fc","2023-10-08"],["IDP_Backstage","8ec5316","2025-09-06"],["fraud-detection-mlops","33d662d","2025-08-31"],["Saints-desk","dc23b22","2026-04-16"],["AmplifyrMCP","892397a","2026-04-12"]];
  const labels=['Auto-Agent','Smart LLM Gateway','Loop Engineering','Samaira Cloud Intelligence','GitOps on AWS','Developer portal','Fraud detection','Saint’s Desk','AmplifyrMCP'];
  const cards=[
    ['auto','Auto-Agent','Local Kubernetes tests',records.auto.runs.map(r=>[r.name,r.metrics[r.id===49?1:0].join(' · ')])],
    ['gateway','Smart LLM Gateway','Mocked component check',records.gateway.stages.map(row=>[row.stage,(row.A>row.B?'A':'B')+' ranked first '+Math.max(row.A,row.B)+'/'+(row.A+row.B)])],
    ['keel','Keel','Reported integration lab',[
      ['Test alerts',records.keel.test_alerts],['Distinct incidents',records.keel.distinct_incidents],['Repairs executed',records.keel.executed_repairs]]]
  ];
  $('history').innerHTML=cards.map(([id,name,scope,rows])=>
    `<article><small>${records[id].date}</small><h3>${name}</h3><p>${scope}</p>${rows.map(([a,b])=>`<div>${a}<b>${b}</b></div>`).join('')}
      <a href="#results" class="jump" data-report="${id}">View full record ↓</a></article>`).join('');
  all('[data-report]').forEach(a=>a.onclick=()=>document.querySelector('[data-project="'+a.dataset.report+'"]').click());
  const rows=snapshot.map(([name,sha,date],i)=>{
    const row=document.createElement('div');
    const url=projectURL(name);
    row.innerHTML=`<a href="${url}">${labels[i]} ↗</a><span>Snapshot · ${date}</span><a href="${url}/commit/${sha}">${sha}</a><a href="${url}/releases">Releases ↗</a>`;
    $('repos').append(row);
    return row;
  });
  let attempted=false;
  $('sync').textContent='Saved 28 Dec 2026 · Commit dates and revisions. Refresh online for GitHub activity and releases.';
  async function readGitHub(name,subpath) {
    const abort=new AbortController();
    const timer=setTimeout(()=>abort.abort(),6000);
    try {
      const r=await fetch('https://api.github.com/repos/supersaiyane/'+name+subpath,{
        signal:abort.signal,credentials:'omit',referrerPolicy:'no-referrer'
      });
      if (!r.ok) throw Error(String(r.status));
      return await r.json();
    } finally { clearTimeout(timer); }
  }
  async function refresh() {
    if ($('refresh').disabled) return;
    attempted=true;
    $('refresh').disabled=true;
    $('sync').textContent='Checking nine public repositories on GitHub…';
    let count=0, releases=0;
    try {
      // Three at a time. Never replace pinned tests with repository statistics.
      for(let start=0;start<snapshot.length;start+=3){
        await Promise.all(snapshot.slice(start,start+3).map(async ([name],j)=>{
          const row=rows[start+j];
          const [stats,tags]=await Promise.allSettled([readGitHub(name,''),readGitHub(name,'/releases?per_page=1')]);
          if(stats.status==='fulfilled' && stats.value.pushed_at){
            const r=stats.value;
            row.children[1].textContent='Push · '+r.pushed_at.slice(0,10)+' · '+r.stargazers_count+' stars · '+r.forks_count+' forks';
            count++;
          }
          if(tags.status==='fulfilled' && Array.isArray(tags.value)){
            row.lastElementChild.textContent=tags.value.length?tags.value[0].tag_name+' ↗':'No releases';
            releases++;
          }
        }));
      }
      $('sync').textContent=(count||releases?
        'Updated activity for '+count+'/9 and releases for '+releases+'/9. Commit links stay pinned to 28 Dec 2026.':
        'GitHub unavailable. Showing saved data. Try again when online or after the GitHub rate limit resets.');
    } finally { $('refresh').disabled=false; }
  }
  $('refresh').onclick=refresh;

  function openTool(key, loadActivity=true) {
    tabs.forEach(b=>{
      const on=b.dataset.tool===key;
      pressed(b,on);
      $(b.dataset.tool).hidden=!on;
    });
    if(loadActivity && key==='centre' && !attempted && location.protocol==='https:' && typeof fetch==='function') refresh();
  }
  function route(key,scroll) {
    if(tabs.some(b=>b.dataset.tool===key)){
      openTool(key);
      if(scroll) $('explore').scrollIntoView();
    } else if(['travel-story','cloud-story','bank-story'].includes(key)) {
      $(key).open=true;
      if(scroll) $(key).scrollIntoView();
    }
  }
  tabs.forEach(b=>b.onclick=()=>openTool(b.dataset.tool));
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href^="#"]');
    if(!a) return;
    const key=a.hash.slice(1);
    if (key==='explore') openTool(tabs.find(t=>t.getAttribute('aria-pressed')==='true').dataset.tool);
    route(key,false);
  });
  window.addEventListener('hashchange',()=>route(location.hash.slice(1),true));
  $('audience').onchange=personalize;
  design();leadership();commander();radar(0);
  $('explore').hidden=false;
  $('perspective').hidden=false;
  personalize();
  route(location.hash.slice(1),true);
})();
