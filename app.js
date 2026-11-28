const $ = id => document.getElementById(id);
const icons = {
  play:'<path d="m8 5 12 7-12 7z"/>', pause:'<path d="M9 5v14m6-14v14"/>',
  undo:'<path d="M9 5 4 10l5 5M4 10h10a5 5 0 0 1 5 5v3"/>',
  redo:'<path d="m15 5 5 5-5 5m5-5H10a5 5 0 0 0-5 5v3"/>',
  shuffle:'<path d="M3 7h3c5 0 7 10 12 10h3m-4-4 4 4-4 4M3 17h3c1.6 0 2.8-1 4-2.6M14 9c1.2-1.3 2.3-2 4-2h3m-4-4 4 4-4 4"/>',
  fullscreen:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  immersive:'<path d="M3 12s3.4-6 9-6 9 6 9 6-3.4 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.4"/>',
  panel:'<rect x="3" y="5" width="18" height="14"/><path d="M15 5v14"/>',
  close:'<path d="m7 7 10 10M17 7 7 17"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>',
  reset:'<path d="M5 9a7 7 0 1 1 0 6M5 4v5h5"/>',
  export:'<path d="M12 3v12m-4-4 4 4 4-4M4 15v5h16v-5"/>',
  form:'<path d="M3 16c2-6 4-7 6-4s4 5 6 1 4-6 6-6M3 20c2-6 4-7 6-4s4 5 6 1 4-6 6-6"/>',
  stroke:'<path d="M4 6h16M4 12h4m4 0h4m4 0h.1M4 18h.1m5.9 0h.1m5.9 0h.1"/>',
  color:'<circle cx="12" cy="12" r="8"/><path d="M12 4v16"/>',
  appearance:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  motion:'<path d="M3 8h12m-5 8h11m-9-11 4 3-4 3m5 2 4 3-4 3"/>',
  glitch:'<path d="M3 6h11m3 0h4M6 12h15M3 18h6m3 0h7"/>',
  interaction:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>'
};
const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;
const palettes = [
  ['Iridescent',['#a89ab8','#b4a6c6','#c0a6b8','#b9ad9d','#a6bdb8','#a3bac7','#aba5c1']],
  ['Heatmap',['#9a3fff','#fe3585','#ff7244','#ffe68a','#ddff8f','#49eabb','#5698ff']],
  ['Ultraviolet',['#432adb','#7b4aff','#b997ff','#fe93e8','#b7e6ff']],
  ['Toxic',['#218d4c','#70ff78','#d9ff5d','#fff6c3','#36b986']],
  ['Ember',['#781a3d','#f52e6d','#fa5133','#fba44b','#ffeab1']],
  ['Glacier',['#414ad9','#38c7e0','#94f3e5','#d4f8ff','#4679e0']],
  ['Monochrome',['#82827b','#aaa9a3','#dddcd5','#fffcf1']]
];
const makeStops=colors=>colors.map((color,i)=>({color,position:Math.round(i*100/(colors.length-1))}));
const previousDefaults = {
  form:0, scale:118, complexity:52, stroke:0, thickness:20, spacing:53, roughness:10,
  stops:makeStops(palettes[1][1]), gradientDirection:8, gradientAnimation:32, background:'#100b12',
  brightness:107, contrast:114, opacity:95, glow:21,
  speed:42, direction:16, flow:47, frequency:52, turbulence:37,
  rgb:22, pixel:20, fragmentation:12, scanlines:11, glitch:27,
  interaction:0, radius:23, intensity:59
};
const defaults = {
  ...previousDefaults,
  complexity:42, thickness:13, spacing:60, roughness:0,
  stops:makeStops(palettes[0][1]), gradientDirection:22, gradientAnimation:16, background:'#141417',
  brightness:88, contrast:94, opacity:85, glow:8,
  speed:20, direction:16, flow:29, frequency:40, turbulence:20,
  rgb:12, pixel:11, fragmentation:0, scanlines:0, glitch:13
};
const schema = [
  ['Form','form', [['pick','form',['Organic','Geometric','Fluid','Fragmented']],['Scale','scale',45,240],['Complexity','complexity',0,100]]],
  ['Stroke','stroke',[['pick','stroke',['Solid','Dotted','Dashed','Double','Broken','Particles']],['Thickness','thickness',3,65],['Line spacing','spacing',0,100],['Roughness','roughness',0,100]]],
  ['Colour','color',[['palette'],['Gradient direction','gradientDirection',0,360,'°'],['Gradient animation','gradientAnimation',0,100],['background']]],
  ['Appearance','appearance',[['Brightness','brightness',0,180],['Contrast','contrast',0,180],['Opacity','opacity',0,100],['Glow','glow',0,100]]],
  ['Motion','motion',[['Speed','speed',0,150],['Direction','direction',0,360,'°'],['Flow','flow',0,100],['Frequency','frequency',0,100],['Turbulence','turbulence',0,100]]],
  ['Glitch','glitch',[['RGB split','rgb',0,100],['Pixel displacement','pixel',0,100],['Fragmentation','fragmentation',0,100],['Scanlines','scanlines',0,100],['Glitch intensity','glitch',0,100]]],
  ['Interaction','interaction',[['pick','interaction',['Bulge','Pinch','Ripple','Twist']],['Interaction radius','radius',5,55],['Interaction intensity','intensity',0,100]]]
];
const storageKey='misform.settings.v2';
const legacyKey='misform.settings.v1';
const prefs=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-width:700px)');
const validColor=value=>typeof value==='string' && /^#[0-9a-f]{6}$/i.test(value);
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const duplicate=value=>JSON.parse(JSON.stringify(value));
function restore(){
  const result=duplicate(defaults);
  try{
    const current=localStorage.getItem(storageKey);
    const saved=JSON.parse(current ?? localStorage.getItem(legacyKey));
    if(!saved)return result;
    if(!current){
      // Carry forward deliberate edits while adopting the revised stock settings.
      for(const [key,value] of Object.entries(previousDefaults)){
        if(JSON.stringify(saved[key])===JSON.stringify(value))delete saved[key];
      }
    }
    for(const [, ,controls] of schema)for(const [label,key,min,max] of controls){
      if(label==='pick' && Number.isInteger(saved[key]))result[key]=clamp(saved[key],0,min.length-1);
      else if(typeof min==='number' && Number.isFinite(saved[key]))result[key]=clamp(saved[key],min,max);
    }
    if(validColor(saved.background))result.background=saved.background;
    if(Array.isArray(saved.stops) && saved.stops.length>=2 && saved.stops.length<=8 &&
      saved.stops.every(stop=>stop && validColor(stop.color) && Number.isFinite(stop.position))){
      result.stops=saved.stops.map(stop=>({color:stop.color,position:clamp(stop.position,0,100)}));
    }
  }catch{}
  return result;
}
let state=restore();
let canvas=$('art');
let renderer;
let software=false;
let paused=prefs.matches, immersion=false, panelClosed=mobile.matches;
let lastTime=performance.now(), simTime=2.1, dirty=true, recording=false;
let renderError=false;
let noticeTimer, hintTimer;
let gestureStart;
const past=[], future=[], impacts=[], pointers=new Map();
const bindings=[];
let video;
let exportBusy=false;

