import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {counts,runs,status,search} from '../web/model.mjs'
const {dates,rows}=JSON.parse(fs.readFileSync('web/data/groups.json'))
test('A missing period breaks a listing run and absence is reversible',()=>{
 assert.deepEqual(runs([0],['20200101','20200301']),[[0,0],[1,1]])
 assert.deepEqual(counts([['new.group',[0,1,2]]],4),[1,0,1,1])
 assert.equal(status([0,1,2],0,2),'both')
})
test('Quake query excludes Earthquakes and Quaker discussions',()=>{
 const names=search(rows,'rec.games.computer.QUAKE.')
 assert.deepEqual(['20021016','20041215','20110415','20110515','20261215'].map(d=>counts(names,dates.length)[dates.indexOf(d)]),[6,5,5,2,2])
})
import {tally} from '../web/model.mjs'
test('both tests are required, including the exact boundary',()=>{
 assert.equal(tally(200,100).won,true)
 assert.equal(tally(199,100).won,false)
 assert.equal(tally(112,16).extra,4)
 assert.equal(tally(271,138).extra,5)
 assert.equal(tally(63,16).extra,53)
})
test('reported results and simulation agree on all archived tallies',()=>{
 const {rows}=JSON.parse(fs.readFileSync('web/data/ballots.json'))
 assert.ok(rows.length>=300)
 assert.equal(new Set(rows.map(r=>r[0]+'~'+r[1])).size,rows.length)
 for(const [date,name,yes,no,passed,key] of rows){
  assert.equal(tally(yes,no).won,passed,name)
  assert.match(date,/^\d{4}-\d{2}-\d{2}$/)
  for(const label of [name,key])assert.match(label,/^(comp|sci|misc|rec)\.[a-z0-9._+-]+$/i)
 }
 assert.deepEqual(rows.filter(r=>r[1]==='rec.games.computer.everquest').map(r=>r.slice(2,5)),[[63,16,false],[163,31,true]])
})
