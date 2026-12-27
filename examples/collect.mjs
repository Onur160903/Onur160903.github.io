// Build the static demos from adjacent WupperMap and RestoreLab checkouts.
import {readFileSync as read, writeFileSync as write} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {decode} from '../../WupperMap/network.mjs'
import {comparison} from '../../WupperMap/fahrphysik.mjs'
import {credit} from '../../WupperMap/draft.mjs'

const source=f=>read(new URL('../../WupperMap/city/'+f,import.meta.url))
const meta=JSON.parse(source('manifest.json'))
const load=k=>JSON.parse(gunzipSync(Buffer.concat(meta.packs[k].map(source))))
const net={...load('net'),meta,blocks:load('blocks'),ground:decode(load('ground'))}
const driver=comparison(net)
const fixed=comparison(net,{same:true})
function trace({drives,pair,runs},i){
  const {triangles,route,edges}=drives[i].track
  const {s,steer}=pair[i]
  const [ox,oy]=route[0]
  // Keep contiguous road samples around the camera for the small preview.
  const indexes=route.map((p,j)=>Math.abs(p[3]-s)<40?j:-1).filter(j=>j>=0)
  const crop=line=>line.slice(Math.max(0,indexes[0]-1),indexes.at(-1)+2)
  const near=([x,y])=>Math.hypot(x-pair[i].x,y-pair[i].y)<42
  const track={triangles:triangles.filter(face=>face.some(near)),route:crop(route),edges:crop(edges)}
  const frames=runs[i].map(f=>({
    x:f.x+ox,y:f.y+oy,yaw:f.yaw,steer,
    hits:f.hits.map(h=>({x:h.x+ox,y:h.y+oy,code:h.height===null?'MISS':null,hit:h.height}))
  }))
  return {s,track,frames}
}
const road={way:35111852,credit,license:'ODbL-1.0',traces:[trace(driver,0),trace(driver,1),trace(fixed,1)]}
function emit(file,data){
  if(process.argv.includes('--check')){
    if(!read(file).equals(Buffer.from(data)))throw Error('Different from source: '+file)
  }else write(file,data)
}
emit('hipkendahl.json',JSON.stringify(road,(_,v)=>typeof v==='number'?+v.toFixed(7):v)+'\n')
for(const name of ['radbild.mjs','archivo.woff2','OFL-archivo.txt','ibm-plex-mono.woff2','OFL-ibm-plex-mono.txt']){
  const data=read('../WupperMap/'+name)
  emit(name,name.endsWith('woff2')?data:data.toString().replaceAll('\r\n','\n').replace(/[ \t]+$/gm,''))
}
emit('service.json',read('../RestoreLab/docs/samples/service.json','utf8').replaceAll('\r\n','\n'))