function notice(message,duration=2500){
  clearTimeout(noticeTimer);
  $('notice').textContent=message;
  if(duration)$('notice').removeAttribute('hidden');
  if(duration)noticeTimer=setTimeout(()=>$('notice').textContent='',duration);
}
function initializeArtwork(useSoftware=false){
  if(!useSoftware){
    try{renderer=createArtwork(canvas);}
    catch(error){console.warn('MISFORM. switched to Canvas 2D',error.message);useSoftware=true;}
  }
  if(useSoftware){
    const replacement=canvas.cloneNode();
    canvas.replaceWith(replacement);
    canvas=replacement;
    renderer=softwareArtwork(canvas);
    software=true;
    notice('Canvas mode is active on this device.',3400);
  }
  video=videoType(canvas);
  bindCanvas();
}
function setButton(button,label,symbol){
  button.innerHTML=icon(symbol);
  button.title=label;
  button.setAttribute('aria-label',label);
}
function button(label,symbol,action){
  const element=document.createElement('button');
  element.type='button';
  setButton(element,label,symbol);
  element.addEventListener('click',action);
  return element;
}
function save(){
  try{localStorage.setItem(storageKey,JSON.stringify(state));}catch{}
}
function sync(){
  bindings.forEach(update=>update());
  dirty=true;
  $('undo').disabled=!past.length && !gestureStart;
  $('redo').disabled=!future.length;
}
function pushPrevious(before){
  if(JSON.stringify(before)===JSON.stringify(state))return;
  past.push(before);
  if(past.length>100)past.shift();
  future.length=0;
  save();
}
function finishGesture(){
  if(!gestureStart)return;
  pushPrevious(gestureStart);
  gestureStart=undefined;
  sync();
}
function update(patch,live=false){
  if(live){
    gestureStart??=state;
    state={...state,...patch};
  }else{
    finishGesture();
    const previous=state;
    state={...state,...patch};
    pushPrevious(previous);
  }
  sync();
}
function history(target,source){
  finishGesture();
  if(!source.length)return;
  target.push(state);
  state=source.pop();
  save();
  sync();
}
window.addEventListener('pagehide',save);

