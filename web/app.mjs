import {ballots} from './ballots.mjs'
import {search,counts,status,present,month,iso,runs} from './model.mjs'
const $=id=>document.getElementById(id),fmt=n=>n.toLocaleString('en-CA')
const element=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n}
const get=async name=>{const r=await fetch('./data/'+name+'.json');if(!r.ok)throw Error(name);return r.json()}
const link=(label,url)=>{const a=element('a',label);a.href=url;return a}
const pretty=d=>new Date(iso(d)+'T00:00Z').toLocaleDateString('en-CA',{month:'short',year:'numeric',day:'numeric',timeZone:'UTC'})
function setup({rows,source,dates},cfg,record){
 const since=month(dates[0]),span=month(dates.at(-1))-since+1
 const src=i=>source+dates[i],dateLink=i=>link(pretty(dates[i])+' ↗',src(i))
 const at=$('at'),g=$('graph'),q=$('q'),params=()=>new URLSearchParams(location.hash.slice(1))
 let a,b,series,found,filtered,focus,limit
 for(const id of ['start','end']) dates.forEach(d=>$(id).add(new Option(pretty(d),d)))
 at.max=dates.length-1
 for(const [name,value] of Object.entries(cfg.examples)){
  const button=element('button',name)
  button.onclick=()=>{q.value=value;reset()};$('picks').append(button)
 }
 $('coverage').textContent=fmt(rows.length)+' names across '+dates.length+' directories from '+pretty(dates[0])+' to '+pretty(dates.at(-1))+'. No snapshots here between July 2014 and July 2021. Missing months stay blank and split listing runs.'
 const bars=dates.map((d,i)=>{
  const bar=element('i','');bar.style.left=(month(d)-since)*100/span+'%';bar.style.width=100/span+'%'
  g.append(bar);return bar
 })
 for(let i=1;i<dates.length;i++){
  const start=month(dates[i-1])+1,len=month(dates[i])-start
  if(len<=0)continue
  const gap=element('span',len>36?'No lists':'')
  gap.style.left=(start-since)*100/span+'%';gap.style.width=len*100/span+'%';g.append(gap)
 }
 $('first').textContent=pretty(dates[0]);$('last').textContent=pretty(dates.at(-1))
 function inspect(i){
  at.value=i
  bars.forEach((v,j)=>v.classList.toggle('current',i===j))
  $('point').href=src(i);$('point').textContent=pretty(dates[i])+' · '+fmt(series[i])+' listed ↗'
  $('makeStart').disabled=i>=b;$('makeEnd').disabled=i<=a
  at.setAttribute('aria-valuetext',$('point').textContent)
 }
 at.oninput=()=>inspect(+at.value)
 g.onclick=e=>{
  const x=(e.clientX-g.getBoundingClientRect().left)*span/g.clientWidth+since
  const i=dates.findIndex(d=>month(d)===Math.floor(x));if(i>=0)inspect(i)
 }
 $('makeStart').onclick=()=>{if(+at.value<b){$('start').selectedIndex=+at.value;render()}}
 $('makeEnd').onclick=()=>{if(+at.value>a){$('end').selectedIndex=+at.value;render()}}
 function show(row){
  $('detail').hidden=!row;if(!row)return
  focus=row[0];$('group').textContent=focus
  $('history').replaceChildren()
  for(const [l,r] of runs(row[1],dates)){
   const p=element('p','Listed · ');p.append(dateLink(l));if(r!==l)p.append(' through ',dateLink(r))
   p.append(' · '+(r-l+1)+' list'+(r===l?'':'s'));$('history').append(p)
  }
  $('link').href='#'+new URLSearchParams({group:focus,from:dates[a],to:dates[b]})
  document.querySelectorAll('#list button').forEach(n=>n.setAttribute('aria-pressed',n.firstChild.textContent===focus))
 }
 function table(){
  const mode=$('filter').value
  filtered=found.filter(([,edges])=>mode==='all'||mode===status(edges,a,b))
  $('result').textContent=fmt(filtered.length)+' matching name'+(filtered.length===1?'':'s')
  $('list').replaceChildren()
  for(const row of filtered.slice(0,limit)){
   const button=element('button','')
   button.append(element('span',row[0]))
   for(const i of [a,b])button.append(element('span',present(row[1],i)?'Listed':'Absent'))
   button.onclick=()=>{show(row);$('detail').scrollIntoView({block:'nearest'})}
   $('list').append(button)
  }
  $('more').hidden=limit>=filtered.length;$('csv').disabled=!filtered.length
  if(!filtered.length)$('list').append(element('p','No matches. Try a shorter name or select Any snapshot.'))
  show(filtered.find(r=>r[0]===focus)||filtered[0])
 }
 const votes=ballots(record,rows,name=>{
  q.value=name;reset();$('scope').scrollIntoView({block:'start'})
 })
 function render(){
  a=$('start').selectedIndex;b=$('end').selectedIndex
  for(const [id,val] of [['start',b],['end',a]])Array.from($(id).options).forEach((o,i)=>o.disabled=id==='start'?i>=val:i<=val)
  found=search(rows,q.value);series=counts(found,dates.length);limit=cfg.limit
  $('label').textContent=q.value.trim()||'All eight hierarchies'
  $('size').textContent=fmt(found.length)+' names across all dates'
  $('legend').replaceChildren(element('span','Select a name'),dateLink(a),dateLink(b))
  const high=Math.max(1,...series)
  bars.forEach((v,i)=>{v.style.height=series[i]*100/high+'%';v.title=pretty(dates[i])+' · '+series[i];v.classList.toggle('mark',i===a||i===b)})
  $('metrics').replaceChildren()
  for(const [label,n] of [[pretty(dates[a]),series[a]],[pretty(dates[b]),series[b]],['First only',found.filter(r=>status(r[1],a,b)==='onlyA').length],['Second only',found.filter(r=>status(r[1],a,b)==='onlyB').length]]){
   const el=element('div',label);el.append(element('strong',fmt(n)));$('metrics').append(el)
  }
  inspect(b);table();votes.dates(a,b)
 }
 function reset(){focus='';$('filter').value='all';render()}
 function init(){
  if(location.hash==='#ballots'){$('ballots').scrollIntoView();if(series)return}
  const u=params(),l=dates.indexOf(u.get('from')),r=dates.indexOf(u.get('to'))
  $('start').value=l>=0&&l<r?dates[l]:cfg.start
  $('end').value=l>=0&&l<r?dates[r]:cfg.end
  q.value=u.get('group')||Object.values(cfg.examples)[0];reset();votes.select(u.get('vote'))
 }
 $('start').onchange=$('end').onchange=render;q.oninput=reset
 $('filter').onchange=()=>{limit=cfg.limit;table()}
 $('more').onclick=()=>{limit+=cfg.limit;table()}
 $('csv').onclick=()=>{
  const data=[['group',iso(dates[a]),iso(dates[b])],...filtered.map(([n,e])=>[n,+present(e,a),+present(e,b)])]
  const href=URL.createObjectURL(new Blob([data.map(row=>row.join(',')).join('\r\n')],{type:'text/csv'}))
  const download=link('',href);download.download='usenet-'+dates[a]+'-'+dates[b]+'.csv';download.click();setTimeout(()=>URL.revokeObjectURL(href),2000)
 }
 window.addEventListener('hashchange',init);init()
}
Promise.all([get('groups'),get('settings'),get('ballots')]).then(v=>setup(...v)).catch(e=>{$('error').textContent='Unable to open the directories. Reload to try again.';console.error(e)})
