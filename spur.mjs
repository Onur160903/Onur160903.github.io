import {names} from './radbild.mjs'

const lab='https://onur160903.github.io/WupperMap/fahrwerk.html'
const offset=cm=>cm===0?'Mitte':Math.abs(cm)+' cm '+(cm>0?'rechts':'links')
export function unpack({lines,hz,vehicle}){
  if(hz!==120||vehicle!=='sport'||!Array.isArray(lines)||lines.length!==21)throw Error('Ungültiger Versuch.')
  return lines.map(({cm,miss},i)=>{
    if(cm!==10*i-100||typeof miss!=='string'||!/^[0-9a-f]{31}$/.test(miss))throw Error('Unvollständige Messung.')
    const ticks=Array.from(miss,ch=>parseInt(ch,16))
    const wheels=names.map((name,wheel)=>{
      const hits=ticks.map(mask=>(mask&(1<<wheel))===0)
      return {name,hits,count:hits.filter(Boolean).length}
    })
    const hits=wheels.reduce((sum,w)=>sum+w.count,0)
    return {cm,wheels,hits,missing:124-hits}
  })
}

export function link(data,cm){
  const params=new URLSearchParams({way:data.way,v:data.v,vehicle:data.vehicle,limit:data.limit,
    weather:data.wet?'wet':'dry',dx:cm,xray:1})
  return lab+'?'+params
}

const el=(tag,content)=>{
  const e=document.createElement(tag)
  if(content!=null)e.textContent=content
  return e
}
function show(root,data){
  const lines=unpack(data)
  const clean=lines.filter(line=>!line.missing)
  const max=Math.max(1,...lines.map(line=>line.missing))
  root.innerHTML=`
    <div class="spur-copy">
      <small>Hipkendahl / Sportwagen / 250 ms</small>
      <h3 id="spur-title">Was ändern zehn Zentimeter?</h3>
      <p class="spur-intro"></p>
      <div class="spur-rows" aria-label="Treffer an den vier Rädern"></div>
      <a class="ext" id="spur-link">Diese Fahrlinie im Labor öffnen</a>
    </div>
    <div class="spur-plot">
      <label for="spur-range">Startposition <output for="spur-range" id="spur-offset"></output></label>
      <div class="spur-bars" aria-hidden="true"></div>
      <input id="spur-range" type="range" min="-100" max="100" step="10" value="60" aria-describedby="spur-note">
      <div class="spur-axis" aria-hidden="true"><span>1 m links</span><span>Mitte</span><span>1 m rechts</span></div>
      <p id="spur-note"></p>
      <p id="spur-count" aria-live="polite"></p>
    </div>`
  root.setAttribute('aria-labelledby','spur-title')
  const find=s=>root.querySelector(s)
  find('.spur-intro').textContent='Auf der neuen Kurve trifft der Sportwagen bei '+clean.length+
    ' von 21 Startpositionen mit allen Rädern durchgehend die Fahrbahn. Verschiebe den Start und beobachte das linke Vorderrad.'
  find('#spur-note').textContent='Die Balken zeigen, wie viele von 124 Radproben fehlen. Jede Position liegt 10 cm neben der nächsten.'
  const chart=find('.spur-bars'),slider=find('#spur-range')
  const bars=lines.map(({cm,missing})=>{
    const col=el('div'),bar=el('i')
    col.dataset.full=String(missing===0)
    col.title=offset(cm)+' · '+missing+' von 124 fehlen'
    bar.style.height=100*missing/max+'%'
    col.append(el('span',missing),bar)
    chart.append(col)
    return col
  })
  function update(){
    const pos=Number(slider.value)/10+10
    const {cm,wheels,hits,missing}=lines[pos]
    bars.forEach((bar,i)=>bar.toggleAttribute('data-selected',pos===i))
    find('#spur-offset').textContent=offset(cm)
    slider.setAttribute('aria-valuetext',offset(cm)+', '+hits+' von 124 Treffern')
    find('#spur-link').href=link(data,cm)
    find('.spur-rows').replaceChildren(...wheels.map(({name,hits,count})=>{
      const row=el('div'),strip=el('span')
      strip.setAttribute('aria-hidden','true')
      hits.forEach(hit=>{
        const dot=el('i')
        if(!hit)dot.className='spur-miss'
        strip.append(dot)
      })
      const score=el('b',count+' / 31')
      if(count!==31)score.className='spur-miss'
      row.append(el('span',name),strip,score)
      return row
    }))
    const note=find('#spur-count')
    let verdict='Alle vier Räder treffen die Straße im Kurzversuch. Ob das bis zum Ziel hält, zeigt die Durchfahrt im Labor.'
    if(missing){
      const next=clean.find(line=>line.cm>cm)
      verdict='Vorne links fehlen '+missing+' Treffer.'
      if(next)verdict+=' Für vollen Kontakt verschiebe den Start um '+(next.cm-cm)+' cm nach rechts.'
    }
    note.replaceChildren(el('strong',hits+' von 124 Treffern. '),verdict)
  }
  slider.oninput=update
  function select(e){
    const box=chart.getBoundingClientRect()
    const index=Math.max(0,Math.min(20,Math.floor(21*(e.clientX-box.left)/box.width)))
    if(+slider.value!==lines[index].cm){slider.value=lines[index].cm;update()}
  }
  chart.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    chart.setPointerCapture(e.pointerId)
    slider.focus({preventScroll:true})
    select(e)
  }
  chart.onpointermove=e=>{if(chart.hasPointerCapture(e.pointerId))select(e)}
  update()
}

async function start(root){
  try{
    const response=await fetch(new URL('./spur.json',import.meta.url))
    if(!response.ok)throw Error('Messreihe fehlt.')
    show(root,await response.json())
  }catch{
    const a=el('a','Sportwagen im Fahrwerklabor öffnen')
    a.href=lab+'?vehicle=sport&dx=60&xray=1'
    root.replaceChildren(el('p','Die 21 Startpositionen konnten hier nicht geladen werden.'),a)
  }
}
if(typeof document!=='undefined'){
  const root=document.getElementById('spur')
  if(root)start(root)
}