function setPaused(value){
  paused=value;
  document.body.classList.toggle('paused',paused);
  $('live-text').textContent=paused?'PAUSED':'LIVE';
  setButton($('play'),paused?'Play (Space)':'Pause (Space)',paused?'play':'pause');
  lastTime=performance.now();
  dirty=true;
}
function togglePanel(closed,focus=false){
  panelClosed=closed;
  document.body.classList.toggle('panel-closed',closed);
  $('panel-toggle').setAttribute('aria-expanded',String(!closed));
  $('panel').inert=closed || immersion;
  if(closed)toggleExport(false);
  if(focus)(closed?$('panel-toggle'):$('collapse')).focus();
}
function setImmersion(value){
  immersion=value;
  document.body.classList.toggle('immersive',value);
  $('exit-immersive').hidden=!value;
  $('panel').inert=value || panelClosed;
  if(value)canvas.focus({preventScroll:true});
  else $('immersive').focus();
}
async function toggleFullscreen(){
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else if(document.fullscreenEnabled && document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
    else{setImmersion(!immersion);notice('This browser uses immersive view for fullscreen.');}
  }catch{
    setImmersion(!immersion);
    notice('This browser uses immersive view for fullscreen.');
  }
}
document.addEventListener('fullscreenchange',()=>{
  setButton($('fullscreen'),document.fullscreenElement?'Exit fullscreen (F)':'Fullscreen (F)','fullscreen');
});

function shuffle(){
  const random=(min,max)=>Math.round(min+Math.random()*(max-min));
  update({
    form:random(0,3), stroke:[0,0,1,2,3,4,5][Math.floor(Math.random()*7)],
    scale:random(75,180), complexity:random(30,83), spacing:random(36,76),
    thickness:random(17,37), roughness:random(4,25), stops:makeStops(palettes[Math.floor(Math.random()*palettes.length)][1]),
    gradientDirection:random(0,359), gradientAnimation:random(15,65), brightness:random(94,120), contrast:random(100,133),
    glow:random(9,49), speed:random(27,74), flow:random(25,71), direction:random(0,359), frequency:random(32,72),
    turbulence:random(16,59), glitch:random(16,51), pixel:random(12,49), rgb:random(12,46)
  });
  notice('Settings shuffled.');
}

