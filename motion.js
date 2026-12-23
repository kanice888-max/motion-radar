// Original studio studies. All graphics are generated locally.
'use strict';
const Studio = (() => {
  const {PI, sin, cos, min, max, sqrt, abs, pow} = Math, tau = 2 * PI;
  const clamp = v => min(1,max(0,v));
  function circle(g,x,y,r,fill) {
    g.beginPath(); g.arc(x,y,r,0,tau); g.fillStyle=fill; g.fill();
  }
  function gradient(g,colors) {
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color)); return g;
  }
  function sheet(g,fill) {
    g.fillStyle=fill;g.fillRect(-500,-500,1000,1000);
  }
  // Project a trefoil tube, caching the surface normals for a moving studio reflection.
  let chrome;
  function knotSurface(){
    const size=640, n=size*size, zbuf=new Float32Array(n).fill(-999);
    const nx=new Float32Array(n),ny=new Float32Array(n),R=61;
    for(let j=0;j<1800;j++){
      const t=tau*j/1800, a=sin(t)+2*sin(2*t), b=cos(t)-2*cos(2*t);
      const x=320+82*(a*.96+b*.28), y=295+74*(a*.28-b*.96), z=93*sin(3*t);
      for(let iy=Math.ceil(y-R);iy<y+R;iy++){
        const dy=iy-y,q=R*R-dy*dy,d=sqrt(q);
        for(let ix=Math.ceil(x-d);ix<x+d;ix++){
          const dx=ix-x, k=iy*size+ix,depth=z+sqrt(q-dx*dx);
          if(depth>zbuf[k]){zbuf[k]=depth; nx[k]=dx/R;ny[k]=dy/R}
        }
      }
    }
    const map=[], surface=document.createElement('canvas');
    surface.width=surface.height=size;
    const ctx=surface.getContext('2d'), im=ctx.createImageData(size,size);
    for(let k=0;k<n;k++){
      if(zbuf[k]<-900)continue;
      const x=nx[k], y=ny[k], z=sqrt(max(0,1-x*x-y*y));
      const rx=2*z*x,ry=2*z*y,rz=z*z*2-1;
      const u=ry*.86+rz*.24+rx*.32+sin(rx*5+rz*3)*.12;
      const v=rx*.8-rz*.45-ry*.27;
      const ambient=clamp((zbuf[k]+100)/200);
      map.push(k*4, u,v, (1-z)**3,ambient);
      im.data[k*4+3]=255;
    }
    chrome={map:new Float32Array(map),surface,ctx,im};
  }
  function metal(g,t,p){
    sheet(g,'#101012');
    if(!chrome)knotSurface();
    const {map,surface,im,ctx}=chrome, c=im.data, shift=.11*sin(t*.82)+p*.16;
    for(let i=0;i<map.length;i+=5){
      const k=map[i],u=map[i+1]+shift,v=map[i+2],edge=map[i+3],a=map[i+4];
      const strip=clamp((.29-abs(u+.48)) * 20), ribbon=clamp((.09-abs(u-.33))*45);
      const left=clamp((.26-abs(v+.66-shift))*12);
      const L=(26+45*(1-u)+strip*(154+u*70)-100*clamp((u+.27)*7)*clamp((.21-u)*6)+ribbon*178+
        150*left+210*clamp((.052-abs(v-.73+shift))*45)+78*clamp((u-.64)*12)+edge*200)*(a*.36+.72);
      c[k]=L*.97;c[k+1]=L;c[k+2]=L*1.045+4;
    }
    ctx.putImageData(im,0,0);
    g.rotate(.13*sin(t*.64)+p*.26);g.drawImage(surface,-254,-248,508,508);
  }
  const letter=document.createElement('canvas');
  letter.width=1300;letter.height=370;
  const type=letter.getContext('2d');
  type.fillStyle='#ffefdc';type.font='1000 396px Arial, sans-serif';
  type.textBaseline='middle';type.textAlign='center';type.letterSpacing='-24px';
  type.fillText('Echo',625,203);
  function echo(g,t,p){
    sheet(g,'#fa4c21');
    const a=t*1.2+p*3;
    for(let i=-3;i<=3;i++){
      const h=109+60*cos(i*1.3-sin(a)*1.8), center=i*108+42*sin(i*1.3-sin(a)*1.8);
      for(let x=-355;x<355;x+=2){
        const y=24*sin(x*.009+a+i*.18)-.092*x;
        g.drawImage(letter,(x+355)/710*1300,0,4.1,370,x,center+y-h*.5,2.25,h);
      }
    }
  }
  function knob(g,t,p){
    sheet(g,gradient(g.createLinearGradient(-260,-245,245,230),['#f2f1ed','#e4e3df','#d4d2cd']));
    g.save();
    for(let j=0;j<=60;j++){
      const r=-PI*.78+PI*1.56*j/60;
      g.save();g.rotate(r);
      g.fillStyle=j%5?'#a5a5a0':'#51514d';
      g.fillRect(-1.1,-177,2.2,j%5?8:15);g.restore();
    }
    g.shadowOffsetY=14;g.shadowBlur=22;g.shadowColor='#5148396b';
    circle(g,0,0,145,gradient(g.createLinearGradient(0,-143,0,145),['#c1c0ba','#ffffff']));
    g.shadowColor='transparent';
    circle(g,0,0,141,gradient(g.createLinearGradient(-30,-145,30,140),['#888782','#d6d4ce','#faf9f5']));
    circle(g,0,0,133,'#272727');
    g.shadowOffsetX=9;g.shadowOffsetY=16;g.shadowBlur=22;g.shadowColor='#18130f91';
    circle(g,0,0,126,'#181818');g.shadowColor='transparent';
    g.translate(-3,-7);
    const ang=.71+.54*sin(t*.86)+p*1.76;
    for(let i=0;i<150;i++){
      const s=100+cos(i*6.2)*8;
      g.save();g.rotate(i*tau/150+ang);
      g.fillStyle='rgb('+s+','+s+','+s+')';g.fillRect(-1,-132,1.7,10);g.restore();
    }
    circle(g,0,0,127,gradient(g.createLinearGradient(-98,-110,80,116),['#898989','#242424','#0f0f0f']));
    circle(g,0,0,124,gradient(g.createLinearGradient(-80,-125,80,125),['#494948','#252525','#121212']));
    for(let r=5;r<124;r+=1.35){
      g.strokeStyle='rgba(255,255,255,.043)';g.lineWidth=.68;g.beginPath();g.arc(0,0,r,0,tau);g.stroke();
    }
    g.rotate(ang);g.shadowOffsetX=0;g.shadowOffsetY=0;g.shadowColor='#ff602655';g.shadowBlur=9;
    g.fillStyle='#ff601c';g.beginPath();g.roundRect(-4,-112,8,36,5);g.fill();
    g.restore();
    circle(g,0,173,5.5,'#ff551f');
  }
  function wave(g,t,p){
    sheet(g,gradient(g.createLinearGradient(0,-260,0,260),['#173ded','#123fff','#0718ac']));
    for(let i=0;i<65;i++){
      const v=i/64;
      g.beginPath();
      for(let x=-370;x<=370;x+=4){
        const y=94*sin(x*.010+t*.8+v*3+p*2)+65*sin(x*.0063-v*3.3+t*.5)+(v-.5)*216;
        g.lineTo(x,y);
      }
      g.strokeStyle='rgba(246,255,255,'+(.86-.55*v)+')';g.lineWidth=1.35;g.stroke();
    }
  }
  function fan(g,t,p){
    sheet(g,'#f2c3d4');
    g.rotate(t*.18+p*1.8);
    for(let j=0;j<42;j++){
      const a=j*tau/42;g.save();g.rotate(a);
      g.translate(126,0);g.rotate(a*1.5+t*.46);
      const h=91+16*cos(a*3+t*.92);
      g.fillStyle=gradient(g.createLinearGradient(-19,-h,20,h),['#0f0e11','#242028','#0b0a0b']);
      g.strokeStyle='#f8ccdc';g.lineWidth=1.5;
      g.beginPath();g.roundRect(-21,-h,42,h*2,10);g.fill();g.stroke();g.restore();
    }
  }
  function bloom(g,t,p){
    sheet(g,'#0b0a13');g.rotate(-.44+p*.52);
    g.globalCompositeOperation='screen';
    for(let i=0;i<4;i++){
      g.save();
      g.translate(-120+85*i+70*sin(t+i),30*sin(i*2+t*.6));g.scale(1,.48);
      const r=245+32*sin(t*.9+i);
      const fill=g.createRadialGradient(0,0,0,0,0,r);
      const color=['#304cff','#8740ff','#ed3653','#ff741e'][i];
      fill.addColorStop(0,'#fff2d6');fill.addColorStop(.16,color);fill.addColorStop(1,color+'00');
      circle(g,0,0,r,fill);g.restore();
    }
    g.filter='none';g.fillStyle=gradient(g.createLinearGradient(-340,0,340,0),['#ffffff00','#fff','#ffffff00']);
    g.fillRect(-340,-1,680,2);
  }
  const draw={metal,echo,knob,wave,fan,bloom};
  const running=new Map();
  let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,frame=0,last=0;
  const view=new IntersectionObserver(entries=>{
    for(const e of entries){
      const s=running.get(e.target);
      if(!s)continue;
      s.visible=e.isIntersecting;
      if(s.visible){
        const scale=s.detail?1.5:s.canvas.clientWidth<175?.4:1.2;
        s.canvas.width=710*scale;s.canvas.height=500*scale;
        paint(s);
      }else{s.canvas.width=s.canvas.height=1}
    }
    wake();
  },{rootMargin:'120px'});
  function paint(s){
    const {g,canvas,key}=s;
    const w=canvas.width,h=canvas.height;
    g.save();g.translate(w/2,h/2);g.scale(w/710,h/500);
    draw[key](g,s.time,s.p);g.restore();
  }
  function tick(now){
    frame=0;
    if(document.hidden)return;
    const diff=now-last;
    if(diff<42){wake();return}
    last=now;
    let more=false,modal=document.querySelector('dialog[open]');
    for(const [c,s] of running){
      if(!s.visible || (modal&&!s.detail)) continue;
      if(paused&&!s.once&&!s.dirty)continue;
      if(!paused||s.once){s.time+=min(70,diff)/1000;s.once=max(0,s.once-diff)}
      s.p+=(s.goal-s.p)*.21;s.dirty=abs(s.goal-s.p)>.001;
      paint(s);more=true;
    }
    if(more)wake();
  }
  function wake(){if(!frame)frame=requestAnimationFrame(tick)}
  document.addEventListener('visibilitychange',wake);
  function attach(parent,key,detail=false){
    if(!Object.hasOwn(draw,key))key='wave';
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=1;
    canvas.setAttribute('aria-hidden','true');parent.prepend(canvas);
    const s={g:canvas.getContext('2d',{alpha:false}),canvas,key,p:0,goal:0,visible:false,detail,time:0,once:0};
    running.set(canvas,s);view.observe(canvas);
    canvas.onpointermove=e=>{
      if(e.pointerType==='touch'&&!detail)return;
      const r=canvas.getBoundingClientRect();s.goal=(e.clientX-r.left)/r.width*2-1;s.dirty=true;wake();
    };
    canvas.onpointerleave=()=>{s.goal=0;s.dirty=true;wake()};
  }
  function clear(detail=false){
    for(const [c,s] of running)if(detail===s.detail){view.unobserve(c);running.delete(c);c.remove()}
    wake();
  }
  return {attach,clear,wake,keys:Object.keys(draw),get paused(){return paused},
    toggle(){paused=!paused;wake()},
    restart(){for(const s of running.values())if(s.detail){s.time=0;s.once=2500}wake()}
  };
})();
