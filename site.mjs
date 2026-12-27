import {inspectWheels,shortHit,names} from './radbild.mjs'
const $=id=>document.getElementById(id)
const text=(id,value)=>$(id).textContent=value

async function load(id,file,note,init){
  const buttons=Array.from($(id).querySelectorAll('button'))
  buttons.forEach(b=>b.disabled=true)
  try {
    const response=await fetch(file)
    if(!response.ok)throw Error('Missing trace')
    const render=init(await response.json())
    function pick(i){
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
      render(i)
    }
    buttons.forEach((b,i)=>{b.disabled=false;b.onclick=()=>pick(i)})
    pick(buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true'))
  } catch {
    text(note,'Die Aufzeichnung fehlt. Lade die Seite neu oder öffne das Projekt über den Link.')
    buttons.forEach(b=>b.disabled=true)
    if(id==='road')$('seek').disabled=true
  }
}

load('road','hipkendahl.json','roadnote',({traces})=>{
  let side=0
  const hits=f=>f.hits.filter(h=>h.hit!==null).length
  function draw(){
    const t=Number($('seek').value)
    const {track,frames,s}=traces[side]
    const f=frames[t]
    $('strips').replaceChildren(...names.map((name,wheel)=>{
      const row=document.createElement('div'),band=document.createElement('span')
      const status=document.createElement('b')
      status.dataset.hit=f.hits[wheel].hit!==null
      status.textContent=f.hits[wheel].hit===null?'Fehlt':'Kontakt'
      band.className='band'
      band.setAttribute('aria-hidden','true')
      frames.forEach((frame,i)=>{
        const mark=document.createElement('i')
        mark.classList.toggle('gap',frame.hits[wheel].hit===null)
        mark.classList.toggle('now',i===t)
        band.append(mark)
      })
      row.append(name,band,status)
      return row
    }))
    const pair=[traces[0].frames[t],traces[side===2?2:1].frames[t]]
    inspectWheels($('car'),track,pair,side===0?0:1,1)
    const label='Vorne rechts · '+shortHit(f.hits[1])
    $('car').setAttribute('aria-label',label)
    text('contacts',hits(f)+' von 4 Rädern')
    text('position',s.toFixed(2).replace('.',',')+' m am Start')
    text('time',Math.round(t*1000/120)+' ms')
    $('seek').setAttribute('aria-valuetext',$('time').textContent+' · '+label)
  }
  $('seek').oninput=draw
  new ResizeObserver(draw).observe($('car'))
  document.fonts.ready.then(draw)
  return i=>{
    side=i
    $('physics').href='https://onur160903.github.io/WupperMap/physik.html?way=35111852'+(side===2?'&same=1':'')
    const n=traces[i].frames.reduce((n,f)=>n+hits(f),0)
    const explanation=[
      'Zieh den Regler nach rechts. Helle Lücken zeigen, wann ein Rad den Boden verliert.',
      'Neue Kurve auf der eigenen Fahrlinie. Der Wagen startet 1,61 m versetzt.',
      'Neue Kurve mit dem alten Start. Zuerst verfehlen beide Vorderräder die Straße.'
    ]
    text('roadnote',n+' von 124 Treffern. '+explanation[i])
    draw()
  }
})
const time=ms=>(ms/1000).toFixed(3).replace('.',',')+' s'
load('restore','service.json','recovery',reports=>i=>{
  const id=['current','stale','missing'][i]
  const {before,after,matched,files,ok}=reports[id]
  text('lap',time(before.best_ms['04']))
  text('record',after?time(after.best_ms['04']):'Blockiert')
  $('record').dataset.good=ok
  text('recovery',matched+' von '+files+' Dateien stimmen. '+(ok?'Die Bestzeit bleibt erhalten.':after?
    'Die gesicherte Version ist älter als die letzte Runde.':'Die Straße fehlt. Der Dienst kann nicht starten.'))
  $('try').href='https://onur160903.github.io/RestoreLab/?lang=de&run='+id+'#service'
})
load('pocket','pocket.json','delivery',({sent,steps})=>i=>{
  const step=steps[i]
  text('sent',sent)
  text('draft',step.draft)
  text('delivery',step.blocked?'Die Zustellung ist unklar. Ein zweiter Sendeversuch wird blockiert.':
    step.accepted?'Die erste Nachricht ist bestätigt. Der neue Entwurf bleibt erhalten.':
    'Die Nachricht ist unterwegs. Die Eingabe bleibt bis zur Bestätigung stehen.')
})

import './spur.mjs'