function drawThumbnail(thumb,key,index) {
  const ctx=thumb.getContext('2d');
  ctx.strokeStyle='#b6b6aa';
  ctx.lineWidth=1;
  const w=thumb.width,h=thumb.height;
  if(key==='interaction'){
    for(let j=0;j<4;j++){
      ctx.beginPath();
      for(let k=0;k<=60;k++){
        const a=k*Math.PI/30,r=3+j*2.25;
        const variation=index===0?Math.cos(a)*r*.26:index===1?Math.sin(a*2)*r*.24:index===2?Math.sin(a*5+j)*.9:Math.sin(a*2+j)*r*.26;
        ctx.lineTo(w/2+Math.cos(a)*(r+variation)*2.3,h/2+Math.sin(a)*(r+variation));
      }
      ctx.closePath();
      ctx.stroke();
    }
    return;
  }
  for(let j=0;j<5;j++){
    ctx.setLineDash(key==='stroke'?([[],[1,4],[8,4],[],[10,3,2,4],[1,8]])[index]:index===3?[7,2]:[]);
    ctx.beginPath();
    for(let x=0;x<=w;x++){
      let wave=Math.sin(x/16+j*.25)*3;
      if(key==='form'){
        if(index===1)wave=Math.abs(Math.sin(x/15+j*.2))*7;
        if(index===2)wave=Math.sin(x/22+j*.52)*5;
        if(index===3)wave=Math.round(Math.sin(x/12+j*.3)*2)*2;
      }
      ctx.lineTo(x,3+j*4+wave);
    }
    ctx.stroke();
    if(key==='stroke' && index===3){ctx.save();ctx.translate(0,1.5);ctx.stroke();ctx.restore();}
  }
}
function choiceControl(key,choices){
  const wrapper=document.createElement('div');
  wrapper.className='choices';
  const buttons=choices.map((label,index)=>{
    const item=document.createElement('button');
    item.type='button';
    item.className='choice';
    const thumb=document.createElement('canvas');
    thumb.width=120;thumb.height=26;
    thumb.setAttribute('aria-hidden','true');
    drawThumbnail(thumb,key,index);
    const name=document.createElement('span');
    name.textContent=label;
    item.append(thumb,name);
    item.addEventListener('click',()=>update({[key]:index}));
    wrapper.append(item);
    return item;
  });
  const reset=button('Reset '+key,'reset',()=>update({[key]:defaults[key]}));
  reset.className='mini';
  const row=document.createElement('div');
  row.className='inline';
  row.append(({form:'Form style',stroke:'Stroke style',interaction:'Distortion mode'})[key],reset);
  bindings.push(()=>buttons.forEach((item,index)=>item.setAttribute('aria-pressed',String(index===state[key]))));
  const fragment=document.createDocumentFragment();
  fragment.append(row,wrapper);
  return fragment;
}
function rangeControl(label,key,min,max,unit=''){
  const row=document.createElement('div');
  row.className='range';
  const title=document.createElement('label');
  title.htmlFor='range-'+key;
  title.textContent=label+(unit?' ('+unit+')':'');
  const slider=document.createElement('input');
  const number=document.createElement('input');
  slider.type='range';number.type='number';
  slider.id='range-'+key;number.id='value-'+key;
  number.setAttribute('aria-label',label+' value');
  for(const input of [slider,number]){
    input.min=min;input.max=max;input.step=1;
    input.addEventListener('input',()=>{
      if(input.value!=='' && Number.isFinite(input.valueAsNumber))update({[key]:clamp(input.valueAsNumber,min,max)},true);
    });
    input.addEventListener('change',()=>{finishGesture();input.value=state[key];});
    input.addEventListener('blur',()=>{finishGesture();input.value=state[key];});
  }
  slider.addEventListener('pointerup',finishGesture);
  slider.addEventListener('pointercancel',finishGesture);
  number.addEventListener('keydown',e=>{if(e.key==='Enter')number.blur();});
  const reset=button('Reset '+label.toLowerCase(),'reset',()=>update({[key]:defaults[key]}));
  reset.className='mini';
  row.append(title,number,reset,slider);
  bindings.push(()=>{
    slider.value=state[key];
    if(document.activeElement!==number || !gestureStart)number.value=state[key];
    reset.disabled=state[key]===defaults[key];
  });
  return row;
}
function gradientCSS(stops){
  return 'linear-gradient(90deg,'+[...stops].sort((a,b)=>a.position-b.position).map(stop=>stop.color+' '+stop.position+'%').join(',')+')';
}
function paletteControl(){
  const wrapper=document.createDocumentFragment();
  const presets=document.createElement('div');
  presets.className='presets';
  const presetButtons=palettes.map(([label,colors])=>{
    const item=document.createElement('button');
    item.type='button';item.className='preset';item.title=label;
    item.setAttribute('aria-label',label+' gradient');
    const swatch=document.createElement('span');
    swatch.style.background=gradientCSS(makeStops(colors));
    item.append(swatch);presets.append(item);
    item.addEventListener('click',()=>update({stops:makeStops(colors)}));
    return item;
  });
  const row=document.createElement('div');
  row.className='inline';
  const reset=button('Reset gradient stops','reset',()=>update({stops:duplicate(defaults.stops)}));
  reset.className='mini';
  row.append('Gradient stops',reset);
  const preview=document.createElement('div');
  preview.className='palette-preview';
  const list=document.createElement('div');
  list.className='stop-list';
  const add=document.createElement('button');
  add.type='button';add.className='add';add.textContent='+ Add colour stop';
  add.onclick=()=>{
    const ordered=[...state.stops].sort((a,b)=>a.position-b.position);
    const edges=[{...ordered[0],position:0},...ordered,{...ordered.at(-1),position:100}];
    let left=edges[0],right=edges[1];
    for(let i=1;i<edges.length;i++)if(edges[i].position-edges[i-1].position>right.position-left.position){
      left=edges[i-1];right=edges[i];
    }
    const color='#'+[1,3,5].map(i=>Math.round((parseInt(left.color.slice(i,i+2),16)+parseInt(right.color.slice(i,i+2),16))/2).toString(16).padStart(2,'0')).join('');
    update({stops:[...state.stops,{color,position:Math.round((left.position+right.position)/2)}]});
    list.lastElementChild?.querySelector('input').focus();
  };
  function setStop(index,patch,live){
    update({stops:state.stops.map((stop,i)=>i===index?{...stop,...patch}:stop)},live);
  }
  function stopRow(index){
    const element=document.createElement('div');
    element.className='stop';
    const color=document.createElement('input');
    color.type='color';color.setAttribute('aria-label','Stop '+(index+1)+' colour');
    const label=document.createElement('span');
    label.textContent='Stop '+(index+1)+' · %';
    const position=document.createElement('input');
    position.type='number';position.min=0;position.max=100;
    position.setAttribute('aria-label','Stop '+(index+1)+' position (%)');
    color.oninput=()=>setStop(index,{color:color.value},true);
    position.oninput=()=>{if(position.value!=='')setStop(index,{position:clamp(position.valueAsNumber,0,100)},true);};
    color.onchange=finishGesture;color.onblur=finishGesture;
    position.onchange=position.onblur=()=>{finishGesture();if(state.stops[index])position.value=state.stops[index].position;};
    position.onkeydown=e=>{if(e.key==='Enter')position.blur();};
    const remove=button('Remove stop '+(index+1),'close',()=>{
      update({stops:state.stops.filter((_,i)=>i!==index)});
      (list.children[Math.min(index,list.children.length-1)]?.querySelector('input') ?? add).focus();
    });
    remove.className='mini';
    element.append(color,label,position,remove);
    return element;
  }
  const colorControls=()=>{
    preview.style.background=gradientCSS(state.stops);
    const serialized=JSON.stringify(state.stops);
    presetButtons.forEach((item,i)=>item.setAttribute('aria-pressed',String(serialized===JSON.stringify(makeStops(palettes[i][1])))));
    reset.disabled=serialized===JSON.stringify(defaults.stops);
    add.disabled=state.stops.length===8;
    while(list.children.length>state.stops.length)list.lastElementChild.remove();
    while(list.children.length<state.stops.length)list.append(stopRow(list.children.length));
    state.stops.forEach((stop,i)=>{
      const [color,,position,remove]=list.children[i].children;
      color.value=stop.color;
      if(document.activeElement!==position || !gestureStart)position.value=stop.position;
      remove.disabled=state.stops.length===2;
    });
  };
  bindings.push(colorControls);
  wrapper.append(presets,row,preview,list,add);
  return wrapper;
}
function backgroundControl(){
  const row=document.createElement('div');
  row.className='inline';
  const label=document.createElement('label');
  label.textContent='Background colour';label.htmlFor='background';
  const color=document.createElement('input');
  color.type='color';color.id='background';
  color.oninput=()=>update({background:color.value},true);
  color.onchange=color.onblur=finishGesture;
  const reset=button('Reset background colour','reset',()=>update({background:defaults.background}));
  reset.className='mini';
  row.append(label,color,reset);
  bindings.push(()=>{color.value=state.background;reset.disabled=state.background===defaults.background;});
  return row;
}
function buildTools(){
  for(const [title,symbol,controls] of schema){
    const details=document.createElement('details');
    details.open=symbol==='form';
    const summary=document.createElement('summary');
    summary.innerHTML=icon(symbol)+'<span>'+title+'</span>'+icon('chevron');
    const content=document.createElement('div');
    content.className='section';
    for(const [label,key,min,max,unit] of controls){
      if(label==='pick')content.append(choiceControl(key,min));
      else if(label==='palette')content.append(paletteControl());
      else if(label==='background')content.append(backgroundControl());
      else content.append(rangeControl(label,key,min,max,unit));
    }
    details.append(summary,content);
    $('tools').append(details);
  }
}

