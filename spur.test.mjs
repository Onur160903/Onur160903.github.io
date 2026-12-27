import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {unpack,link} from './spur.mjs'

const data=JSON.parse(readFileSync(new URL('./spur.json',import.meta.url)))
test('21 starts, all 2604 recorded wheel probes and their timing',()=>{
  const rows=unpack(data)
  assert.equal(data.way,35111852)
  assert.equal(data.v,'opening')
  assert.equal(data.station,457.04)
  assert.equal(data.license,'ODbL-1.0')
  assert.match(data.credit,/OpenStreetMap.*Geobasis NRW/)
  assert.equal(rows.length,21)
  assert.deepEqual(rows.map(r=>r.missing),[15,14,14,14,14,14,13,12,11,10,9,8,7,7,6,5,3,0,0,0,0])
  for(const [i,row] of rows.entries()){
    assert.equal(row.cm,i*10-100)
    assert.equal(row.wheels.length,4)
    for(const [w,wheel] of row.wheels.entries()){
      assert.equal(wheel.hits.length,31)
      assert.equal(wheel.count,w===0?31-row.missing:31)
      assert.ok(wheel.hits.every((hit,tick)=>hit===(w!==0||tick>=row.missing)))
    }
  }
  assert.equal(rows[16].hits,121)
  assert.equal(rows[17].hits,124)
})
test('links preserve every selected offset for the 120 Hz experiment',()=>{
  for(const {cm} of data.lines){
    const url=new URL(link(data,cm))
    assert.equal(url.origin,'https://onur160903.github.io')
    assert.equal(url.pathname,'/WupperMap/fahrwerk.html')
    assert.deepEqual(Object.fromEntries(url.searchParams),{
      way:'35111852',v:'opening',vehicle:'sport',limit:'30',weather:'dry',dx:String(cm),xray:'1'
    })
  }
})
test('a truncated measurement never becomes a reported success',()=>{
  for(const invalid of [{lines:[]},{hz:30},{vehicle:'compact'},
    {lines:[{cm:-100,miss:'0'},...data.lines.slice(1)]}])
    assert.throws(()=>unpack({...data,...invalid}))
})
