import {present,tally} from './model.mjs'
const $=id=>document.getElementById(id)
const el=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n}
const num=n=>n.toLocaleString('en-CA')
const slug=k=>k[0]+'~'+k[1]
const fmt=d=>new Date(d+'T00:00Z').toLocaleDateString('en-CA',{dateStyle:'medium',timeZone:'UTC'})
export function ballots({rows,base},groups,trace){
 const byName=new Map(groups), box=$('ballotList'), q=$('ballotQuery'), order=$('ballotOrder')
 let first,last,active,shown
 $('ballotCoverage').textContent=num(rows.length)+' selected results · '+rows[0][0].slice(0,4)+'–'+rows.at(-1)[0].slice(0,4)
 function detail(row){
  active=row
  $('vote').hidden=!row
  if(!row)return
  const [date,name,yes,no,passed,source]=row
  const actual=tally(yes,no)
  $('motion').textContent=name
  $('verdict').textContent=fmt(date)+' · '+(passed?'Passed':'Failed')
  $('official').href=base+source.split('.')[0]+'/'+encodeURIComponent(source)
  $('voteLink').href='#'+new URLSearchParams({vote:slug(row)})
  const edges=byName.get(name)
  $('observe').hidden=!edges
  $('observation').textContent=edges?'In the two lists above · '+[first,last].map(i=>present(edges,i)?'Listed':'Absent').join(' → '):'This name never appears in the available directory snapshots.'
  $('observe').onclick=()=>trace(name)
  $('real').textContent=num(yes)+' yes · '+num(no)+' no · '+actual.share.toFixed(1)+'% yes'
  $('why').textContent=passed?'Both thresholds met.':(yes<2*no?'Less than two thirds voted yes. ':'')+(actual.margin<100?'The yes votes needed a lead of 100. ':'')+num(actual.extra)+' more yes '+(actual.extra===1?'vote':'votes')+' would have changed the result with no votes held fixed.'
  const slider=$('extra')
  slider.min=-yes;slider.max=Math.max(100,actual.extra+10)
  function model(value){
   slider.value=value
   const y=yes+value,trial=tally(y,no)
   const share=Number.isFinite(trial.share)?trial.share:0
   $('votesBar').style.width=share+'%'
   $('barText').textContent=num(y)+' yes · '+num(no)+' no · '+(y+no?share.toFixed(1)+'% yes':'no votes')
   $('trial').textContent=(value>0?'+':'')+num(value)+' yes · '+(trial.won?'Pass':'Fail')
   $('rule1').textContent=(y+no&&y>=no*2?'✓ ':'× ')+'Two thirds yes'
   $('rule2').textContent=(trial.margin>=100?'✓ ':'× ')+'Lead of 100 ('+num(trial.margin)+')'
   slider.setAttribute('aria-valuetext',$('trial').textContent)
  }
  slider.oninput=()=>model(+slider.value)
  $('minimum').onclick=()=>model(Math.max(2*no,no+100)-yes)
  $('actual').onclick=()=>model(0)
  model(0)
  for(const b of box.children)b.setAttribute('aria-pressed',String(b.dataset.key===slug(row)))
  const others=rows.filter(r=>r!==row&&r[1]===name)
  $('again').replaceChildren(...others.map(r=>{
   const btn=el('button','Same name · '+fmt(r[0])+' · '+(r[4]?'passed':'failed'))
   btn.onclick=()=>{q.value=name;order.value='date';draw(r)}
   return btn
  }))
 }
 function draw(selected){
  const query=q.value.trim().toLowerCase()
  shown=rows.filter(r=>r[1].toLowerCase().includes(query)&&(order.value!=='close'||!r[4]))
  if(order.value==='close')shown.sort((a,b)=>tally(a[2],a[3]).extra-tally(b[2],b[3]).extra)
  if(order.value==='size')shown.sort((a,b)=>b[2]+b[3]-a[2]-a[3])
  box.replaceChildren()
  for(const row of shown){
   const b=el('button','')
   b.append(el('b',row[1]),el('span',fmt(row[0])+' · '+(row[4]?'Passed':'Failed')+' · '+row[2]+'–'+row[3]))
   b.dataset.key=slug(row)
   b.onclick=()=>{detail(row);if(innerWidth<=740)$('vote').scrollIntoView({block:'nearest'})}
   box.append(b)
  }
  $('matches').textContent=shown.length?num(shown.length)+' results':'No results. Try a different filter or show all votes.'
  detail(shown.includes(selected)?selected:shown[0])
  box.scrollTop=0
  const picked=box.querySelector('[aria-pressed=true]')
  if(picked)box.scrollTop= picked.offsetTop-box.offsetTop
 }
 q.oninput=order.onchange=()=>draw()
 for(const [label,query,sort] of [['Quake','rec.games.computer.quake'],['EverQuest','everquest'],['Linux','comp.os.linux'],['Near misses','','close'],['All votes','']]){
  const btn=el('button',label)
  btn.onclick=()=>{q.value=query;order.value=sort||'date';draw()}
  $('votePicks').append(btn)
 }
 return {
  dates:(a,b)=>{first=a;last=b;if(active)detail(active)},
  select:token=>{
   const r=rows.find(row=>slug(row)===token)
   q.value=r?r[1]:'rec.games.computer.quake'
   order.value='date';draw(r)
   if(r)$('ballots').scrollIntoView({block:'start'})
  }
 }
}
