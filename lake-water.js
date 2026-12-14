'use strict';
/* The camera faces a flat shoreline. Only the plane below the pier is animated.
   A small band of calm water at the horizon keeps the building and boat still. */
window.inletSurface = (dialog, reduced) => {
  const canvas = dialog.querySelector('.waves');
  const scene = dialog.querySelector('.waterscape');
  const paper = dialog.querySelector('.float-wrap');
  const layer = dialog.querySelector('.letter-layer');
  const shore=scene.querySelector('.shore-bank');
  const vertex = `
    attribute vec2 point;
    varying vec2 uv;
    void main(){
      gl_Position=vec4(point,0.,1.);
      uv=vec2(.5*point.x+.5, .5-.5*point.y);
    }`;
  const frag = `
    precision highp float;
    varying vec2 uv;
    uniform sampler2D lake,grain;
    uniform vec4 area;
    uniform vec4 letter;
    uniform vec3 impulses[5];
    uniform float tick,aspect;
    float randwave(vec2 p){return texture2D(grain,p/256.).r-.5;}
    vec2 swell(vec2 p,vec2 direction,float k,float speed,float steepness){
      return direction*steepness*cos(k*dot(p,direction)-speed*tick);
    }
    void main(){
      float v=uv.y;
      float depth=1./(.26+v);
      vec2 p=vec2((uv.x-.50)*aspect,2.)*depth;
      vec2 q=p*vec2(3.,10.);
      vec2 wave=swell(p,vec2(.11,.994),26.,1.63,.19)
              + swell(p,vec2(-.28,.96),54.,2.36,.24)
              + swell(p,vec2(.52,.85),40.,-1.9,.15);
      float n=randwave(q+vec2(-.13,.45)*tick);
      float detail=randwave(2.6*q+vec2(tick*.49,.97*tick)+n*1.65);
      float micro=randwave(q*vec2(9.,4.8)+vec2(tick*.55,-tick*.8));
      float small=randwave(q*vec2(14.,11.)+vec2(-tick*.7,tick*1.4));
      wave.y+=n*.85+detail*.72+micro*.28+small*.14;
      wave.x+=detail*.57+micro*.23;
      float rim=0.;
      for(int i=0;i<5;i++) {
        vec3 hit=impulses[i];
        float age=tick-hit.z;
        if(age>0. && age<2.9){
          vec2 d=(uv-hit.xy)*vec2(aspect,1.95/(.58+.6*hit.y));
          float r=length(d);
          float dist=r-.385*age;
          float envelope=exp(-dist*dist*115.-age*1.24)*smoothstep(.0,.18,age);
          float ring=sin(69.*dist+.35*n)*envelope;
          wave+=d/max(.001,r)*ring*3.8;
          rim+=ring*.17;
        }
      }
      float shoal=smoothstep(.01,.26,v);
      vec2 distortion=wave*vec2(.007,.008)*(.38+v)*shoal;
      vec2 surface=uv+distortion;
      vec3 photo=texture2D(lake,area.xy+surface*area.zw).rgb;
      vec3 normal=normalize(vec3(wave.x*.20,1.,wave.y*.24));
      vec3 eye=normalize(vec3(-p.x,1.,p.y));
      float fresnel=pow(1.-max(0.,dot(eye,normal)),4.);
      float flash=pow(max(0.,dot(normal,normalize(vec3(-.06,1.,.20)))),150.);
      vec3 glow=vec3(.79,.87,1.);
      photo+=shoal*(rim*glow+.056*(fresnel-.31)*glow+.019*wave.y+
             (.028+.11*pow(max(0.,micro+small),3.))*flash*glow);
      // Light from the underside of the floating letter caught in the moving surface.
      float x=uv.x-letter.x;
      float dist=(v-letter.z)-.061;
      float reflectionX=abs(x+(.038*wave.x+.026*detail+.027*micro)*(1.+max(dist,0.)));
      float d=dist+(.064*wave.y+.029*micro)*(1.+abs(dist));
      float edge=1.-smoothstep(.84,1.07,reflectionX/max(.01,letter.y));
      float shade=(1.-smoothstep(.0,.26,abs(dist+.018)))*edge;
      float visibility=smoothstep(-.02,.025,d)*exp(-6.*max(0.,d));
      float band=smoothstep(.025,.08,d)*(1.-smoothstep(.17,.23,d));
      vec3 echo=mix(vec3(.96,.9,.78),vec3(.08,.19,.24),band*(1.-smoothstep(.78,.92,reflectionX/letter.y)));
      photo*=1.-.31*letter.a*shade;
      photo=mix(photo,echo,letter.a*edge*visibility*(.43+.14*detail+.12*micro));
      gl_FragColor=vec4(photo,1.);
    }`;
  let gl, brush, program, textures=[], pos={}, loaded=false;
  let running=false, ready=false, raf=0, last=0, sec=0;
  let width,height,cut,extent,area,lastTap=0,pier=false,hideTimer;
  const hits=new Float32Array(15).fill(-8);
  function bindGL(){
    // WebKit can discard an idle WebGL buffer. Static views need only one paint.
    if(reduced.matches){brush=canvas.getContext('2d',{alpha:false});return;}
    gl=canvas.getContext('webgl',{antialias:false,alpha:false,preserveDrawingBuffer:false,powerPreference:'low-power'});
    if(!gl){brush=canvas.getContext('2d',{alpha:false});return;}
    program=gl.createProgram();
    for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,frag]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,code);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const index=gl.getAttribLocation(program,'point');
    gl.enableVertexAttribArray(index);gl.vertexAttribPointer(index,2,gl.FLOAT,false,0,0);
    for (const name of ['area','tick','aspect','letter','impulses[0]']){
      pos[name]=gl.getUniformLocation(program,name);
    }
    for(const [i,name] of ['lake','grain'].entries()){
      gl.activeTexture(gl.TEXTURE0+i);
      const tx=gl.createTexture();textures.push(tx);gl.bindTexture(gl.TEXTURE_2D,tx);
      for(const filter of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,filter,gl.LINEAR);
      for(const edge of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,edge,i===1?gl.REPEAT:gl.CLAMP_TO_EDGE);
      if(i===1) {
        let seed=211,grid=new Uint8Array(256*256);
        for(let k=0;k<grid.length;k++){seed=seed*16807%2147483647;grid[k]=seed%256;}
        gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,256,256,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,grid);
      }else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,shore);
      gl.uniform1i(gl.getUniformLocation(program,name),i);
    }
  }
  function measure(){
    if(!running||!ready)return;
    width=scene.clientWidth;height=scene.clientHeight;
    if(!width||!height)return;
    const phone=width<=760&&height>width;
    const portrait=width/height<.92;
    // Kakidai's original is 3000 × 1828. Do not mirror it or animate the bridge.
    const edge=.646;
    const surfaceStart=phone?.335:portrait?.51:.612;
    cut=Math.round(height*surfaceStart);
    extent=height-cut;
    const density=Math.min(devicePixelRatio||1,Math.sqrt((gl?1050000:530000)/(extent*width)));
    canvas.width=Math.round(width*density);canvas.height=Math.round(extent*density);
    canvas.style.height=extent+'px';
    gl?.viewport(0,0,canvas.width,canvas.height);
    const ratio=shore.naturalWidth/shore.naturalHeight;
    const W=Math.max(width/(phone?.31:portrait?.46:.565),cut/edge*ratio);
    const H=W/ratio;
    const left=width*(phone?.37:portrait?.763:.658)-W*.729;
    Object.assign(shore.style,{width:W+'px',height:H+'px',left:left+'px',top:(cut-H*edge)+'px'});
    area=[-left/W,edge,width/W,.181];
    draw();
  }
  function fallback(ctx,L){
    const w=canvas.width,h=canvas.height;
    const drawView=()=>{
      const im=shore,[left,y,sx,sy]=area;
      ctx.globalAlpha=1;
      if(reduced.matches){
        ctx.drawImage(im,left*im.naturalWidth,y*im.naturalHeight,sx*im.naturalWidth,sy*im.naturalHeight,0,0,w,h);
      } else {
        for(let j=0;j<h;j+=3){
          const v=j/h;
          const dy=(Math.sin(153*v+sec*1.42)+Math.cos(61*v-sec*1.07))*.003*v;
          const dx=(Math.sin(117*v+sec*1.25)+Math.cos(89*v-sec*.89))*.006*v;
          ctx.drawImage(im,left*im.naturalWidth,im.naturalHeight*(y+sy*(v+dy*(1-v))),sx*im.naturalWidth,sy*im.naturalHeight*3.3/h,dx*w-7,j,w+14,3.2);
        }
      }
    };
    drawView();
    const base=L[2]+.056;
    for(let y=0;y<.36;y+=.006){
      ctx.globalAlpha=(.24+.11*Math.sin(sec+322*y))*L[3]*Math.exp(-y*8);
      ctx.fillStyle=y<.078?'#fff2d6':'#4f6060';
      ctx.fillRect((L[0]-L[1]+.018*Math.sin(sec+400*y))*w,h*(base+y+.025*Math.sin(sec*2+y*235)),w*L[1]*2,Math.max(1,h*.005));
    }
    for(let n=0;n<15;n+=3){
      let age=sec-hits[n+2];if(age<0||age>2.6)continue;
      ctx.strokeStyle='#ffefc9';ctx.lineWidth=1.5;
      for(let i=0;i<3;i++){
        const r=(age-i*.18)*h*.31;if(r<0)continue;
        ctx.globalAlpha=Math.exp(-age*1.6)*.7;ctx.beginPath();ctx.ellipse(hits[n]*w,hits[n+1]*h,r,r*.4,0,0,Math.PI*2);ctx.stroke();
      }
    }
    ctx.globalAlpha=1;
  }
  function draw(){
    if(!running||!ready||!width)return;
    const rect=paper.getBoundingClientRect();
    const L=[(rect.x+rect.width/2)/width,rect.width*.5/width,(rect.bottom-cut)/extent,
      parseFloat(getComputedStyle(paper).opacity)*parseFloat(getComputedStyle(layer).opacity)];
    if(gl){
      gl.uniform1f(pos.tick,sec);gl.uniform1f(pos.aspect,width/extent);
      gl.uniform4fv(pos.area,area);gl.uniform4fv(pos.letter,L);
      gl.uniform3fv(pos['impulses[0]'],hits);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }else if(brush)fallback(brush,L);
  }
  function loop(now){
    raf=0;
    if(!ready||!running||document.hidden||pier)return;
    if(reduced.matches){draw();return;}
    if(now-last>1000/(gl?31:24)){
      sec+=(last?Math.min(100,now-last):16)*.001;
      last=now;draw();
    }
    if(!reduced.matches)raf=requestAnimationFrame(loop);
  }
  function wake(){
    if(!ready||!running)return;
    cancelAnimationFrame(raf);draw();raf=requestAnimationFrame(loop);
  }
  function touch(event){
    if(!ready||!running||reduced.matches||dialog.dataset.view==='pier'||event.clientY<cut)return;
    if(event.type==='pointermove'&&(event.pointerType!=='mouse'||performance.now()-lastTap<310))return;
    lastTap=performance.now();
    hits.copyWithin(0,3);
    hits.set([event.clientX/width,(event.clientY-cut)/extent,sec],12);
  }
  function poster(){
    canvas.hidden=true;
    shore.style.cssText='';
  }
  function init(){
    if(loaded)return;
    canvas.hidden=true;
    loaded=true;
    shore.decode().then(()=>{
      bindGL();
      if(!gl&&!brush)throw Error('No canvas');
      canvas.hidden=false;
      ready=true;measure();wake();
    }).catch(poster);
  }
  scene.addEventListener('pointerdown',touch);
  scene.addEventListener('pointermove',touch);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;poster();});
  canvas.addEventListener('webglcontextrestored',()=>{bindGL();canvas.hidden=false;ready=true;measure();wake();});
  new ResizeObserver(measure).observe(scene);
  reduced.addEventListener('change',wake);
  document.addEventListener('visibilitychange',wake);
  return {
    start(){running=true;pier=dialog.dataset.view==="pier";last=0;hits.fill(-8);init();measure();wake();},
    wake,
    stop(){running=false;clearTimeout(hideTimer);cancelAnimationFrame(raf);},
    changeView(view){
      clearTimeout(hideTimer);
      if(view==='pier'){
        hideTimer=setTimeout(()=>{pier=true;cancelAnimationFrame(raf);},reduced.matches?0:960);
      }else{
        pier=false;
        last=0;
        hits.fill(-8);
        wake();
      }
    }
  };
};