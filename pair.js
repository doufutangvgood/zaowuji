(async()=>{
const c=$('#compare');if(!c)return
const gl=c.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});if(!gl)return
let program,meshes=[],yaw=.16,focus=0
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
 in vec3 point;flat in int material;out vec4 color;uniform vec2 flags;
 void main(){
 vec3 n=normalize(cross(dFdx(point),dFdy(point)));
 vec3 base=vec3(.49,.555,.635);
 if(material==1)base=vec3(.61,.105,.155);
 if(material==2)base=vec3(.84,.81,.74);
 if(material==3)base=vec3(.95,.89,.77);
 if(material==5)base=vec3(.98,.84,.67);if(material==4)base=vec3(.72,.54,.31);
 float l=.59+.41*max(0.,dot(n,normalize(vec3(-.55,.85,.42))))+.105*n.y;
 vec3 lit=base*l+vec3(.035,.04,.048);
 if(material==3)lit=base*(.53+.47*max(0.,dot(n,normalize(vec3(-.55,.85,.42))))+.14*n.y)+vec3(.045);
 color=vec4(mix(lit,vec3(.99,.63,.27),flags.y),flags.x);
 }`)
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program)
 for(const src of [tripo,packed[4],packed[5]]){
 let buf=await new Response(new Blob([Uint8Array.from(atob(src),x=>x.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 let vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());const verts=new Int16Array(buf);if(src===packed[4]){for(let j=3;j<verts.length;j+=4)if(verts[j]===2)verts[j]=1}gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.SHORT,false,0,0);meshes.push([vao,buf.byteLength/8])
 }
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.DITHER);gl.clearColor(0,0,0,0)
 const loc=s=>gl.getUniformLocation(program,s)
 const m=loc('model'),v=loc('view'),o=loc('offset'),f=loc('flags')
 function mesh(id,z,a=yaw,sign=1){const [vao,n]=meshes[id];gl.bindVertexArray(vao);gl.uniform4f(m,Math.cos(a),Math.sin(a),z-focus,sign);gl.drawArrays(gl.TRIANGLES,0,n)}

 let drag,theta=.52,go=true,prev=0
 function redraw(t=0){
 if(!c.isConnected||!c.clientWidth)return
 let w=c.width,h=c.height
 gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 gl.uniform2f(f,1,0)
 for(let j=0;j<2;j++){
 let stack=innerWidth<=650&&innerHeight>540;let u=stack?Math.min(w*.71/(j?88:69),h*.43/(j?62:49)):Math.min(w*.46/(j?88:69),h*.9/(j?72:56))
 gl.uniform4f(v,Math.cos(theta),Math.sin(theta),u*2/w,u*2/h)
 gl.uniform4f(o,stack?0:(j?1:-1)*w*.25/u,stack?(j?-1:1)*h*.25/u:0,0,0)
 if(!j)mesh(0,-11.5)
 else{mesh(1,-8);for(let k=0;k<4;k++)mesh(2,-.46,yaw+k*Math.PI/2,-1)}
 }
 }
 const size=()=>{c.width=Math.max(4,c.clientWidth*Math.min(devicePixelRatio,1.75));c.height=Math.max(4,c.clientHeight*Math.min(devicePixelRatio,1.75));redraw()}
 new ResizeObserver(size).observe(c)
 function loop(t){if(go&&active===1&&c.clientWidth&&t-prev>50&&!document.hidden){yaw+=Math.min(.016,(t-prev)*.00016);redraw();prev=t}requestAnimationFrame(loop)}
 requestAnimationFrame(loop)
 c.onpointerdown=e=>{if(e.pointerType==='touch')return;e._model=true;c.setPointerCapture(e.pointerId);drag=[e.x,e.y,yaw,theta];go=false}
 c.onpointermove=e=>{if(drag){yaw=drag[2]+(e.x-drag[0])*.009;theta=Math.min(1.38,Math.max(-.8,drag[3]+(e.y-drag[1])*.008));redraw()}}
 c.onpointerup=c.onpointercancel=()=>drag=null
 $('#spin').onclick=()=>{go=!go;$('#spin').textContent=go?'暂停旋转':'同步旋转'}
 $('#flat').onclick=()=>{go=false;yaw=0;theta=theta>1.2?.48:1.5;redraw();$('#spin').textContent='同步旋转';$('#flat').textContent=theta>1.2?'斜视':'俯视'}
 c.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')$('#spin').textContent='同步旋转'})
}
await start()
})().catch(console.error)
