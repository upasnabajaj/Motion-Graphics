function download(blob, extension) {
  const link=document.createElement('a');
  const url=URL.createObjectURL(blob);
  link.href=url;
  link.download='misform-'+new Date().toISOString().replaceAll(':','-').slice(0,19)+'.'+extension;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}

function videoType(canvas) {
  if(!canvas.captureStream || !window.MediaRecorder?.isTypeSupported)return null;
  return ['video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm']
    .find(type=>MediaRecorder.isTypeSupported(type)) ?? null;
}

function recordVideo(canvas, type, duration=4000) {
  const stream=canvas.captureStream(30);
  return new Promise((resolve,reject)=>{
    let timer;
    const finish=()=>{
      clearTimeout(timer);
      stream.getTracks().forEach(track=>track.stop());
    };
    try{
      const recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:12000000});
      const chunks=[];
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      recorder.onerror=e=>{finish();reject(e.error);};
      recorder.onstop=()=>{
        finish();
        const result=new Blob(chunks,{type:recorder.mimeType || type});
        if(result.size)resolve(result);
        else reject(new Error('The browser produced an empty recording'));
      };
      recorder.start(250);
      timer=setTimeout(()=>{if(recorder.state!=='inactive')recorder.stop();},duration);
    } catch(error){finish();reject(error);}
  });
}

// The fixed RGB palette keeps animation frames consistent. Clearing the LZW
// dictionary before code 512 lets each frame use a predictable nine-bit stream.
function gifEncoder(width,height,fps) {
  const chunks=[];
  const put=(...values)=>chunks.push(Uint8Array.from(values));
  const short=n=>[n&255,n>>8];
  chunks.push(new TextEncoder().encode('GIF89a'));
  put(...short(width),...short(height),247,0,0);
  for(let i=0;i<256;i++)put(Math.round((i>>5)*255/7),Math.round(((i>>2)&7)*255/7),(i&3)*85);
  put(33,255,11,...new TextEncoder().encode('NETSCAPE2.0'),3,1,0,0,0);
  return {
    frame(rgba){
      put(33,249,4,4,...short(Math.round(100/fps)),0,0,44,0,0,0,0,...short(width),...short(height),0,8);
      const bytes=new Uint8Array(Math.ceil((width*height+Math.ceil(width*height/250)+1)*9/8));
      let bits=0, pending=0, index=0;
      function code(value){
        pending|=value<<bits;
        bits+=9;
        while(bits>=8){bytes[index++]=pending&255;pending>>=8;bits-=8;}
      }
      for(let i=0,j=0;i<rgba.length;i+=4,j++){
        if(j%250===0)code(256);
        const d=(((j%width)%2)^((Math.floor(j/width)%2)))*10-5;
        const r=Math.max(0,Math.min(255,rgba[i]+d));
        const g=Math.max(0,Math.min(255,rgba[i+1]+d));
        const b=Math.max(0,Math.min(255,rgba[i+2]+d));
        code((r&224)|((g&224)>>3)|(b>>6));
      }
      code(257);
      if(bits)bytes[index++]=pending;
      for(let offset=0;offset<index;offset+=255){
        const block=bytes.subarray(offset,Math.min(index,offset+255));
        put(block.length);chunks.push(block);
      }
      put(0);
    },
    finish(){put(59);return new Blob(chunks,{type:'image/gif'});}
  };
}
