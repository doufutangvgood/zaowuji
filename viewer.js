(()=>{
const c=$('#scene'),statusBox=$('#state'),ring=$('#target')
const gl=c.getContext('webgl2',{preserveDrawingBuffer:true,premultipliedAlpha:false,antialias:true})
const parts=Array.from({length:14},(_,i)=>({i,x:0,z:0,vx:0,vz:0,roll:0}))
let yaw=.2,pitch=.145,zoom=1,focus=0,hover=0,drag,scale,W,H,cy,raf,last=0,pinch
let program,meshes=[],pointers=new Map()
function message(s){statusBox.textContent=s}
function nameOf(i){return i===13?'塔顶':'第 '+String(i).padStart(2,'0')+' 层'}
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\n'+src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s)}
async function start(){
 if(!gl)throw Error('请使用支持 WebGL 2 的浏览器')
 program=gl.createProgram()
 shader(gl.VERTEX_SHADER,`layout(location=0) in vec4 pos;
 uniform vec4 model,view,offset,shift;
 out vec3 point;flat out int material;
 void main(){
 vec3 v=pos.xyz/200.;v.yz*=model.w;
 vec2 xy=mat2(model.x,model.y,-model.y,model.x)*v.xy;
 float h=v.z+model.z;
 vec2 yz=mat2(cos(shift.w),sin(shift.w),-sin(shift.w),cos(shift.w))*vec2(xy.y,h);
 xy+=shift.xy;xy.y=yz.x+shift.y;h=yz.y+shift.z;
 point=vec3(xy.x,h*view.x+xy.y*view.y,xy.y*view.x-h*view.y);
 point.xy=mat2(cos(offset.w),sin(offset.w),-sin(offset.w),cos(offset.w))*point.xy;gl_Position=vec4((point.xy+offset.xy)*view.zw,point.z*.001+offset.z,1.);
 material=int(pos.w);
 }`)
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 in vec3 point;flat in int material;out vec4 color;uniform vec2 flags;uniform bool finial;uniform bool eaveShell;
 void main(){
 vec3 n=normalize(cross(dFdx(point),dFdy(point)));
 vec3 base=vec3(.49,.555,.635);
 if(material==1)base=vec3(.61,.105,.155);
 if(material==2)base=eaveShell?vec3(.61,.105,.155):vec3(.84,.81,.74);
 if(material==3)base=vec3(.95,.89,.77);
 if(material==5)base=vec3(.98,.84,.67);if(material==4)base=finial?vec3(.74,.785,.835):vec3(.72,.54,.31);
 float l=.59+.41*max(0.,dot(n,normalize(vec3(-.55,.85,.42))))+.105*n.y;
 vec3 lit=base*l+vec3(.035,.04,.048);
 if(material==3||(material==2&&!eaveShell))lit=base*(.53+.47*max(0.,dot(n,normalize(vec3(-.55,.85,.42))))+.14*n.y)+vec3(.045);
 color=vec4(mix(lit,vec3(.99,.63,.27),flags.y),flags.x);
 }`)
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program)
 for(const src of packed){
 let buf=await new Response(new Blob([Uint8Array.from(atob(src),x=>x.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 let vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Int16Array(buf),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.SHORT,false,0,0);meshes.push([vao,buf.byteLength/8])
 }
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.DITHER);gl.clearColor(0,0,0,0)
 const loc=s=>gl.getUniformLocation(program,s)
 const m=loc('model'),v=loc('view'),o=loc('offset'),f=loc('flags'),finialLoc=loc('finial'),shellLoc=loc('eaveShell')
 function mesh(id,z,a=yaw,sign=1){const [vao,n]=meshes[id];gl.uniform1i(finialLoc,id===6?1:0);gl.uniform1i(shellLoc,id===1||id===2||id===4?1:0);gl.bindVertexArray(vao);gl.uniform4f(m,Math.cos(a),Math.sin(a),z-focus,sign);gl.drawArrays(gl.TRIANGLES,0,n)}
 // Heights and pitch from the v38B assembly, in model millimetres.
 const STEP=14.13333, BASE=88.033, ROOF=13, R=42
 const shadow=$('#shadows'),ctx=shadow.getContext('2d')
 const clamp=(t,a,b)=>Math.max(a,Math.min(b,t)),cos=()=>Math.cos(pitch)
 const height=i=>i===0?BASE:i===ROOF?125.88:STEP
 const sum=ids=>ids.reduce((s,i)=>s+height(i),0)
 const end=g=>g.z+sum(g.ids),cap=g=>g.ids.includes(ROOF)
 const fixed=g=>g.ids[0]===0
 const groupOf=i=>groups.find(g=>g.ids.includes(i))
 const baseGroup=()=>groupOf(0)
 const sx=x=>center+x*scale,sy=z=>cy-z*scale*cos()
 const link=(p,g)=>g.z+sum(g.ids.slice(0,g.ids.indexOf(p.i)))
 function group(ids,x,z,mode='rest'){return {ids,x,z,vx:0,vz:0,mode,roll:0,spin:0}}
 let groups=[group(parts.map(p=>p.i),0,0)],gravity=true,fanOpen=false,held=null,marker=null,flash=null
 let center,ceiling,speed=0,hoverAt=0,layoutBase
 for(const p of parts)p.z=link(p,groups[0])
 function shade(x,y,rx,ry,alpha){
 ctx.save();ctx.translate(x,y);ctx.scale(rx,ry)
 const gradient=ctx.createRadialGradient(0,0,0,0,0,1)
 gradient.addColorStop(0,'rgba(52,46,37,'+alpha+')');gradient.addColorStop(1,'rgba(73,60,47,0)')
 ctx.fillStyle=gradient;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 function draw(){
 if(film){renderFilm(performance.now());return}
 ctx.clearRect(0,0,W,H)
 if(gravity){
 const floor=sy(0)
 const grad=ctx.createLinearGradient(0,floor-30,0,floor+36)
 grad.addColorStop(0,'#a59d8500');grad.addColorStop(.55,'#a59d8512');grad.addColorStop(1,'#a59d8500')
 ctx.fillStyle=grad;ctx.fillRect(0,floor-30,W,66)
 }
 for(const g of groups){
 const p=parts[g.ids[0]],h=Math.max(p.z,0)
 if(gravity||h<1)shade(sx(p.x)+scale*4,sy(0)+2,scale*(53+Math.min(h*.2,22)),scale*(10+9*Math.abs(Math.sin(pitch))),.34/(1+h*.04))
 }
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 gl.uniform4f(v,cos(),Math.sin(pitch),2*scale/W,2*scale/H)
 for(const p of parts){
 const i=p.i,active=held&&held.ids.includes(i),glow=flash&&flash.ids.includes(i)?Math.max(0,1-(performance.now()-flash.time)/340):0
 gl.uniform4f(o,p.x+(center-W/2)/scale,(H/2-cy)/scale,active?-.55:0,p.roll)
 gl.uniform2f(f,(239+i)/255,active?.12:glow*.34+(i&&hover===i?.19:0))
 if(!i)mesh(0,0);else{
 const d=(zoom>1.7&&Math.abs(sy(p.z)-H*.5)<H*.22&&!drag)?2:0
 if(i===ROOF){mesh(1,p.z);mesh(6,p.z)}else{mesh(2+d,p.z);mesh(d?7:10,p.z);mesh(8,p.z);mesh(9,p.z)}
 for(let j=0;j<4;j++)mesh(3+d,p.z+7.53976,yaw+j*Math.PI/2,-1)
 }
 }
 if(marker&&held){
 Object.assign(ring.style,{display:'block',left:sx(marker.x)+'px',top:sy(marker.z+3)+'px',width:scale*76+'px',height:Math.max(9,scale*(6+Math.abs(Math.sin(pitch))*60))+'px',opacity:marker.lock?1:.48})
 }else ring.style.display='none'
 }
 // Each stack is an ordered list, so all thirteen eaves share the same interface.
 function socket(g,x,z,range=1){
 let best=null
 for(const b of groups){
 if(b===g||b.mode==='held'||b.mode==='flight')continue
 let at=b.z
 for(let k=0;k<=b.ids.length;k++){
 const top=k===b.ids.length
 if((!fixed(b)||k>0)&&!(top&&cap(b))&&(!cap(g)||top)){
 const zz=k===0?at-sum(g.ids):at
 if(zz>=-.01 && (k!==0||b.z>1)){
 const dx=x-b.x,dz=z-zz
 const distance=Math.hypot(dx,dz*cos())
 const r=Math.min(38,Math.max(23,42/scale))*range
 if(distance<r&&(!best||best.distance>distance)){
 best={to:b,k,x:b.x,z:zz,distance,lock:distance<r*.82,r}
 }
 }
 }
 if(!top)at+=height(b.ids[k])
 }
 }
 return best
 }
 function attach(g,s){
 const b=s.to
 if(b===g||!groups.includes(b))return
 if(s.k===0)b.z=s.z
 b.ids.splice(s.k,0,...g.ids)
 groups=groups.filter(a=>a!==g)
 flash={ids:[...g.ids],time:performance.now()}
 for(const i of g.ids){
 const p=parts[i]
 p.vx=clamp((b.x-p.x)*10,-210,210);p.vz=clamp((link(p,b)-p.z)*10,-210,210)
 }
 if(b.mode==='flight'&&b.z<=6){b.z=0;b.mode='rest'}
 if(b.mode!=='flight')b.vx=b.vz=0
 message(fixed(b)?'塔身 · 已接合':b.ids.length+' 件 · 已吸合')
 }
 function loose(p,whole=false,only=false){
 const b=groupOf(p.i),k=b.ids.indexOf(p.i)
 const n=(whole||(!only&&!fixed(b)&&k===0))?b.ids.length-k:1
 const ids=b.ids.splice(k,n)
 if(!b.ids.length)groups=groups.filter(a=>a!==b)
 const g=group(ids,p.x,p.z,'held')
 groups.push(g)
 for(const i of ids){parts[i].wait=0;parts[i].vx=parts[i].vz=0}
 return g
 }
 function release(g,vx,vz){
 g.mode='flight';g.vx=clamp(vx,-310,310);g.vz=clamp(vz,-260,260)
 g.roll=clamp(-g.vx*.00028,-.07,.07)
 }
 // Springs follow the hand. After release, air drag, gravity and contact friction take over.
 function step(g,dt){
 if(g===held&&drag){
 const mass=1+Math.sqrt(g.ids.length-1)*.16
 const k=1750/mass
 g.vx+=((drag.tx-g.x)*k-g.vx*1.62*Math.sqrt(k))*dt
 g.vz+=((drag.tz-g.z)*k-g.vz*1.62*Math.sqrt(k))*dt
 g.x+=g.vx*dt;g.z+=g.vz*dt
 g.roll=clamp(-g.vx*.00037,-.105,.105)/mass
 return
 }
 if(g.mode!=='flight')return
 g.roll*=Math.exp(-12*dt)
 const old=g.z
 g.vx*=Math.exp(-(gravity?3.9:6.4)*dt)
 g.vz=gravity?(g.vz-1140*dt)*Math.exp(-1.05*dt):g.vz*Math.exp(-6.4*dt)
 g.x+=g.vx*dt;g.z+=g.vz*dt
 if(Math.abs(g.x)>limit){g.x=clamp(g.x,-limit,limit);g.vx*=-.24}
 const high=Math.max(0,ceiling-sum(g.ids))
 if(g.z>high){g.z=high;g.vz=-Math.abs(g.vz)*.2}
 if(!gravity){
 let s=socket(g,g.x,g.z,.72)
 if(s&&s.lock&&Math.hypot(g.vx,g.vz)<160){attach(g,s);return}
 }
 for(const b of groups){
 if(b===g||b===held||(b.mode==='flight'&&(b.z>old||!gravity||Math.abs(g.x-b.x)>35)))continue
 let dx=g.x-b.x,top=end(b)
 if(Math.abs(dx)>82||g.z+sum(g.ids)<=b.z)continue
 if(gravity&&g.vz<=0&&old>=top-STEP*1.1&&!cap(b)&&Math.abs(dx)<39&&g.z<=top+5){
 attach(g,{to:b,k:b.ids.length});return
 }
 if(g.z<top-.4){
 if(gravity&&b.mode==='flight'&&g.vz>0)continue
 if(gravity&&g.vz<=0&&Math.abs(dx)<34&&!fixed(b)&&!cap(b)){
 attach(g,{to:b,k:b.ids.length});return
 }
 const dir=Math.sign(dx)||Math.sign(g.vx)||1
 let x=b.x+dir*83
 if(Math.abs(x)>limit)x=b.x-dir*83
 const valid=u=>Math.abs(u)<=limit&&groups.every(other=>other===g||other===held||other.mode==='flight'||end(other)<=g.z||other.z>=end(g)||Math.abs(other.x-u)>=82)
 if(!valid(x)){
 // A narrow screen may have space for only one pile on each side.
 const space=groups.flatMap(q=>[q.x-83,q.x+83]).filter(valid).sort((a,b)=>Math.abs(a-g.x)-Math.abs(b-g.x))
 if(space.length)x=space[0]
 else{
 const below=groups.filter(q=>q!==held&&q!==g&&!cap(q)&&q.mode==='rest'&&!fixed(q)).sort((a,b)=>Math.abs(a.x-g.x)-Math.abs(b.x-g.x))[0]
 if(below){attach(g,{to:below,k:below.ids.length});return}
 const sameSide=groups.find(q=>q!==held&&q!==g&&!fixed(q)&&cap(q)&&!cap(g))
 if(sameSide){attach(g,{to:sameSide,k:sameSide.ids.length-1});return}
 }
 }
 g.x=clamp(x,-limit,limit);g.vx=Math.sign(x-b.x)*Math.abs(g.vx)*.16
 }
 }
 if(g.z<=0){
 g.z=0;g.vz=Math.abs(g.vz)>68?Math.abs(g.vz)*.135:0
 g.vx*=Math.exp(-15*dt)
 }
 if((!gravity||g.z===0)&&Math.abs(g.vx)+Math.abs(g.vz)<1){
 g.mode='rest';g.vx=g.vz=0
 }
 }
 let film=null
 const tr=loc('shift')
 const lerp=(a,b,t)=>a+(b-a)*t
 function progress(t,a,b){let u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)}
 function orient(x=0,y=0,z=0,rx=0){gl.uniform4f(tr,x,y,z,rx)}
 function renderFilm(now){
 const l=film
 if(l.running){
 l.t+=Math.min(.09,Math.max(0,(now-l.prev)/1000));if(l.t>=24){l.t=24;pause(true)}
 }
 l.prev=now
 let t=Math.min(l.t,24-l.t),reverse=l.t>12,top=l.roof
 let split=progress(t,1,4.1),out=progress(t,1,2.4),move=progress(t,2.25,4.15),bracket=progress(t,3.7,5.6),turn=progress(t,5.7,6.9),lift=progress(t,6.9,8.1),ink=progress(t,8,9.8),flip=progress(t,9.3,11)
 let phone=W<=850&&H>390
 let centerX=W*(phone?.5:.615),centerY=H*(phone?.55:.477)
 const available=Math.min(W*(phone?.94:.64),H*(phone?.67:.81))
 let unit=available/(top?166+52*bracket:111+85*split+10*bracket)*l.zoom
 let angle=l.yaw+.35*progress(t,0,5.5)+.18*turn
 let el=clamp(l.angle+(top?.23:.56-.19*move),-1.38,1.46)
 const left=-51*move,right=47*move
 ctx.clearRect(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 gl.uniform4f(v,Math.cos(el),Math.sin(el),unit*2/W,unit*2/H)
 gl.uniform4f(o,(centerX-W/2)/unit,(H/2-centerY)/unit,0,0)
 function paint(id,x,z,rot=angle,sign=1,tilt=0,y=0,hot=0){
  gl.uniform2f(f,1,hot);orient(x,y,z,tilt);mesh(id,0,rot,sign)
 }
 let base=top?-58-14*split:-6+26*move
 let ex=top?0:left
 shade(centerX+ex*unit,centerY+unit*(top?72+20*bracket:56),unit*50,unit*6,.14)
 if(!top)shade(centerX+right*unit,centerY+unit*65,unit*40,unit*5,.13*move)
 if(top){paint(1,0,base);paint(6,0,base+28*split)}
 else paint(4,ex,base)
 for(let j=0;j<4;j++){
 let a=angle+Math.PI*j/2,dir=a-Math.PI/4
 let radius=10*bracket
 paint(5,ex+Math.cos(dir)*radius,base+7.54-(top?24:47)*bracket,a,-1,0,Math.sin(dir)*radius)
 }
 if(!top){
 let core=-6+25*out-75*move
 paint(7,right,core)
 paint(8,right,core+1.2*turn+108*lift,angle-1.1*turn,1,0,0,.12*(turn-lift))
 paint(9,right,core+56*ink,angle*(1-flip),1,-(Math.PI/2+el)*flip,0,.0)
 }
 orient()
 function label(text,x,z,dir,lead,opacity=1){
 if(phone||l.zoom>1.26||W<930||opacity<.05)return
 let X=centerX+x*unit,Y=centerY-z*unit*Math.cos(el)
 let x2=X+dir*lead*unit
 if(Y<12||Y>H-63||x2<70||x2>W-96)return
 ctx.save();ctx.globalAlpha=opacity;ctx.lineWidth=.8;ctx.strokeStyle='#968b77'
 ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(x2,Y);ctx.stroke()
 ctx.beginPath();ctx.arc(x2,Y,2,0,Math.PI*2);ctx.fillStyle='#ad432d';ctx.fill()
 ctx.fillStyle='#535952';ctx.font='13px Microsoft YaHei,sans-serif';ctx.textAlign=dir<0?'right':'left';ctx.textBaseline='middle'
 ctx.fillText(text,x2+dir*9,Y);ctx.restore()
}
if(top){
 label('攒尖檐壳',-24,base+14,-1,36)
 label('刹颈与莲台',7,base+28*split+53,1,40)
 label('相轮',-2,base+28*split+83,-1,37)
 label('斗栱',24,base-20*bracket,1,37,bracket)
}else{
 const fade=progress(t,4.8,5.6)
 label('八角檐壳',ex-27,base+9,-1,38,fade)
 label('斗栱 × 4',ex-34,base-43*bracket,-1,31,fade)
 let zc=-6+25*out-75*move
 label('内芯',right+22,zc+6,1,35,fade)
 label('握桥旋扣',right+12,zc+6+108*lift,1,45,progress(t,7.3,8))
 label('印章片',right+16,zc+56*ink,1,41,progress(t,9.1,9.8))
}
 let stage=t<1?0:t<3.85?1:t<5.65?2:t<7?3:t<8.35?4:5
 const steps=top?[
 ['第十三道檐','八面攒尖屋檐承托塔刹。拖动画面可换个角度。'],
 ['卸下塔刹','刹颈和屋檐靠六角销连接。沿塔心轴线向上提起塔刹总成。'],
 ['檐下分件','四段斗栱沿八角檐底拼合。铜球、相轮和宝珠保留在同一根穿线上。']
 ]:[
 ['一层，一枚章','从檐口看进去，握桥藏在八角内芯中。拖动画面可转动视角。'],
 ['分离檐壳','左侧是瓦面与檐下构件，右侧是手制内芯。'],
 ['四段斗栱','将斗栱按四分之一圈分件，分别倒置打印。'],
 ['旋开握桥','转动握桥，让旋扣上的三处凸耳退出锁定位置。'],
 ['提起旋扣','沿轴线提起旋扣，露出内芯里的印章片。'],
 ['取出印章片','将印片取出，翻看「古塔凌云」的浮雕印面。']]
 let s=steps[Math.min(steps.length-1,stage)]
 if(reverse)s=top?(stage>=2?['合拢斗栱','四段斗栱回到攒尖檐下。']:['装回塔刹','对准六角销，沿中轴放下塔刹。']):[
 ['复装完成','轻点播放可重新观看，关闭特写即可继续拼装。'],
 ['放回内芯','将内芯对准八角檐壳，沿轴线装回。'],
 ['拼合斗栱','四个转角一同回到檐下。'],
 ['旋紧握桥','转动握桥，让三处凸耳重新锁定。'],
 ['放入旋扣','沿着指槽上方的开口放下旋扣。'],
 ['装入印片','印面朝下，沿内芯中心放回印章片。']][stage]
 if(l.t>=24)s=['复装完成','可重新播放，或关闭特写回到自由拼装。']
 if($('#action').textContent!==s[0]){$('#action').textContent=s[0];$('#explain').textContent=s[1]}
 $('#time').value=Math.round(l.t*100);$('#clock').textContent='0:'+String(Math.floor(l.t)).padStart(2,'0')+' / 0:24'
 if(l.running)tick()
 }
 function pause(on){if(!film)return;film.running=!on;film.prev=performance.now();icon($('#play'),on?'play':'pause',on?'继续播放':'暂停');tick()}
 showFilm=(i=7)=>{
 stop();film={roof:i===ROOF,angle:0,yaw:.24,zoom:1,t:0,prev:performance.now(),running:true}
 $('#movie').hidden=false;$('#front').hidden=$('#tools').hidden=statusBox.hidden=true
 $('#partname').textContent=(i===ROOF?'塔顶总成':'第 '+String(i).padStart(2,'0')+' 层')+'　/　拆装示意'
 ring.style.display='none';pause(false);navUpdate()
 }
 exitFilm=()=>{if(!film)return;film=null;stop();$('#movie').hidden=true;$('#front').hidden=$('#tools').hidden=statusBox.hidden=false;navUpdate();message('点檐层看拆解　·　拖动拼装　·　Alt + 滚轮缩放');tick()}
 $('#demo').onclick=()=>showFilm();$('#back').onclick=exitFilm
 $('#play').onclick=()=>{if(film.t>=24)film.t=0;pause(film.running)}
 $('#time').oninput=e=>{pause(true);film.t=e.target.value/100;tick()}

 function frame(now){
 raf=0;let dt=last?clamp((now-last)/1000,.001,.064):.016;last=now
 let moving=false
 const steps=Math.ceil(dt*160),h=dt/steps
 for(let n=0;n<steps;n++){
 for(const g of [...groups].sort((a,b)=>a.z-b.z))if(g.mode!=='rest'&&groups.includes(g))step(g,h)
 for(const g of groups){
 let z=g.z
 for(const i of g.ids){
 let p=parts[i]
 if(!(p.wait>now)){
 if(g.mode!=='rest'){p.x=g.x;p.z=z;p.roll=g.roll;p.vx=p.vz=0}
 else{
 for(let key of ['x','z']){
 let dest=key==='x'?g.x:z,v='v'+key
 if(Math.abs(dest-p[key])<.018&&Math.abs(p[v])<.45){p[key]=dest;p[v]=0;continue}
 p[v]+=((dest-p[key])*680-p[v]*37)*h;p[key]+=p[v]*h
 }
 p.roll*=Math.exp(-18*h)
 }
 }
 z+=height(i)
 }
 }
 }
 for(const g of groups){
 if(g.mode==='flight'||(g===held&&drag&&Math.abs(g.x-drag.tx)+Math.abs(g.z-drag.tz)+Math.abs(g.vx)+Math.abs(g.vz)>.08))moving=true
 if(g.mode==='rest'&&g.ids.some(i=>{let p=parts[i];return p.wait>now||p.x!==g.x||p.z!==link(p,g)||Math.abs(p.roll)>.001}))moving=true
 }
 if(flash&&now-flash.time<350)moving=true
 if(!drag&&Math.abs(speed)>.01){yaw+=speed*dt;speed*=Math.exp(-5*dt);moving=true}
 draw();if(moving)tick();else last=0
 }
 function tick(){if(!raf)raf=requestAnimationFrame(frame)}
 function layout(){
 W=c.clientWidth||innerWidth;H=c.clientHeight||innerHeight;center=W*(W<=850?.5:.57)
 const phone=W<=850,foot=phone?50:Math.max(48,H*.085)
 const space=H-foot-(phone&&H>430?134:22)
 layoutBase=Math.max(.22,Math.min(space/393,W/(phone?287:340)))
 scale=layoutBase*zoom;cy=H-foot+(zoom-1)*layoutBase*175
 limit=Math.max(87,(W-center)/layoutBase-46)
 ceiling=(H-foot-32)/layoutBase
 tick()
 }
 function resize(){
 let d=Math.min(devicePixelRatio,1.6),innerWidth=c.clientWidth||window.innerWidth,innerHeight=c.clientHeight||window.innerHeight
 c.width=innerWidth*d;c.height=innerHeight*d;shadow.width=innerWidth;shadow.height=innerHeight
 gl.viewport(0,0,c.width,c.height);layout()
 for(let g of groups)g.x=clamp(g.x,-limit,limit)
 }
 window.onresize=resize;resize();message('轻点拆解　·　拖动拼装　·　Alt + 滚轮缩放')
 function pick(x,y){
 const pixel=new Uint8Array(4)
 gl.readPixels(Math.floor(x*c.width/W),c.height-1-Math.floor(y*c.height/H),1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
 let i=pixel[3]-239;return i>0&&i<=14?i:0
 }
 function stop(){
 if(held)release(held,0,0)
 held=drag=marker=pinch=null;pointers.clear();speed=hover=0;tick()
 }
 function reset(){zoom=1;yaw=.2;pitch=.145;speed=0;layout()}
 function setGravity(on){
 gravity=on;icon($('#gravity'),on?'gravity':'float',on?'关闭重力':'开启重力')
 $('#gravity').setAttribute('aria-pressed',String(on))
 if(on)for(const g of groups)if(!fixed(g)&&g.z>0)release(g,0,0)
 tick()
 }
 function fan(on){
 stop();reset();fanOpen=on
 for(const p of parts)p.wait=performance.now()+(on?14-p.i:p.i)*28
 if(on){
 setGravity(false);groups=[group([0],0,0)]
 for(let i=1;i<ROOF;i++)groups.push(group([i],(i%2?1:-1)*Math.min(90,limit*.93),BASE+(i-1)*STEP))
 groups.push(group([ROOF],0,BASE+12*STEP+7))
 }else{
 groups=[group(parts.map(p=>p.i),0,0)];setGravity(true)
 }
 icon($('#spread'),on?'stack':'layers',on?'逐层合拢':'逐层展开')
 message(on?'已暂停重力 · 拖动可自由拼合':'整塔复原');tick()
 }
 $('#gravity').onclick=()=>{stop();setGravity(!gravity);message(gravity?'松手后落到桌面':'松手后悬停 · 支持上下吸合')}
 $('#spread').onclick=()=>fan(!fanOpen);$('#home').onclick=()=>fan(false);c.ondblclick=()=>{if(!film)reset()}
 function magnify(z,y=H/2){if(film){film.zoom=clamp(film.zoom*z/zoom,.58,2.3);tick();return}if(held)return;const prev=(cy-y)/scale;zoom=clamp(z,.68,3.4);layout();cy=clamp(y+prev*scale,H-95,H-50+Math.max(0,zoom-1)*layoutBase*390)}

 c.onwheel=e=>{if(!e.ctrlKey&&!e.altKey)return;e.preventDefault();e.stopPropagation();magnify(zoom*Math.exp(-e.deltaY*.001),e.offsetY)}
 function distance(){let [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 c.onpointerleave=()=>{hover=0;tick()}
 c.onpointerdown=e=>{
 hover=0;speed=0
 c.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)
 if(pointers.size>=2){
 if(held)release(held,0,0)
 held=drag=marker=null;pinch={filmZ:film?.zoom,z:zoom,d:distance()||1};tick();return
 }
 if(film){e._model=true;film.drag={x:e.x,y:e.y,yaw:film.yaw,angle:film.angle};return}
 let i=pick(e.offsetX,e.offsetY),p=parts[i];if(i||film)e._model=true
 drag={p,x:e.x,y:e.y,u:p.x,v:p.z,yaw,pitch,moved:false,time:e.timeStamp,started:e.timeStamp,lx:e.x,ly:e.y,vx:0,vz:0,whole:e.shiftKey}
 if(i)message(nameOf(i))
 tick()
 }
 function guide(x,z){
 const g=held
 marker=socket(g,x,z)
 const reach=marker?marker.distance/marker.r:2
 let weight=reach<1?Math.pow(1-reach,1.55)*.97:0
 drag.tx=x+(marker?marker.x-x:0)*weight
 drag.tz=z+(marker?marker.z-z:0)*weight
 const label=g.ids.length>1?g.ids.length+' 件':nameOf(g.ids[0])
 message(label+(marker&&marker.lock?' · 松开吸合':gravity?' · 松手放下':' · 自由摆放'))
 }
 c.onpointermove=e=>{
 if(film){if(pinch&&pointers.size===2){pointers.set(e.pointerId,e);film.zoom=clamp(pinch.filmZ*distance()/pinch.d,.58,2.3);tick();return}if(film.drag){film.yaw=film.drag.yaw+(e.x-film.drag.x)*.009;film.angle=film.drag.angle+(e.y-film.drag.y)*.006;tick()}return}
 if(!pointers.has(e.pointerId)){
 if(e.pointerType==='mouse'&&!raf&&performance.now()-hoverAt>35){
 hoverAt=performance.now();let h=pick(e.offsetX,e.offsetY)
 if(h!==hover){hover=h;c.style.cursor=h?'pointer':'grab';tick()}
 }
 return
 }
 pointers.set(e.pointerId,e)
 if(pinch&&pointers.size===2){magnify(pinch.z*distance()/pinch.d);return}
 if(!drag)return
 const {p,x,y,u,v}=drag,ax=e.x-x,ay=e.y-y
 if(!drag.moved&&Math.hypot(ax,ay)<5)return
 const seconds=clamp((e.timeStamp-drag.time)/1000,.008,.1)
 const blend=1-Math.exp(-seconds*28)
 drag.vx+=blend*((e.x-drag.lx)/seconds/scale-drag.vx)
 drag.vz+=blend*((drag.ly-e.y)/seconds/scale/cos()-drag.vz)
 drag.lx=e.x;drag.ly=e.y;drag.time=e.timeStamp
 if(!drag.moved&&p.i){
 held=loose(p,drag.whole,e.timeStamp-drag.started>430)
 }
 drag.moved=true
 if(!p.i&&e.pointerType==='touch')return
 if(!p.i){yaw=drag.yaw+ax*.009;pitch=clamp(drag.pitch+ay*.005,-.58,.83);speed=clamp(drag.vx*scale*.009,-4,4);tick();return}
 guide(clamp(u+ax/scale,-limit,limit),clamp(v-ay/(scale*cos()),0,Math.max(0,ceiling-sum(held.ids))))
 tick()
 }
 function up(e){if(film){film.drag=null;pointers.delete(e.pointerId);pinch=null;return}
 pointers.delete(e.pointerId);if(pointers.size<2)pinch=null
 if(!drag)return
 const {p,moved}=drag
 if(p.i&&moved&&held){
 let g=held
 const damping=Math.exp(-Math.max(0,e.timeStamp-drag.time-16)/50)
 if(marker&&marker.lock)attach(g,marker)
 else{
 // Match the release position even when a fast flick spans a single animation frame.
 g.x=drag.tx+clamp(g.x-drag.tx,-4,4);g.z=drag.tz+clamp(g.z-drag.tz,-4,4)
 release(g,drag.vx*damping*.48,drag.vz*damping*.48)
 message(gravity?'拖底层搬动整组':'靠近其他檐层可吸合')
 }
 }else if(p.i&&!moved){
 showFilm(p.i)
 }else speed*=Math.exp(-Math.max(0,e.timeStamp-drag.time-10)/70)
 held=drag=marker=null;tick()
 }
 c.onpointerup=up;c.onpointercancel=()=>stop()
}
start().catch(err=>{console.error(err);message('加载失败，请用新版 Chrome 打开')})





})();