function dismissHint(){
  $('hint').hidden=true;
  clearTimeout(hintTimer);
  try{localStorage.setItem('misform.hint','1');}catch{}
}
function bindCanvas(){
  function coordinate(e){
    const rect=canvas.getBoundingClientRect();
    return {x:(e.clientX-rect.left)/rect.width,y:(e.clientY-rect.top)/rect.height};
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse' && e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    const {x,y}=coordinate(e);
    const now=performance.now();
    const point={x,y,born:now,mode:state.interaction};
    impacts.push(point);
    if(impacts.length>11)impacts.shift();
    pointers.set(e.pointerId,{x,y,lastX:x,lastY:y,born:now,mode:state.interaction,dragging:false});
    hover=null;
    dismissHint();
  });
  canvas.addEventListener('pointermove',e=>{
    const {x,y}=coordinate(e);
    const point=pointers.get(e.pointerId);
    if(point){
      point.x=x;point.y=y;
      if(Math.hypot((x-point.lastX)*canvas.clientWidth,(y-point.lastY)*canvas.clientHeight)>13){
        point.dragging=true;point.lastX=x;point.lastY=y;
        impacts.push({x,y,born:performance.now(),mode:state.interaction,trail:true});
        if(impacts.length>11)impacts.shift();
      }
    }else if(e.pointerType==='mouse' && !prefs.matches){
      hover={x,y,active:true};
    }
  });
  function end(e){
    const point=pointers.get(e.pointerId);
    if(point?.dragging)impacts.push({x:point.x,y:point.y,born:performance.now(),mode:point.mode,trail:true});
    if(impacts.length>11)impacts.shift();
    pointers.delete(e.pointerId);
  }
  canvas.addEventListener('pointerup',end);
  canvas.addEventListener('pointercancel',end);
  canvas.addEventListener('lostpointercapture',end);
  canvas.addEventListener('pointerleave',()=>{if(hover)hover.active=false;});
  canvas.addEventListener('keydown',e=>{
    if(e.key==='Enter' || e.key===' '){
      e.preventDefault();
      impacts.push({x:.5,y:.5,born:performance.now(),mode:state.interaction});
      if(impacts.length>11)impacts.shift();
      dismissHint();
    }
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();initializeArtwork(true);dirty=true;});
}
let hover;
let hoverLevel=0;
function effectsAt(now,elapsed){
  const radius=state.radius/100;
  const intensity=state.intensity/100*(prefs.matches?.62:1);
  const effects=[];
  for(let i=impacts.length-1;i>=0;i--){
    const impact=impacts[i],age=(now-impact.born)/1000;
    const lifespan=impact.trail?.59:prefs.matches?.66:1.32;
    if(age>=lifespan){impacts.splice(i,1);continue;}
    const attack=Math.min(1,age/.12);
    const tail=1-Math.max(0,(age-.13)/(lifespan-.13));
    effects.push({...impact,radius:radius*(impact.trail?.7:1),power:attack*attack*(3-2*attack)*tail*tail*intensity*(impact.trail?.5:1.6)});
  }
  for(const point of pointers.values()){
    if(point.dragging)effects.unshift({...point,radius,power:intensity*.79});
  }
  hoverLevel+=(Number(Boolean(hover?.active))-hoverLevel)*Math.min(1,elapsed*13);
  if(hover && hoverLevel>.005)effects.unshift({...hover,radius:radius*.68,mode:state.interaction,power:intensity*.29*hoverLevel});
  return effects;
}
let hadEffects=false;
function frame(now){
  const elapsed=Math.min(.05,(now-lastTime)/1000);
  lastTime=now;
  const dpr=Math.min(devicePixelRatio||1,software?1:1.65);
  const pixelCap=software?850000:2600000;
  const scale=Math.min(dpr,Math.sqrt(pixelCap/(canvas.clientWidth*canvas.clientHeight)));
  const width=Math.max(1,Math.round(canvas.clientWidth*scale)),height=Math.max(1,Math.round(canvas.clientHeight*scale));
  if(!recording && (canvas.width!==width || canvas.height!==height)){canvas.width=width;canvas.height=height;dirty=true;}
  if(!paused)simTime+=elapsed*state.speed/70*(prefs.matches?.38:1);
  const effects=effectsAt(now,elapsed);
  if((!paused || dirty || hadEffects || effects.length || recording) && !renderError){
    try{renderer.draw(state,simTime,effects);}
    catch(error){renderError=true;console.error(error);notice('The artwork could not render in this browser.',0);}
    dirty=false;
  }
  hadEffects=effects.length>0;
  requestAnimationFrame(frame);
}

