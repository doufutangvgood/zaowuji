(async()=>{
const page=pages[2],track=$('#track3'),play=$('#run3'),title=page.querySelector('h2'),desc=page.querySelector('.intro p')
let time=reduce?1070:0,running=!reduce,prev=-1,stamp=0,mini=0,turn=0,tilt=0
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)}
function toggle(b){running=b;play.textContent=b?'Ⅱ':'▶';play.setAttribute('aria-label',b?'暂停演示':'播放演示')}
function sync(){
 let i=time<470?0:time<1160?1:2,a=stageInfo[i]
 if(i!==prev){
 prev=i;title.textContent=a[1];desc.textContent=a[2];toc[2].i=i
 $('#livecode').innerHTML=mkCode(i,a[3]);if(active===2)navUpdate()
 }
 let l=i===0?Math.min(3,Math.floor(time/65)):i===1?1:time<1280?1:time<1460?3:5
 const pre=$('#livecode pre')
 if(pre.dataset.line!=l){
 pre.dataset.line=l
 pre.innerHTML=excerpts[i].split('\n').map((t,j)=>j===l?'<mark>'+t.replaceAll('<','&lt;')+'</mark>':t.replaceAll('<','&lt;')).join('\n')
 let mark=pre.querySelector('mark')
 pre.scrollTop=mark.getBoundingClientRect().top-pre.getBoundingClientRect().top+pre.scrollTop-pre.clientHeight/2+9
 }
 track.value=Math.round(time)
 page.querySelector('.readout').textContent=i===0?'01　/　标准面　　16 道瓦':i===1?'02　/　绕轴阵列　　'+Math.min(8,1+Math.ceil((time-470)/86))+' / 8':'03　/　上下叠装　　10.60 mm'
}
window.seekStage=i=>{time=[260,830,1540][i];toggle(false);sync()}
track.oninput=()=>{time=+track.value;toggle(false);sync()}
play.onclick=()=>{if(time>=1700)time=0;toggle(!running)}
$('#rewind3').onclick=()=>{time=turn=tilt=0;toggle(true);sync()}
toggle(running);sync()
if(location.hash==='#assembly')go(2)
const bytes=Uint8Array.from(atob(sectorData),x=>x.charCodeAt(0))
const data=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
function setup(c){
 const gl=c.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true})
 if(!gl){c.parentNode.querySelector('.readout').textContent='需要启用 WebGL 2';return ()=>{}}
 let pg=gl.createProgram()
 for(let [type,body] of [[gl.VERTEX_SHADER,`layout(location=0) in vec3 a;
 uniform vec4 rot,cam,ofs;out vec3 pos,raw;
 void main(){
 raw=a/500.;vec3 p=raw;
 p.y-=ofs.x;
 vec2 xy=mat2(rot.x,rot.y,-rot.y,rot.x)*p.xy;
 xy+=vec2(-rot.y,rot.x)*ofs.y;
 xy.x+=cam.z>20.?cam.z-40.:0.;
 float z=p.z-6.+ofs.z;
 pos=vec3(xy.x,z*rot.z+xy.y*rot.w,xy.y*rot.z-z*rot.w);
 gl_Position=vec4(pos.x*cam.x,pos.y*cam.y,pos.z*.006,1.);
 }`],[gl.FRAGMENT_SHADER,`precision highp float;
 in vec3 pos,raw;uniform vec4 cam,ofs;out vec4 color;
 void main(){
 if(raw.x>cam.z)discard;
 vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
 vec3 base=raw.z>6.6?vec3(.46,.535,.625):(raw.z<1.34||raw.z>5.6||-raw.y<24.44)?vec3(.61,.105,.155):vec3(.95,.89,.77);
 float li=.48+.52*max(dot(n,normalize(vec3(-.5,.75,.5))),0.)+.15*n.y;
 base=mix(base,vec3(.92,.49,.24),cam.w);
 color=vec4(mix(base*li,vec3(.98,.96,.91),ofs.w),1.);
 }`]]){
 let sh=gl.createShader(type);gl.shaderSource(sh,'#version 300 es\n'+body);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(pg,sh)}
 gl.linkProgram(pg);gl.useProgram(pg);gl.enable(gl.DEPTH_TEST)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Int16Array(data),gl.STATIC_DRAW)
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,false,0,0)
 let [R,C,O]=['rot','cam','ofs'].map(k=>gl.getUniformLocation(pg,k))
 let pointer
 c.onpointerdown=e=>{e._model=true;c.setPointerCapture(e.pointerId);pointer=[e.x,e.y,turn,tilt]}
 c.onpointermove=e=>{if(pointer){turn=pointer[2]+(e.x-pointer[0])*.009;tilt=Math.min(.58,Math.max(-.7,pointer[3]+(e.y-pointer[1])*.007))}}
 c.onpointerup=c.onpointercancel=()=>pointer=null
 let key=''
 return (t,small=false)=>{
 let w=Math.round(c.clientWidth*Math.min(1.6,devicePixelRatio)),h=Math.round(c.clientHeight*Math.min(1.6,devicePixelRatio))
 let k=[w,h,t,turn,tilt].join();if(k===key||!w||!h)return;key=k
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 let out=small?1:ease((t-310)/160),stack=small?1:ease((t-1160)/115)
 let el=.31+.46*out-.39*stack+tilt,u=Math.min(w/(32+46*out),h/(21+48*out+14*stack))
 const one=(i,z,dist,lit,fade)=>{
 let a=i*Math.PI/4+turn+.08+.55*ease((t-490)/680)
 gl.uniform4f(R,Math.cos(a),Math.sin(a),Math.cos(el),Math.sin(el))
 gl.uniform4f(C,2*u/w,2*u/h,small?40+(z>0?-16*(1-ease((t-1270)/170)):0):-10+23*clamp(t/290),lit)
 gl.uniform4f(O,dist,25*(1-out),z,fade)
 gl.drawArrays(gl.TRIANGLES,0,data.byteLength/6)
 }
 for(let i=0;i<8;i++){
 let f=i?ease((t-470-(i-1)*86)/85):1
 if(f)one(i,-5.3*stack,6*(1-f),.7*(1-f),.24*stack)
 }
 if(t>1270){
 let land=ease((t-1270)/235)
 for(let i=0;i<8;i++)one(i,5.3+(small?12*(1-ease((t-1360)/185)):17*(1-land)),0,.32*(1-land),.92*(1-ease((t-1270)/66)))
 }
 }
}
let render=setup($('#build3d')),motion=setup($('#motion3'))
function loop(now){
 let dt=Math.min(250,now-stamp)
 if(dt>=40){
 stamp=now
 if(!drawer.open&&!light.open&&!document.hidden){
 if(active===2){if(running){time=Math.min(1700,time+dt/10);if(time===1700)toggle(false);sync()}render(time)}
 if(active===6){mini=(mini+dt)%5100;motion(reduce?1610:1270+Math.min(320,mini/11),true)}
 }}
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
})().catch(console.error)

