// 墨行 / Layers of ink. All textures are generated locally from seeded noise.
(() => {
  'use strict';
  const canvas = document.getElementById('ink');
  if (!canvas) return;
  const output = canvas.getContext('2d', { alpha: false });
  if (!output) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const { PI, sin, cos, exp, abs, min, max, floor, sqrt, pow } = Math;
  const clamp = x => min(1, max(0, x));
  function smooth(a, b, v) {
    const x = clamp((v-a)/(b-a));
    return x*x*(3-2*x);
  }
  let seed = 91;
  const random = () => ((seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296);
  const noiseTable = Float32Array.from({length:8192}, () => random() - .5);
  function n(x) {
    const i = floor(x), t = x-i;
    return noiseTable[i & 8191]*(1-t) + noiseTable[(i+1) & 8191]*t;
  }
  function rough(x) {
    return n(x) + n(x*2.17)*.44 + n(x*4.52)*.22 + n(x*11.2)*.14 + n(x*26.4)*.08 + n(x*72)*.07;
  }
  let w,h,portrait,hero,hills,sky,paper,grain,fx;
  let centre, base, t = 0, frame = 0, previous = 0, lastDraw = -1, previousP = -1;
  let tip = [-1,-1], prior = [-1,-1], force = 0;
  const tracks = [];
  function surface(width=w, height=h) {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    return c.getContext('2d');
  }
  function haze(ctx,x,y,rx,ry,color) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(rx,ry);
    const g = ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);
    g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  // A spiral of individual dry brush hairs. Three sorts of drag give the
  // outer edge a torn texture, with finer ripples near the pool at its core.
  function dryBrush() {
    seed = 704;
    const ctx = surface();
    ctx.fillStyle = '#080908';
    ctx.fillRect(0,0,w,h);
    const size = min(w*.56,h*.82), cx = w*(portrait?.66:.664), cy = h*(portrait?.565:.45);
    haze(ctx,cx,cy,size*.81,size*.8,'rgba(128,119,98,.19)');
    ctx.translate(cx,cy);
    ctx.scale(size,size);
    ctx.globalCompositeOperation = 'lighter';
    for (let i=0;i<1600;i++) {
      const u = random(), v = random(), a = random();
      const k = u-.5, z = k*(.33+v*.25);
      const start = -1.7 + 2.5*a*a;
      const end = min(7.9,start+1.9+random()*7.8);
      const drift = (random()-.5)*.008;
      ctx.beginPath();
      for (let s=start;s<end;s+=.022) {
        const angle = 1.75 - s + .17*sin(s*1.9)+.085*sin(s*4+u*4);
        const r = .46 - s*.047 + .014*sin(s*5+u*3)
          + z*(.52+.35*sin(s*2.8+1.5+u*1.8)+.25*cos(5*s+v*.7))
          + .014*rough(21*s+u*7) + .045*n(s*5+u*3) + drift;
        const tail = max(0,1.32-s);
        const x = r*cos(angle) - tail*.23 + .017*sin(s*8+u*6)+.02*cos(s*2+u*7);
        const y = r*sin(angle)*.89 + tail*tail*.112 - .058*cos(3*s+u*4.7)
          + .007*n(s*25+v*6)+.024*cos(5*s+u*6);
        ctx.lineTo(x,y);
      }
      const ivory = (i%9===0);
      ctx.strokeStyle = ivory?'#ead6a1':'#f7f2e8';
      ctx.lineWidth = (i%12===0 ? 6 : .55 + random()*1.1)/size;
      ctx.globalAlpha = (i%12===0 ? .009 : .024+.078*random()**3) * (1-abs(k)*1.48);
      ctx.stroke();
    }
    for (let i=0;i<10500;i++) {
      const a=random()*6.28, r=.2+.39*random()+.09*sin(3*a);
      const x=r*cos(a), y=r*sin(a)*.8;
      ctx.globalAlpha = random()**3*.65;
      ctx.fillStyle=i%4===0?'#d3ab76':'#fff6df';
      const d=(.25+random()**7*2.6)/size;
      ctx.fillRect(x,y,d,d);
    }
    return ctx.canvas;
  }
  // Each ridge is a separate plane. The farther cliffs wash out first.
  function ridge(i, x) {
    const side = x-centre, distance = abs(side);
    const freq = 4 + i*.8;
    const summits = rough(100*i+freq*x + 16.3)*.29 + .06*sin(x*10+i*2);
    const rise = (.26+i*.072) * smooth(.015+i*i*.006, .22+i*.045, distance);
    const opening = smooth(.025, .12, distance);
    return base - (.24-i*.048) - rise*.86 - summits*(.52+distance)*(.5+.5*opening)
      + max(0, i-3)*(.05+.06*(1-opening));
  }
  function pine(ctx,x,y,size) {
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(x+size*.1,y-size);
    for (let j=0;j<12;j++) {
      const ratio = j/12, dx = size*.1*(1-ratio);
      ctx.moveTo(x+dx,y-size*(1-ratio*.82));
      ctx.lineTo(x+dx+(j%2?1:-1)*size*(.07+ratio*.29)*random(),y-size*(.96-ratio*.84));
    }
    ctx.lineWidth = max(.6,size*.054);
    ctx.stroke();
  }
  function mountain(i) {
    const ctx = surface();
    const fog = ['#aaa99c','#98988f','#737770','#494e49','#292e2b','#101412'][i];
    const bottom = base+(i-3)*.032;
    ctx.beginPath();
    ctx.moveTo(0,h);
    const top = new Float32Array(w);
    for(let col=0;col<w;col++) {
      top[col] = min(bottom,ridge(i,col/w))*h;
      ctx.lineTo(col,top[col]);
    }
    ctx.lineTo(w,h);
    ctx.closePath();
    ctx.save();
    ctx.clip();
    const level = bottom*h;
    ctx.fillStyle = fog;
    ctx.fillRect(0,0,w,level);
    // Ink washes and broken downward strokes on the face of the stone.
    for(let x=0;x<w;x+=1.8) {
      const side = x/w>centre ? -1:1;
      const ht = level-top[floor(x)];
      if(ht<1) continue;
      const spread = .5+.46*sin(x*.072+n(x*.027)*7);
      ctx.fillStyle = 'rgba(11,14,11,.09)';
      ctx.globalAlpha = random()*.46;
      ctx.beginPath();
      ctx.moveTo(x,top[floor(x)]);
      for (let y=0;y<=ht;y+=4) {
        ctx.lineTo(x + y*side*(.15+spread*.31) + 11*n(y*.018+x*.003) + n(y*.34)*4,top[floor(x)]+y);
      }
      ctx.lineTo(x+2+ht*side*.26,level);
      ctx.fill();
      for(let m=0;m<12;m++) {
        const len = random()*ht*.18;
        const y = random()*(ht-len);
        ctx.globalAlpha = random()**2*.17;
        ctx.strokeStyle = m%3 ? '#070908' : '#b6b5a7';
        ctx.beginPath();
        for(let k=0;k<9;k++) {
          const yy = y+k*len/8;
          ctx.lineTo(x + yy*side*.44+n(yy*.06+x*.1)*5,top[floor(x)]+yy);
        }
        ctx.lineWidth = random()*1.6+.2;
        ctx.stroke();
      }
    }
    ctx.globalAlpha=1;
    const mist = ctx.createLinearGradient(0,level-h*.22,0,level);
    mist.addColorStop(0,'rgba(205,202,181,0)');
    mist.addColorStop(1,'rgba(220,219,205,'+[.72,.58,.48,.41,.24,.07][i]+')');
    ctx.fillStyle=mist;
    ctx.fillRect(0,level-h*.22,w,h*.22);
    ctx.restore();
    ctx.strokeStyle = fog;
    for(let j=0;j<w*.27;j++){
      const x=floor(random()*w);
      if (top[x]<level-2) pine(ctx,x,top[x]+2,(.002+.0022*i*random()**3)*h);
    }
    ctx.save();
    ctx.translate(0,2*level);
    ctx.scale(1,-1);
    ctx.globalAlpha=.41;
    const copy=surface(w,Math.ceil(level));
    copy.drawImage(ctx.canvas,0,0);
    for(let row=0;row<h-level;row+=2) {
      const drift=(n(row*.49)+.3*n(row*.15))*(3+row*.04);
      ctx.drawImage(copy.canvas,0,level-row-2,w,2,drift,level-row-2,w,2);
    }
    copy.canvas.width = 1;
    ctx.restore();
    return ctx.canvas;
  }
  function landscape() {
    seed = 825;
    const ctx = surface();
    const grad = ctx.createLinearGradient(0,0,0,h);
    for (const [p,col] of [[0,'#1d2423'],[.45,'#a5a798'],[base,'#dad7c4'],[1,'#2f3734']]) grad.addColorStop(p,col);
    ctx.fillStyle=grad;
    ctx.fillRect(0,0,w,h);
    const mx=w*centre, my=h*.245;
    haze(ctx,mx,my,w*.49,h*.39,'rgba(254,244,218,.62)');
    haze(ctx,mx,my,h*.15,h*.15,'rgba(255,246,207,.75)');
    ctx.fillStyle='#fffbe4';
    ctx.beginPath();
    ctx.arc(mx,my,min(w*.078,h*.049),0,PI*2);
    ctx.fill();
    for(let i=0;i<85;i++) haze(ctx,random()*w,h*(.19+.37*random()),(.1+.23*random())*w,.007*h+random()*h*.035,'rgba(221,211,184,.12)');
    for (let i=0;i<1800;i++) {
      const y = random();
      ctx.fillStyle = i%3?'rgba(34,37,36,.13)':'rgba(250,244,214,.34)';
      ctx.fillRect(w*random(),(base+y*(1-base))*h,(.003+random()*.05)*w,.3+y);
      if(i%4===0){
        ctx.fillStyle='rgba(255,248,213,.41)';
        ctx.fillRect(mx+(random()-.5)*h*(.033+y*.093),(base+y*(1-base))*h,random()*h*.023,.3+y*1.4);
      }
    }
    sky=ctx.canvas;
    hills=Array.from({length:6},(_,i)=>mountain(i));
  }
  function drawValley(p) {
    const zoom = smooth(.28,.69,p);
    output.drawImage(sky,0,0);
    for (let i=0;i<6;i++) {
      const scale = 1+zoom*(.12+i*i*.038);
      const x = centre*w*(1-scale)+.013*w*sin(zoom*5)*i;
      const y = h*base*(1-scale);
      output.drawImage(hills[i],x,y,w*scale,h*scale);
      if (i===2 || i===4) {
        haze(output,centre*w+.05*w*sin(t*.4+i),h*(base-.099),w*.52,h*.074,'rgba(225,218,193,.31)');
      }
    }
    // A lone ferryman below the moon.
    output.save();
    output.translate(w*(centre+.05-.07*zoom),h*(base+.05+.12*zoom)+sin(t)*.8);
    const unit = min(h*.0012,w*.0018)*(.65+zoom*.8);
    output.scale(unit,unit);
    output.fillStyle='#1e211e';
    output.beginPath(); output.moveTo(-23,-5); output.quadraticCurveTo(0,0,23,-5);
    output.lineTo(15,0); output.lineTo(-15,0); output.fill();
    output.fillRect(-8,-16,3,14);
    output.beginPath(); output.arc(-6.5,-18,2.2,0,PI*2); output.fill();
    output.strokeStyle='#222822';output.lineWidth=1;
    output.beginPath(); output.moveTo(-2,-18);output.lineTo(-19,3);output.stroke();
    output.globalAlpha=.3;
    for(let k=0;k<9;k++) output.fillRect(-20+sin(k+t)*4,2+k*.91,37-k*3,.7);
    output.restore();
    const dim=output.createLinearGradient(0,0,w,0);
    dim.addColorStop(0,'rgba(4,6,4,.37)');
    dim.addColorStop(centre,'rgba(4,6,4,0)');
    dim.addColorStop(1,'rgba(4,6,4,.81)');
    output.fillStyle=dim;
    output.fillRect(0,0,w,h);
  }
  // Low-resolution semi-Lagrangian transport. The texture stores velocity
  // in RG and pigment in B. Pointer segments deposit momentum and wet ink.
  function createGPU() {
    const c = document.createElement('canvas');
    let gl;
    try {
      gl = c.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});
      if(!gl) return;
      const vert = `#version 300 es
      out vec2 uv;
      void main(){
        uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
        gl_Position=vec4(uv*2.-1.,0.,1.);
      }`;
      function program(v,f) {
        const p = gl.createProgram();
        for (const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]) {
          const s=gl.createShader(type);
          gl.shaderSource(s,src);
          gl.compileShader(s);
          if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
          gl.attachShader(p,s);
          gl.deleteShader(s);
        }
        gl.linkProgram(p);
        if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
        return p;
      }
      const advect=program(vert,`#version 300 es
      precision highp float;
      in vec2 uv;
      uniform sampler2D flow;
      uniform vec4 pen;
      uniform float time,force,aspect;
      out vec4 color;
      void main(){
        vec2 q=vec2(aspect,1.);
        vec2 diff=(uv-pen.xy)*q,move=(pen.zw-pen.xy)*q;
        diff-=move*clamp(dot(diff,move)/(dot(move,move)+.000001),0.,1.);
        float nearPen=exp(-dot(diff,diff)*470.)*force;
        vec2 v=texture(flow,uv).rg-.5;
        vec2 whirl=vec2(sin(uv.y*33.+time*2.+sin(uv.x*11.)),cos(uv.x*35.-time+sin(uv.y*17.)));
        vec2 back=uv-(v*.033+whirl*.0009)/q;
        vec3 a=texture(flow,back).rgb;
        vec2 vel=(a.rg-.5)*.967+nearPen*(move*1.65+vec2(-diff.y,diff.x)*2.7)+whirl*.006;
        float ink=max(a.b*.957,nearPen*.54);
        color=vec4(vel+.5,ink,1.);
      }`);
      const wash=program(vert,`#version 300 es
      precision highp float;
      in vec2 uv;
      uniform sampler2D flow,image;
      uniform float time,fade;
      out vec4 color;
      void main(){
        vec3 f=texture(flow,uv).rgb;
        vec2 a=uv.yx*8. + time*vec2(.31,-.41);
        vec2 drift=sin(a+sin(a.yx*1.68+time*.24)+sin(uv.yx*20.+time*.53)*.31);
        vec2 p=uv+drift*.011-(f.rg-.5)*.18*smoothstep(.002,.18,f.b);
        vec3 base=texture(image,p).rgb;
        vec3 ripple=texture(image,p+.004*sin(uv.yx*29.-time)).rgb;
        color=vec4(mix(vec3(.031,.035,.03),base*.78+ripple*.22,fade)+f.b*vec3(.93,.91,.85),1.);
      }`);
      const dust=program(`#version 300 es
      precision highp float;
      layout(location=0) in vec4 point;
      uniform float time,amount,scale;
      out float lum;
      void main(){
        vec2 pt=point.xy;
        float a=point.z*6.283+time*.11;
        vec2 off=vec2(cos(a+sin(pt.y*15.)),sin(a+pt.x*9.))*point.w;
        pt+=off*(1.-amount)*.9;
        pt.y+=sin(pt.x*16.+time*.8+point.z)*.006;
        gl_Position=vec4(pt*2.-1.,0.,1.);
        gl_PointSize=max(1.,(.55+point.w*point.w*1.4)*scale);
        float mask=smoothstep(.07,.23,pt.y) * (1.-smoothstep(.78,.86,pt.y));
        float label=length((pt-vec2(.22,.49))*vec2(3.2,3.8));
        lum=(.065+point.z*.14)*mask*mix(.26,1.,smoothstep(.3,1.,label));
      }`,`#version 300 es
      precision highp float;
      uniform float show;
      in float lum;
      out vec4 color;
      void main(){color=vec4(vec3(1.,.96,.84)*lum*show,1.);}`);
      function texture(x,y,source) {
        const tex=gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D,tex);
        for(const opt of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,opt,gl.LINEAR);
        for(const opt of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,opt,gl.CLAMP_TO_EDGE);
        if(source) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
        else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,x,y,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
        return tex;
      }
      const tex = [texture(384,256),texture(384,256)];
      const targets = tex.map(img=>{
        const f=gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER,f);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,img,0);
        gl.clearColor(.5,.5,0,1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        return f;
      });
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      let brush, turn=0, count=0;
      const points=gl.createBuffer();
      function reset() {
        c.width=w;c.height=h;
        if(brush) gl.deleteTexture(brush);
        brush=texture(w,h,hero);
        count = portrait ? 52000 : 205000;
        const coords=new Float32Array(count*4);
        for(let j=0;j<count;j++){
          const x=random(), i=floor(random()*4);
          const y=j>count*.8 ? base+random()**2*.19 :
            min(base,.125+ridge(i,x)*.81+random()**2*.205);
          coords.set([x,y,random(),random()],4*j);
        }
        gl.bindBuffer(gl.ARRAY_BUFFER,points);
        gl.bufferData(gl.ARRAY_BUFFER,coords,gl.STATIC_DRAW);
        gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
        gl.enableVertexAttribArray(0);
      }
      const loc=(prog,name)=>gl.getUniformLocation(prog,name);
      function draw(p) {
        if (gl.isContextLost()) return false;
        gl.useProgram(advect);
        gl.bindFramebuffer(gl.FRAMEBUFFER,targets[1-turn]);
        gl.viewport(0,0,384,256);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D,tex[turn]);
        gl.uniform4f(loc(advect,'pen'),...prior,...tip);
        gl.uniform1f(loc(advect,'force'),force);
        gl.uniform1f(loc(advect,'aspect'),w/h);
        gl.uniform1f(loc(advect,'time'),t);
        gl.drawArrays(gl.TRIANGLES,0,3);
        turn = 1-turn;
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
        gl.viewport(0,0,w,h);
        gl.useProgram(wash);
        gl.bindTexture(gl.TEXTURE_2D,tex[turn]);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D,brush);
        gl.uniform1i(loc(wash,'image'),1);
        gl.uniform1f(loc(wash,'time'),t);
        gl.uniform1f(loc(wash,'fade'),1-smooth(.05,.235,p));
        gl.drawArrays(gl.TRIANGLES,0,3);
        if(p>.055) {
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE,gl.ONE);
          gl.useProgram(dust);
          gl.uniform1f(loc(dust,'amount'),smooth(.1,.22,p)-smooth(.27,.39,p));
          gl.uniform1f(loc(dust,'time'),t);
          gl.uniform1f(loc(dust,'show'),smooth(.055,.22,p)*(1.-smooth(.29,.4,p)));
          gl.uniform1f(loc(dust,'scale'),min(1.8,w/1440+.13));
          gl.drawArrays(gl.POINTS,0,count);
          gl.disable(gl.BLEND);
        }
        output.save();
        output.translate(0,h);
        output.scale(1,-1);
        output.drawImage(c,0,0);
        output.restore();
        return true;
      }
      c.addEventListener('webglcontextlost',()=>{fx=null;canvas.dataset.renderer='canvas';lastDraw=-1;});
      return {draw,reset};
    } catch(ex) {
      console.warn('Ink uses its 2D renderer.',ex);
    }
  }
  function drawFallback(p) {
    const r=1+sin(t*.56)*.014;
    output.drawImage(hero,w*(1-r)*.65,h*(1-r)*.46,w*r,h*r);
    if(p>.05) {
      output.fillStyle='rgba(8,9,8,'+smooth(.05,.235,p)+')';
      output.fillRect(0,0,w,h);
      output.fillStyle='rgba(247,236,211,'+(.5*smooth(.05,.22,p))+')';
      seed=15;
      const release=1-smooth(.08,.23,p)+smooth(.265,.39,p);
      for(let i=0;i<19000;i++) {
        const x=random(), y=min(base,ridge(i%4,x)+random()**2*.25);
        output.fillRect(x*w,h*(y+sin(t+x*12)*.009+(random()-.5)*release),1.2,1.2);
      }
    }
    for(const track of tracks) {
      const elapsed=t-track.t;
      const d=h*(.01+elapsed*.059);
      if(elapsed<1.25) haze(output,track.x*w,track.y*h-elapsed*22,d,d,'rgba(235,230,214,'+(.61-elapsed*.47)+')');
    }
  }
  function resize(){
    const rect=canvas.getBoundingClientRect();
    if(!rect.width || !rect.height) return;
    const density=min(devicePixelRatio||1,2,sqrt(2100000/(rect.width*rect.height)),2200/max(rect.width,rect.height));
    const width=max(1,Math.round(rect.width*density)),height=max(1,Math.round(rect.height*density));
    if(w===width && h===height) return;
    w=canvas.width=width;h=canvas.height=height;
    portrait=w/h<.93;centre=portrait?.34:.42;base=.665;
    hero=dryBrush();
    landscape();
    const paperCtx=surface();
    paperCtx.fillStyle='#f4efe6';
    paperCtx.fillRect(0,0,w,h);
    for(let j=0;j<4;j++){
      const wash=paperCtx.createLinearGradient(0,h*.61,0,h);
      wash.addColorStop(0,'rgba(39,44,39,.15)');
      wash.addColorStop(1,'rgba(39,44,39,.02)');
      paperCtx.fillStyle=wash;
      paperCtx.beginPath();
      paperCtx.moveTo(0,h);
      for(let i=0;i<=w;i++) {
        const y=1.028+.051*j-.35*smooth(.02,.54,abs(i/w-.47))
          +.16*rough(9*i/w+6*j)+.073*sin(i/w*14+j*3);
        paperCtx.lineTo(i,h*y);
      }
      paperCtx.lineTo(w,h);
      paperCtx.fill();
    }
    paper=paperCtx.canvas;
    const noise=surface(192,192);
    const pixels=noise.createImageData(192,192);
    for(let i=0;i<pixels.data.length;i+=4){
      pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=random()>.5?255:0;
      pixels.data[i+3]=random()*9;
    }
    noise.putImageData(pixels,0,0);
    grain=output.createPattern(noise.canvas,'repeat');
    if(fx) fx.reset();
    canvas.dataset.renderer=fx?'webgl2':'canvas';
    lastDraw=-1;
  }
  function render(now){
    frame=0;
    if(document.hidden || window.inkVisible===false) return;
    const p=clamp(Number(window.inkProgress)||0);
    const moving = !reduced.matches && p<.705;
    if(moving || p!==previousP || lastDraw<0){
      if(w && (p!==previousP || lastDraw<0 || now-lastDraw>31)){
        if(moving) t+=min(.033,(now-previous)/1000);
        lastDraw=now;
        previousP=p;
        if(p<.4) {
          if(!fx || !fx.draw(p)) drawFallback(p);
          prior=tip;
          force*=.72;
        }
        if(p>.294 && p<.705) {
          output.globalAlpha=smooth(.294,.4,p);
          drawValley(p);
          output.globalAlpha=1;
        }
        if(p>.57) {
          output.globalAlpha=smooth(.57,.705,p);
          output.drawImage(paper,0,0);
          output.globalAlpha=1;
        }
        output.fillStyle=grain;
        output.fillRect(0,0,w,h);
        previous=now;
      }
    }
    if(moving) wake();
  }
  function wake(){if (!frame) frame=requestAnimationFrame(render);}
  window.addEventListener('pointermove',e=>{
    if(reduced.matches || window.inkVisible===false || previousP>.4) return;
    const rect=canvas.getBoundingClientRect();
    tip=[(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height];
    if(force<.01) prior=tip;
    force=1;
    tracks.push({x:tip[0],y:tip[1],t});
    if(tracks.length>50) tracks.shift();
  },{passive:true});
  let timer;
  function schedule(){clearTimeout(timer);timer=setTimeout(()=>{resize();wake();},170);}
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('scroll',wake,{passive:true});
  document.addEventListener('visibilitychange',wake);
  reduced.addEventListener('change',wake);
  if('ResizeObserver' in window) new ResizeObserver(schedule).observe(canvas);
  fx=createGPU();
  resize();
  wake();
})();