function toggleExport(open){
  $('export-menu').hidden=!open;
  $('export').setAttribute('aria-expanded',String(open));
  if(open)$('export-menu').querySelector('button')?.focus();
}
async function exportFile(format){
  if(exportBusy)return;
  toggleExport(false);
  exportBusy=true;
  $('export').disabled=true;
  try{
    if(format==='png'){
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
      if(!blob)throw new Error('PNG capture failed');
      download(blob,'png');
    }else if(format==='gif'){
      notice('Rendering a 3-second GIF…',0);
      const ratio=Math.min(1,480/Math.max(canvas.width,canvas.height));
      const width=Math.max(1,Math.round(canvas.width*ratio)),height=Math.max(1,Math.round(canvas.height*ratio));
      let source=document.createElement('canvas');
      source.width=width;source.height=height;
      let draw;
      try{draw=createArtwork(source);}
      catch{
        source=document.createElement('canvas');
        source.width=width;source.height=height;
        draw=softwareArtwork(source);
      }
      const output=document.createElement('canvas');
      output.width=width;output.height=height;
      const context=output.getContext('2d',{willReadFrequently:true});
      const fps=12,encoder=gifEncoder(width,height,fps);
      const snapshot=state,start=simTime,animate=!paused;
      for(let i=0;i<fps*3;i++){
        const time=start+i/fps*snapshot.speed/70*(prefs.matches?.38:1)*Number(animate);
        draw.draw(snapshot,time,[]);
        context.drawImage(source,0,0);
        encoder.frame(context.getImageData(0,0,width,height).data);
        if(i%3===2)await new Promise(requestAnimationFrame);
      }
      download(encoder.finish(),'gif');
    }else if(video){
      notice('Recording the next 4 seconds…',0);
      recording=true;
      const blob=await recordVideo(canvas,video);
      download(blob,blob.type.includes('mp4')?'mp4':'webm');
    }
    notice('Export ready.');
  }catch(error){console.error(error);notice('Export failed. Try another format.',4000);}
  finally{recording=false;exportBusy=false;$('export').disabled=false;}
}

