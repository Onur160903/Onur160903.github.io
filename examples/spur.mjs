// Recompute the transverse Sportwagen sweep in a neighbouring WupperMap checkout.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {decode} from '../../WupperMap/network.mjs'
import {credit} from '../../WupperMap/draft.mjs'
import {profile,street,scan} from '../../WupperMap/fahrwerk-core.mjs'

const read=f=>readFileSync(new URL('../../WupperMap/city/'+f,import.meta.url))
const meta=JSON.parse(read('manifest.json'))
const load=key=>JSON.parse(gunzipSync(Buffer.concat(meta.packs[key].map(read))))
const net={...load('net'),meta,blocks:load('blocks'),ground:decode(load('ground'))}
const options={way:35111852,v:'opening',limit:30,wet:false}
const road=street(net,options)
const p=profile('sport')
const {frames}=scan(road,p)
const data={...options,vehicle:p.key,credit,license:'ODbL-1.0',station:Number(road.start.s.toFixed(2)),hz:120,
  // Each tick uses four bits, from front left (bit 0) to rear right (bit 3).
  lines:frames.map(f=>({cm:Math.round(f.dx*100),miss:f.run.map(sample=>
    sample.hits.reduce((bits,h,i)=>bits|(h.height===null?1<<i:0),0).toString(16)).join('')}))}
const target=new URL('../spur.json',import.meta.url)
const json=JSON.stringify(data)+'\n'
if(process.argv.includes('--check')){
  if(readFileSync(target,'utf8').replaceAll('\r\n','\n')!==json)throw Error('spur.json differs from the measured data.')
  console.log('Hipkendahl: 21 starts × 31 ticks × 4 wheels verified.')
}else writeFileSync(target,json)
