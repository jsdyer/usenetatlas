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