const transport=[
  ['play','Pause (Space)','pause',()=>setPaused(!paused)],
  ['undo','Undo (Ctrl/⌘ Z)','undo',()=>history(future,past)],
  ['redo','Redo (Ctrl/⌘ Shift Z)','redo',()=>history(past,future)],
  ['shuffle','Shuffle settings','shuffle',shuffle],
  ['immersive','Immersive view (I)','immersive',()=>setImmersion(true)],
  ['fullscreen','Fullscreen (F)','fullscreen',toggleFullscreen]
];
for(const [id,label,symbol,action] of transport){
  const control=button(label,symbol,action);
  control.id=id;
  $('transport').append(control);
}
setButton($('collapse'),'Collapse controls','close');
setButton($('panel-toggle'),'Open controls','panel');
$('collapse').onclick=()=>togglePanel(true,true);
$('panel-toggle').onclick=()=>togglePanel(false,true);
$('exit-immersive').onclick=()=>setImmersion(false);
$('reset-all').innerHTML=icon('reset')+'Reset all';
$('reset-all').onclick=()=>{
  update(duplicate(defaults));
  impacts.length=0;
  pointers.clear();
  hover=null;
  notice('Artwork settings reset.');
};
$('export').innerHTML=icon('export')+'Export';
$('export').onclick=()=>toggleExport($('export-menu').hidden);
document.addEventListener('pointerdown',e=>{
  if(!$('export-menu').hidden && !e.target.closest('#export-menu,#export'))toggleExport(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(immersion)setImmersion(false);
    else if(!$('export-menu').hidden){toggleExport(false);$('export').focus();}
    return;
  }
  if(e.target.closest('input,button,select,textarea,summary,[contenteditable]') || e.defaultPrevented || e.repeat)return;
  const key=e.key.toLowerCase();
  if((e.metaKey || e.ctrlKey) && (key==='z' || key==='y')){
    e.preventDefault();
    if(e.shiftKey || key==='y')history(past,future);
    else history(future,past);
  }else if(!e.metaKey && !e.ctrlKey && !e.altKey){
    if(key==='i')setImmersion(!immersion);
    if(key==='f')toggleFullscreen();
    if(key===' '){e.preventDefault();setPaused(!paused);}
  }
});
prefs.addEventListener('change',e=>{if(e.matches)setPaused(true);});
mobile.addEventListener('change',e=>togglePanel(e.matches));
initializeArtwork();
for(const [format,label] of [['png','PNG · Still image'],['gif','GIF · 3 second animation'],['video',video?(video.includes('mp4')?'MP4':'WebM')+' · 4 second video':'Video unavailable']]){
  const item=document.createElement('button');
  item.type='button';item.textContent=label;item.disabled=format==='video' && !video;
  item.onclick=()=>exportFile(format);
  $('export-menu').append(item);
}
try{if(localStorage.getItem('misform.hint'))$('hint').hidden=true;}catch{}
if(!$('hint').hidden)hintTimer=setTimeout(()=>$('hint').hidden=true,8500);
buildTools();
setPaused(paused);
togglePanel(panelClosed);
sync();
requestAnimationFrame(frame);
