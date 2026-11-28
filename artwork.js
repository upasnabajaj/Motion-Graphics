const vertex = `
attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0., 1.); }
`;

const fragment = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_size;
uniform float u_density, u_time, u_form, u_stroke, u_scale, u_complexity, u_width, u_spacing, u_rough;
uniform float u_angle, u_shift, u_brightness, u_contrast, u_opacity, u_glow;
uniform float u_direction, u_flow, u_frequency, u_turbulence;
uniform float u_rgb, u_pixel, u_frag, u_scan, u_glitch;
uniform vec3 u_bg;
uniform vec4 u_palette[8];
uniform float u_count;
uniform vec4 u_points[12];
uniform float u_modes[12];

float hash(vec2 p) {
  p = fract(p * vec2(.1031,.1030));
  p += dot(p,p.yx+33.33);
  return fract((p.x+p.y)*p.x);
}
float noise(vec2 p) {
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 gradient(float p) {
  vec3 col=u_palette[0].rgb;
  for(int i=1;i<8;i++){
    if(float(i)<u_count){
      vec4 a=u_palette[i-1], b=u_palette[i];
      col=mix(col,b.rgb,smoothstep(a.a,max(a.a+.001,b.a),p));
    }
  }
  return col;
}
float field(vec2 p, float t){
  vec2 q=turn(.23)*p;
  q+=u_turbulence*vec2(noise(p*2.+t*.22),noise(p*2.-t*.18+9.))*.52;
  float f=sin(q.x*2.7+sin(q.y*2.8+t*.66)*1.6+t*.82);
  f+=.88*cos(q.y*3.8-q.x*.92+sin(q.x*2.9-t*.48)*1.02-t*.77);
  f+=u_complexity*(.49*sin(q.x*5.2+q.y*4.1+t*.46)+.20*cos(q.y*8.5-q.x*4.3-t*.58));
  if(u_form>.5 && u_form<1.5){
    vec2 k=turn(.64)*q;
    f=mix(f,.72*(abs(sin(k.x*4.+t*.8))+abs(cos(k.y*5.-t*.63)))+.34*abs(sin((k.x+k.y)*3.+t*.8)),.87);
  } else if(u_form>1.5 && u_form<2.5){
    f=.58*f+sin(q.x*2.+q.y*2.65+1.5*sin(q.y*3.-t*.65)+t);
  } else if(u_form>2.5){
    vec2 tile=floor(q*3.);
    f+=u_complexity*hash(tile)*.85;
  }
  return f+u_rough*.18*(noise(p*47.)-.5);
}
float ink(float distanceToLine,float slope,float halfWidth){
  float distancePx=distanceToLine/max(slope,.002);
  float visibility=smoothstep(.002,.009,slope);
  float resolved=1.-smoothstep(.40,.64,slope);
  return (1.-smoothstep(max(0.,halfWidth-.54),halfWidth+.54,distancePx))*visibility*resolved;
}
void main() {
  vec2 uv=gl_FragCoord.xy/u_size;
  vec2 p=(gl_FragCoord.xy-u_size*.5)/u_size.y;
  float t=u_time;
  for(int i=0;i<12;i++){
    vec4 k=u_points[i];
    if(abs(k.z)>.0001){
      vec2 d=p-k.xy;
      float r=length(d), radius=max(k.w,.001);
      float e=exp(-2.8*(r/radius)*(r/radius));
      float m=u_modes[i];
      if(m<.5) p-=d*k.z*e*.78;
      else if(m<1.5) p+=d*k.z*e*1.25;
      else if(m<2.5) p+=d/radius*sin(r/radius*14.-k.z*7.)*k.z*e*.10;
      else p=k.xy+turn(k.z*e*2.2)*d;
    }
  }
  vec2 adv=vec2(cos(u_direction),sin(u_direction))*t*.11*u_flow;
  p+=vec2(sin(t*.54+p.y*2.),cos(t*.47+p.x*1.5))*.12*u_flow;
  float clock=t*.62;
  vec2 band=vec2(floor(uv.y*53.),floor(clock));
  float stripe=mix(hash(band),hash(band+vec2(0.,1.)),smoothstep(0.,1.,fract(clock)));
  float slice=smoothstep(.68,.99,stripe);
  p.x+=slice*(stripe-.74)*u_pixel*u_glitch*.24;
  vec2 tiles=floor(uv*vec2(22.,34.));
  float chunk=smoothstep(.78,.99,hash(tiles));
  p+=vec2(.10,-.027)*chunk*u_frag*u_glitch*(.65+.35*sin(t));
  vec2 q=(p+adv)*u_scale;
  float phase=field(q,t*u_frequency)*u_spacing;
  float d=abs(fract(phase+.5)-.5);
  float slope=length(vec2(dFdx(phase),dFdy(phase)));
  float width=u_width*u_density;
  float mask=ink(d,slope,width);
  float path=(q.x*.61+q.y*.32)*50.+4.*sin(q.y*4.);
  float segment=fract(path);
  if(u_stroke>.5 && u_stroke<1.5) mask*=1.-smoothstep(.15,.31,abs(segment-.5));
  else if(u_stroke>1.5 && u_stroke<2.5) mask*=1.-smoothstep(.29,.39,abs(fract(path*.48)-.5));
  else if(u_stroke>2.5 && u_stroke<3.5) mask=ink(abs(d-.18),slope,width*.75);
  else if(u_stroke>3.5 && u_stroke<4.5) mask*=smoothstep(.26,.6,hash(floor(q*vec2(34.,37.))));
  else if(u_stroke>4.5) mask*=1.-smoothstep(.11,.25,length(fract(q*54.+vec2(.17,.45))-.5));
  float g=dot(uv-.5,vec2(cos(u_angle),sin(u_angle)))+.5;
  g=clamp(g + .16*sin(p.y*4.+p.x*3.+t*u_shift*.68)*(.45+.55*u_shift)+.10*sin(t*.52*u_shift),0.,1.);
  vec3 color=gradient(g);
  float rgb=u_rgb*u_glitch;
  float offset=dFdx(phase)*rgb*9.*u_density;
  float left=ink(abs(fract(phase+.5+offset)-.5),slope,width);
  float right=ink(abs(fract(phase+.5-offset)-.5),slope,width);
  color=clamp(mix(vec3(.5),color,u_contrast)*u_brightness,0.,1.);
  vec3 base=u_bg*(.96+.08*noise(uv*5.));
  base+=color*exp(-d/max(slope*4.,.01))*u_glow*.18*u_opacity;
  vec3 channels=mix(vec3(mask),vec3(left,mask,right),min(1.,rgb*1.35));
  base=mix(base,color,clamp(channels*u_opacity,0.,1.));
  base*=1.-u_scan*u_glitch*.32*(.5+.5*sin(gl_FragCoord.y*1.85));
  base+=(hash(gl_FragCoord.xy)-.5)*.012;
  gl_FragColor=vec4(clamp(base,0.,1.),1.);
}
`;

const hexRGB = hex => [1, 3, 5].map(offset => parseInt(hex.slice(offset, offset + 2), 16) / 255);
const rad = degrees => degrees * Math.PI / 180;

function createArtwork(canvas) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl || !gl.getExtension('OES_standard_derivatives')) throw new Error('WebGL unavailable');
  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  }
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, '#extension GL_OES_standard_derivatives : enable\n' + fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const uniforms = {};
  function location(key) {
    return uniforms[key] ??= gl.getUniformLocation(program, 'u_' + key);
  }
  let palette = [];
  let lastState;
  const points = new Float32Array(48), modes = new Float32Array(12);
  return {
    draw(s, time, effects) {
      if (lastState !== s) {
        const values = {
          form:s.form, stroke:s.stroke, scale:s.scale/100, complexity:s.complexity/60,
          width:.22+s.thickness*.022, spacing:3+s.spacing*.105, rough:s.roughness/100,
          angle:rad(s.gradientDirection), shift:s.gradientAnimation/100,
          brightness:s.brightness/100, contrast:s.contrast/100, opacity:s.opacity/100,
          glow:s.glow/100, direction:rad(s.direction), flow:s.flow/60,
          frequency:s.frequency/65, turbulence:s.turbulence/60, rgb:s.rgb/100,
          pixel:s.pixel/100, frag:s.fragmentation/100, scan:s.scanlines/100, glitch:s.glitch/100
        };
        for (const [key,value] of Object.entries(values)) gl.uniform1f(location(key),value);
        gl.uniform3fv(location('bg'),hexRGB(s.background));
        const stops = [...s.stops].sort((a,b) => a.position-b.position);
        palette = new Float32Array(32);
        stops.forEach((stop,i) => palette.set([...hexRGB(stop.color),stop.position/100],i*4));
        gl.uniform4fv(location('palette[0]'),palette);
        gl.uniform1f(location('count'),stops.length);
        lastState = s;
      }
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform2f(location('size'),canvas.width,canvas.height);
      gl.uniform1f(location('density'),Math.max(.68,canvas.height/(canvas.clientHeight||canvas.height)));
      gl.uniform1f(location('time'),time);
      points.fill(0);
      effects.slice(0,12).forEach((effect,i) => {
        points.set([(effect.x-.5)*canvas.width/canvas.height,.5-effect.y,effect.power,effect.radius],i*4);
        modes[i]=effect.mode;
      });
      gl.uniform4fv(location('points[0]'),points);
      gl.uniform1fv(location('modes[0]'),modes);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    }
  };
}

function softwareArtwork(canvas) {
  const ctx = canvas.getContext('2d', { alpha:false });
  return {
    draw(s,t,effects) {
      const {width:w,height:h}=canvas;
      ctx.globalAlpha=1;
      ctx.fillStyle=s.background;
      ctx.fillRect(0,0,w,h);
      const angle=rad(s.gradientDirection), span=Math.hypot(w,h)*.5;
      const dx=Math.cos(angle)*span,dy=-Math.sin(angle)*span;
      const g=ctx.createLinearGradient(w/2-dx,h/2-dy,w/2+dx,h/2+dy);
      for(const stop of s.stops){
        const color=hexRGB(stop.color).map(v=>Math.max(0,Math.min(255,Math.round(((v-.5)*s.contrast/100+.5)*s.brightness*2.55))));
        g.addColorStop(Math.max(0,Math.min(1,stop.position/100+Math.sin(t*.5)*s.gradientAnimation*.001)),`rgb(${color.join(',')})`);
      }
      ctx.strokeStyle=g;
      ctx.lineWidth=(.42+s.thickness*.052)*Math.max(.7,w/(canvas.clientWidth||w));
      ctx.globalAlpha=s.opacity/100;
      ctx.shadowBlur=s.glow/9;
      ctx.shadowColor=s.stops[0].color;
      ctx.lineCap=[1,5].includes(s.stroke)?'round':'butt';
      ctx.setLineDash(([[],[1,6],[11,7],[],[15,4,2,6],[1,10]])[s.stroke]);
      const step=Math.max(3,h/(30+s.spacing*.8));
      for(let y=-h*.5;y<h*1.5;y+=step){
        ctx.beginPath();
        for(let x=-6;x<=w+6;x+=5){
          const a=x/w*s.scale*.09+t*s.flow*.002*Math.cos(rad(s.direction)), b=y/h*6+t*s.flow*.002*Math.sin(rad(s.direction)), z=t*s.frequency*.013;
          let wave=Math.sin(a+b*.7+z*Math.cos(rad(s.direction)))+Math.sin(a*1.76-b*1.21-z)*s.complexity*.009;
          if(s.form===1)wave=Math.abs(wave)*1.3;
          if(s.form===2)wave+=Math.sin(a*.64+b+z)*.65;
          if(s.form===3)wave=Math.round(wave*9)/9;
          let px=x, py=y+wave*h*.095+Math.sin(a*2.9-b+z)*h*s.turbulence*.00035+Math.sin(x*.94+y)*s.roughness*.035;
          for(const e of effects){
            const dx=px-e.x*w, dy=py-e.y*h, d=Math.hypot(dx,dy)/(e.radius*h);
            const force=e.power*Math.exp(-2.8*d*d);
            if(e.mode===3){px-=dy*force;py+=dx*force;}
            else{const k=[-.7,1.2,Math.sin(d*14)*.5][e.mode];px+=dx*k*force;py+=dy*k*force;}
          }
          px+=Math.sin(Math.floor(y/13)*45)*s.pixel*s.glitch*.003;
          if(s.fragmentation*s.glitch>60 && Math.sin(x*1.1+y*2)>1.03-s.fragmentation*s.glitch*.000021)ctx.moveTo(px,py);
          else ctx.lineTo(px,py);
        }
        if(s.rgb*s.glitch>0){ctx.save();ctx.translate(s.rgb*s.glitch*.002,0);ctx.strokeStyle='#ef569a';ctx.globalAlpha*=.25;ctx.stroke();ctx.restore();}
        ctx.stroke();
        if(s.stroke===3){ctx.save();ctx.translate(0,step*.25);ctx.stroke();ctx.restore();}
      }
      ctx.shadowBlur=0;
      ctx.fillStyle='#000';
      ctx.globalAlpha=s.scanlines*s.glitch*.000035;
      if(ctx.globalAlpha>0)for(let y=0;y<h;y+=4)ctx.fillRect(0,y,w,1);
      ctx.globalAlpha=1;
    }
  };
}
