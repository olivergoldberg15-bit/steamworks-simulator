import * as C from 'cannon-es'
import bladeData from './shovel.json'
import steamTable from './steam.json'
function steamValue(level,index){
 const u=Math.max(0,Math.min(200,level*200)),i=Math.min(199,Math.floor(u))
 return steamTable[i][index]+(steamTable[i+1][index]-steamTable[i][index])*(u-i)
}
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],V=(...v)=>new T.Vector3(...v),pi=Math.PI,tau=pi*2,{sin,cos,abs,min,max,sqrt,exp}=Math,clamp=(v,a,b)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t, sides=[-1,1]
let seed=19
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const renderer=new T.WebGLRenderer({canvas:$('#scene'),antialias:true,alpha:true,powerPreference:'high-performance'}), scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.08,360)
const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info'),software=dbg&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
renderer.shadowMap.enabled=true;renderer.shadowMap.type=software?T.BasicShadowMap:T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
let vehicle=new T.Group()
const shop=new T.Group(),out=new T.Group(),sun=new T.DirectionalLight(0xffe6c6,2.3),sky=new T.HemisphereLight(0xe2edff,0x817974,1.54),rim=new T.DirectionalLight(0xffdfb2,1.88)
scene.add(shop,vehicle,out,sun,sky,rim,sun.target);out.visible=false
rim.position.set(-2,2,-6);sun.castShadow=true;sun.shadow.mapSize.set(software?1024:2048,software?1024:2048);sun.shadow.bias=-.00022;sun.shadow.normalBias=.021
function lighting(work){
 scene.background=new T.Color(work?0xc2a480:0xc8e6ed)
 scene.fog=new T.FogExp2(work?0x998e7f:0xc5dee1,work?.019:.009)
 sun.position.set(-6,11,5);sun.target.position.set(0,0,0)
 sun.intensity=work?2.93:2.48;sky.intensity=work?.94:1.61
 let d=work?12:23
 Object.assign(sun.shadow.camera,{near:.2,far:64,left:-d,right:d,top:d,bottom:-d});sun.shadow.camera.updateProjectionMatrix()
}
lighting(true)
function canvas(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c}
function tex(w,h,draw){let m=new T.CanvasTexture(canvas(w,h,draw));m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m}
const env=new T.CubeTexture(Array.from({length:6},(_,i)=>canvas(256,256,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,h);[ [0,'#47424a'],[.22,'#c0c1bd'],[.4,'#fff4cd'],[.48,'#43332d'],[.65,'#171926'],[1,'#887564'] ].forEach(a=>g.addColorStop(...a));c.fillStyle=i==2?'#ffedd2':i==3?'#43312a':g;c.fillRect(0,0,w,h)
 if(i!=2&&i!=3)for(let j of [15,125,148,171,194]){c.fillStyle='#fff';c.fillRect(j,30,17,80)}
})));env.colorSpace=T.SRGBColorSpace;env.needsUpdate=true
const mats={},geos={},geo=(k,make)=>geos[k]??=make()
const patina=tex(1024,1024,(c,w,h)=>{
 c.fillStyle='#bcb7aa';c.fillRect(0,0,w,h)
 for(let sz of [8,16,32,64,128,256,512,1024]){
 let layer=canvas(sz,sz,(n)=>{
 let data=n.createImageData(sz,sz)
 for(let i=0;i<data.data.length;i+=4){
 let a=rnd();data.data[i]=data.data[i+1]=data.data[i+2]=a*255;data.data[i+3]=255}
 n.putImageData(data,0,0)})
 c.globalAlpha=sz==1024?.45:.192;c.drawImage(layer,0,0,w,h)}
 c.globalAlpha=1
 for(let i=0;i<2350;i++){
 let x=rnd()*w,y=rnd()*h,r=rnd()**5
 c.strokeStyle=i%4?'#2d160b40':'#fff5cc66';c.lineWidth=rnd()*1.26;c.beginPath();c.moveTo(x,y);c.lineTo(x+2+rnd()*75*r,y+(rnd()-.5)*r*18);c.stroke()}
 for(let i=0;i<13300;i++){
 c.fillStyle=i%3?'#3820137a':'#ffe7b2a6';c.fillRect(rnd()*w,rnd()*h,1+rnd()**5*4,1+rnd()**5*3)}
})
patina.colorSpace=T.NoColorSpace;patina.wrapS=patina.wrapT=T.RepeatWrapping
function patinate(m){
 m.onBeforeCompile=s=>{
 s.uniforms.patina={value:patina}
 s.vertexShader='varying vec3 vLocal; varying vec3 vSlope;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vLocal=position;vSlope=normal;')
 s.fragmentShader='uniform sampler2D patina;varying vec3 vLocal; varying vec3 vSlope;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 wt=abs(normalize(vSlope));vec2 proj=wt.x>wt.y&&wt.x>wt.z?vLocal.zy:(wt.y>wt.z?vLocal.xz:vLocal.xy);
 float grime=texture2D(patina,proj*.59).r;
 float tarnish=texture2D(patina,proj*.18).r;
 diffuseColor.rgb*=vec3(1.,.988,.956)*clamp(.71+(grime-.5)*1.26+(tarnish-.5)*1.36,.22,1.28);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.093,.044,.019),smoothstep(.59,.77,1.-grime*.43-tarnish*.57)*.74);
 `).replace('#include <envmap_fragment>',`#include <envmap_fragment>
 outgoingLight*=clamp(.84+.21*tarnish+.46*(grime-.5),.46,1.21);
 `)
 };return m
}
function mat(col,shine=0){
 if(col.isMaterial)return col
 let k=col+':'+shine
 return mats[k]??=patinate(new T.MeshPhongMaterial({color:col,shininess:shine?62:8,specular:shine?0x696057:0x14120e,...(shine?{envMap:env,combine:T.MixOperation,reflectivity:shine*.54}:{})}))
}
const gold=mat(0xb89251,.21),brass=mat(0x8c653c,.16),bright=mat(0xe2c28a,.19),copper=mat(0xb86d45,.21),steel=mat(0x737574,.22),iron=mat(0x2a2d2d,.11),black=mat(0x161819,.06),rubber=mat(0x212120),red=mat(0x663127,.11),paint=mat(0x234946,.12),wood=mat(0x805736),leather=mat(0x503126,.057),milk=mat(0xe0d5b7),lit=new T.MeshBasicMaterial({color:0xffe9b0})
function node(p,o,x=0,y=0,z=0){o.position.set(x,y,z);p.add(o);return o}
function group(p,...xyz){return node(p,new T.Group(),...xyz)}
function mesh(p,g,c,...xyz){let o=node(p,new T.Mesh(g,mat(c)),...xyz);o.castShadow=o.receiveShadow=true;return o}
function box(p,c,x,y,z,a,b,d,r=0){
 let g=r?geo([a,b,d,r]+'b',()=>new RoundedBoxGeometry(a,b,d,1,r)):geo('b',()=>new T.BoxGeometry())
 let m=mesh(p,g,c,x,y,z);if(!r)m.scale.set(a,b,d);return m
}
function cyl(p,c,x,y,z,r,h,axis='y',n=24,r2=r){
 let g=geo([n,r2/r]+'c',()=>new T.CylinderGeometry(r2/r,1,1,n))
 let m=mesh(p,g,c,x,y,z);m.scale.set(r,h,r);if(axis=='x')m.rotation.z=-pi/2;if(axis=='z')m.rotation.x=pi/2;return m
}
function ball(p,c,x,y,z,a,b=a,d=a){let m=mesh(p,geo('s',()=>new T.SphereGeometry(1,20,12)),c,x,y,z);m.scale.set(a,b,d);return m}
function ring(p,c,x,y,z,r,t,axis='z',n=36){let m=mesh(p,geo([r,t,n]+'t',()=>new T.TorusGeometry(r,t,9,n)),c,x,y,z);if(axis=='x')m.rotation.y=pi/2;if(axis=='y')m.rotation.x=pi/2;return m}
function rod(p,c,a,b,r,n=10){let u=V(...a),v=V(...b),m=cyl(p,c,...u.clone().lerp(v,.5).toArray(),r,u.distanceTo(v),'y',n);m.quaternion.setFromUnitVectors(V(0,1,0),v.sub(u).normalize());return m}
function pipe(p,c,r,...pts){let k=pts+'r'+r;return mesh(p,geo(k,()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),pts.length*5,r,9,false)),c)}
function plane(p,c,x,y,z,a,b,flat=false){let m=mesh(p,geo('p',()=>new T.PlaneGeometry(1,1)),c,x,y,z);m.scale.set(a,b,1);if(flat)m.rotation.x=-pi/2;m.castShadow=false;return m}
const decals={}
function sign(p,str,x,y,z,w,h,bg='#183330',color='#ffe5a0',rot=0){
 let col=decals[[str,w,h,bg,color]]??=new T.MeshBasicMaterial({map:tex(512,Math.ceil(512*h/w),(c,W,H)=>{if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=color;c.lineWidth=4;c.strokeRect(7,7,W-14,H-14)}c.fillStyle=color;c.font='bold '+H*.76+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(str,W*.5,H*.54,W*.9)}),transparent:!bg,depthWrite:!!bg})
 let a=plane(p,col,x,y,z,w,h);a.rotation.y=rot;return a
}
const shadeTex=tex(128,128,c=>{let g=c.createRadialGradient(64,64,3,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.5,'#ffffff9a');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
function blob(p,x,y,z,w,d,opacity=.7){let m=plane(p,mats['shade'+opacity]??=new T.MeshBasicMaterial({map:shadeTex,color:0x180f14,opacity,transparent:true,depthWrite:false}),x,y,z,w,d,true);m.receiveShadow=false;return m}
function glow(p,x,y,z,d,col=0xffb341,op=.5){let o=node(p,new T.Sprite(mats['glow'+col+op]??=new T.SpriteMaterial({map:shadeTex,color:col,opacity:op,transparent:true,depthWrite:false,blending:T.AdditiveBlending})),x,y,z);o.scale.setScalar(d);return o}
// Collapse static details per material, preserving moving subassemblies.
function batch(g,cast=true){
 let buckets=new Map(),keep=[];g.updateWorldMatrix(true,true)
 const inv=g.matrixWorld.clone().invert()
 function visit(o){if(o.userData.dynamic||o.isSprite){keep.push(o);return}
 if(o.isMesh){let k=o.material;let list=buckets.get(k)||[];let b=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();b.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));list.push(b);buckets.set(k,list)}
 o.children.forEach(visit)}
 g.children.forEach(visit);keep.forEach(o=>g.attach(o));g.clear();keep.forEach(o=>g.add(o))
 for(let [k,list] of buckets){let b=mergeGeometries(list);b.userData.disposable=true;let a=mesh(g,b,k);a.castShadow=cast&&!k.transparent&&!k.isMeshBasicMaterial;a.receiveShadow=!!cast;list.forEach(l=>l.dispose())}
 return g
}
function clear(g){g.traverse(o=>{if(o.geometry?.userData.disposable)o.geometry.dispose()});g.clear()}
const parts={},cats=['Steam','Wheels','Body','Flight','Fuel','Hardware','Frame','Water','Fire','Drive','Controls','Load','Airfoils']
function def(cat,id,title,mass,slot,desc,fn,len=1){parts[id]={cat,id,title,mass,slot,desc,fn,len}}
function gauge(p,x,y,z,r,dir=1){
 let o=group(p,x,y,z);o.rotation.y=dir<0?pi:0
 cyl(o,iron,0,0,0,r,.09,'z');cyl(o,milk,0,0,.05,r*.88,.018,'z')
 ring(o,gold,0,0,.065,r*.93,r*.09)
 for(let i=-4;i<=4;i++){let t=i*.54;box(o,black,sin(t)*r*.68,cos(t)*r*.68,.066,.012,r*.18,.008).rotation.z=-t}
 if(r!=.171&&r!=.122)box(o,red,r*.15,r*.2,.076,r*.09,r*.85,.012).rotation.z=-.65;cyl(o,black,0,0,.09,r*.12,.02,'z')
}
function lamp(p,x,y,z,r=.16){cyl(p,brass,x,y,z,r,.24,'x');ring(p,gold,x+.12,y,z,r,.026,'x');ball(p,lit,x+.12,y,z,.06,r*.82,r*.82);glow(p,x+.22,y,z,r*4)}
function boiler(p){
 cyl(p,paint,0,.78,0,.7,2.37,'x',48)
 for(let x of [-1.16,-.65,.47,1.14]){
 cyl(p,iron,x,.78,0,.722,.128,'x',48);cyl(p,gold,x,.78,0,.738,.062,'x',48)
 for(let i=0;i<16;i++)ball(p,bright,x,.78+.739*sin(i*pi/8),.739*cos(i*pi/8),.026)}
 for(let d of sides){
 let x=d*1.22;cyl(p,black,x,.78,0,.679,.14,'x',40);ring(p,brass,x+d*.075,.78,0,.61,.05,'x')
 ball(p,iron,x+d*.07,.78,0,.115,.54,.54);ring(p,gold,x+d*.157,.78,0,.32,.017,'x')
 for(let i=0;i<12;i++)cyl(p,bright,x+d*.097,.78+.608*sin(i*pi/6),.608*cos(i*pi/6),.034,.065,'x',6)
 cyl(p,brass,x+d*.19,.78,0,.214,.078,'x');cyl(p,black,x+d*.235,.78,0,.172,.024,'x')
 sign(p,'Nº 7',x+d*.249,.78,0,.28,.21,'','#ffdc81',d*pi/2)
 box(p,iron,d*.85,.12,0,.27,.25,1.43,.05)
 pipe(p,copper,.053,[-1.16,.16,d*.74],[-1.11,.51,d*.76],[-.88,.62,d*.76],[.71,.62,d*.76],[.93,.68,d*.76],[.98,1,d*.655])
 for(let x of [-.74,.46])cyl(p,gold,x,.62,d*.768,.074,.083,'x')
 rod(p,bright,[-1,1.13,d*.675],[1,1.13,d*.675],.026)
 for(let x of [-.95,.93])rod(p,gold,[x,1.06,d*.58],[x,1.14,d*.68],.033)
 gauge(p,-.18,.94,d*.73,.171,d)
 for(let i=0;i<3;i++){
 let h=.237+.089*i,z=d*(.767-i*.019)
 pipe(p,i==0?steel:brass,.022,[-1.54,h-.12,d*.65],[-1.34,h,z],[-.93,h,z],[.93,h,z],[1.15,h+.031,z],[1.23,h+.118,d*.55])
 for(let x of [-.86,-.34,.35,.77])cyl(p,steel,x,h,z,.033,.049,'x',8)
 }
 for(let x of [-.85,.79])box(p,iron,x,.33,d*.781,.047,.292,.048)
 pipe(p,brass,.021,[-.17,1.09,d*.729],[-.15,1.28,d*.62],[.03,1.44,d*.32],[.07,1.505,d*.18])
 for(let j=0;j<16;j++)cyl(p,steel,-1.144+j*.147,.793,d*.709,.023,.044,'z',6)
 }
 cyl(p,brass,-.57,1.47,0,.23,.09);cyl(p,copper,-.57,1.57,0,.19,.2);ball(p,gold,-.57,1.67,0,.19,.12,.19)
 rod(p,copper,[-.58,1.64,0],[-1.25,1.64,0],.044);cyl(p,brass,-1.22,1.5,0,.06,.35)
}
def(0,'boiler','Boiler',315,'deck','Makes steam from coal or gasoline. Pair with a piston engine.',boiler,3)
def(0,'engine','Piston engine',134,'side','Turns boiler pressure into wheel torque and propeller thrust.',p=>{
 for(let d of sides){
 box(p,iron,0,-.04,d*.85,1.19,.42,.21,.045)
 cyl(p,copper,.15,.035,d*1,.227,.82,'x')
 for(let x of [-.26,-.17,.46,.56])cyl(p,gold,x,.035,d*1,.246,.055,'x')
 cyl(p,steel,-.308,.035,d*1,.069,.134,'x')
 pipe(p,brass,.044,[.28,.12,d*1],[.28,.38,d*.95],[.09,.45,d*.82],[.09,.43,d*.53])
 for(let x of [-.19,.43])cyl(p,iron,x,.248,d*1,.048,.065,'y',6)
 }})
def(0,'stack','Smokestack',32,'top','Vents exhaust and improves draft for a little more power.',p=>{
 cyl(p,iron,0,.17,0,.32,.34,'y',32,.195);cyl(p,black,0,.55,0,.18,.62,'y',32,.21)
 cyl(p,iron,0,.95,0,.21,.29,'y',32,.343);cyl(p,gold,0,1.115,0,.353,.079,'y',32)
 cyl(p,black,0,1.158,0,.293,.01);ring(p,bright,0,1.16,0,.327,.026,'y')
 for(let y of [.065,.32,.79])cyl(p,gold,0,y,0,y<.1?.323:.224,.058)
})
def(0,'condenser','Condenser',94,'deck','Recovers steam to maintain power during long runs.',p=>{
 box(p,iron,0,.55,0,.75,1.1,1.4,.12)
 for(let d of sides){for(let i=0;i<8;i++)cyl(p,copper,0,.16+i*.117,d*.715,.046,.7,'x');for(let x of [-.32,.32])cyl(p,gold,x,.55,d*.72,.055,1.09)}
 for(let i=-4;i<=4;i++)ring(p,brass,0,1.09,i*.13,.283,.048)
})
def(0,'tank','Steam tank',80,'deck','Stores extra pressure for stronger acceleration.',p=>{
 cyl(p,paint,0,.65,0,.392,1.14);ball(p,copper,0,1.21,0,.392,.19,.392)
 for(let y of [.15,.35,1,1.2])cyl(p,gold,0,y,0,.415,.064)
 gauge(p,0,.71,.39,.17);cyl(p,brass,0,1.46,0,.075,.2);ring(p,red,0,1.57,0,.16,.03,'y')
})
def(0,'whistle','Whistle',8,'top','Press H during a test run to sound the steam whistle.',p=>{
 cyl(p,brass,0,.12,0,.12,.27);cyl(p,bright,0,.44,0,.126,.35);ball(p,gold,0,.62,0,.126,.094,.126);rod(p,gold,[-.14,.22,0],[.31,.22,0],.031);ball(p,red,.32,.22,0,.057)
})
def(0,'fly','Flywheel',56,'fly','Adds rotational inertia and smooths the piston torque pulses.',p=>{
 for(let d of sides){ring(p,copper,0,0,d*.94,.44,.074);ring(p,bright,0,0,d*.94,.38,.019);for(let j=0;j<4;j++)box(p,brass,0,0,d*.94,.083,.8,.08).rotation.z=j*pi/4;cyl(p,gold,0,0,d*.94,.115,.23,'z')}
})
function wheels(p,type){
 let rail=type=='rail',fat=type=='tyre',r=type=='small'?.55:rail?.76:.83
 cyl(p,steel,0,0,0,.1,2.38,'z')
 for(let d of sides){
 let f=group(p,0,0,d*1.09);f.rotation.y=d<0?pi:0
 let w=group(f);w.userData.spin='wheel';w.userData.radius=r
 ring(w,rail?steel:rubber,0,0,0,r*.916,r*.087)
 if(fat){ring(w,rubber,0,0,0,r*.79,.18)
 for(let j=0;j<28;j++){let t=j*pi/14;box(w,black,sin(t)*.79,cos(t)*.79,0,.15,.096,.41,.019).rotation.z=-t}}
 if(rail)ring(w,steel,0,0,-.091,r,.039)
 ring(w,iron,0,0,0,r*.831,.069);ring(w,gold,0,0,.081,r*.828,.017);ring(w,red,0,0,0,r*.757,.047)
 for(let i=0;i<9;i++)box(w,red,0,0,0,.058,r*1.54,.072,.011).rotation.z=i*pi/9
 for(let j=0;j<14;j++){let t=j*pi/7;cyl(w,bright,sin(t)*r*.817,cos(t)*r*.817,.109,.021,.018,'z',6)}
 cyl(w,iron,0,0,0,.21,.24,'z');cyl(w,brass,0,0,.138,.176,.09,'z');ring(w,bright,0,0,.178,.144,.025);cyl(w,gold,0,0,.21,.099,.087,'z',6)
 if(rail||type=='spoke'){
 let px=rail&&d<0?-.32:0,py=rail&&d<0?0:-.32
 cyl(w,steel,px,py,.129,.076,.16,'z');cyl(w,gold,px,py,.21,.049,.05,'z',6)
 }
 }}
for(let [id,label,kg,desc] of [['spoke','Spoked wheels',90,'A light pair of road wheels for level ground.'],['tyre','Trail tires',127,'Extra grip on mountain grades and rough ground.'],['rail','Rail wheels',113,'Two rail axles engage the rails on any test course.'],['small','Landing gear',42,'Lightweight wheels for aircraft and small builds.']])def(1,id,label,kg,'axle',desc,p=>wheels(p,id))
def(1,'spring','Springs',23,'spring','Softens this axle and increases its damping over bumps.',p=>{
 for(let d of sides){let pts=[];for(let i=0;i<=112;i++)pts.push([.15*cos(i*pi/8),i*.005,.15*sin(i*pi/8)+d*.91]);pipe(p,steel,.038,...pts)
 for(let y of [0,.56])cyl(p,brass,0,y,d*.91,.206,.063)}
})
def(1,'brake','Disc brakes',30,'brake','Adds braking force at this axle. Hold Space to brake.',p=>{
 for(let d of sides){cyl(p,steel,0,0,d*.905,.43,.08,'z');ring(p,iron,0,0,d*.91,.34,.045);box(p,red,.32,0,d*.914,.19,.39,.16,.04)}
})
function seat(p){
 box(p,iron,0,.25,0,.68,.5,1.05,.07)
 box(p,leather,0,.58,0,.8,.23,1.33,.105)
 box(p,leather,-.32,.99,0,.23,.91,1.37,.1).rotation.z=.13
 for(let d of sides){box(p,brass,-.335,.91,d*.69,.115,.88,.062,.03).rotation.z=.13
 box(p,leather,0,.81,d*.65,.74,.158,.15,.07);for(let x of [-.23,.24])cyl(p,gold,x,.69,d*.65,.034,.21)}
 for(let j=-2;j<=2;j++)for(let y of [.89,1.19])ball(p,brass,-.19-(y-.99)*.13,y,j*.22,.039)
 rod(p,steel,[.49,.18,.32],[.24,1.13,.32],.04)
 let mount=group(p,.24,1.13,.32);mount.rotation.z=.61;let q=group(mount);mount.userData.dynamic=true;q.name='wheelHandle';ring(q,wood,0,0,0,.24,.029,'y');for(let j=0;j<2;j++)box(q,brass,0,0,0,.46,.03,.027).rotation.y=j*pi/2
}
def(2,'seat','Driver seat',44,'deck','Leather bench with a brass steering column.',seat)
def(2,'cab','Enclosed cab',139,'deck','A sheltered driving position and taller silhouette.',p=>{
 for(let d of sides){box(p,paint,0,.46,d*.72,1.62,.92,.103,.05);box(p,gold,0,.89,d*.73,1.65,.05,.138)
 sign(p,'Nº 0'+(7+(design.edit||0)),0,.49,d*.776,.73,.32,'','#ffe3a2',d<0?pi:0)
 for(let x of [-.74,.74]){cyl(p,brass,x,1.38,d*.72,.054,1.09);cyl(p,gold,x,.94,d*.72,.075,.19)}}
 box(p,paint,-.77,.88,0,.096,1.78,1.49,.04);box(p,paint,.77,.47,0,.12,.94,1.5)
 box(p,iron,0,1.94,0,1.98,.172,1.88,.079);box(p,gold,0,1.868,0,1.93,.038,1.85);realCab(p);if(has('rail'))driverGear(p);else{seat(p);cabPanel9(p)}
},2)
function crate(p,s=1){let q=group(p);q.scale.setScalar(s);box(q,wood,0,.5,0,.98,.98,.98)
 for(let d of sides){for(let y of [.08,.92]){box(q,0x936840,0,y,d*.5,1,.132,.065);box(q,0x815535,d*.5,y,0,.065,.132,1)}
 for(let x of [-.43,.43])box(q,0x98653d,x,.5,d*.5,.12,.82,.063)
 box(q,0x95633c,0,.5,d*.512,.109,1.04,.054).rotation.z=.78}
}
def(2,'bed','Truck bed',126,'deck','A timber cargo bed with a crated load.',p=>{
 for(let d of sides){for(let j=0;j<3;j++){box(p,wood,0,.15+j*.223,d*.756,1.61,.2,.1);box(p,wood,d*.764,.15+j*.223,0,.1,.2,1.49)}
 for(let x of [-.733,0,.733])box(p,steel,x,.36,d*.81,.11,.72,.06)}
 crate(group(p,-.36,0,-.11),.58);crate(group(p,.31,0,.076),.72)
},2)
def(2,'hood','Bonnet',57,'deck','A curved enamel cover for an open frame.',p=>{box(p,paint,0,.365,0,.8,.73,1.45,.15);for(let d of sides)for(let j=-2;j<=2;j++)box(p,brass,j*.132,.36,d*.728,.052,.403,.034).rotation.z=-.12})
def(2,'light','Headlamps',13,'light','Twin glowing carriage lamps on the nose.',p=>{for(let d of sides){cyl(p,brass,0,.18,d*.704,.037,.38);lamp(p,0,.407,d*.704,.183)}})
def(2,'bumper','Pilot',40,'bumper','A classic flared locomotive pilot.',p=>{for(let i=-5;i<=5;i++)rod(p,red,[0,0,i*.154],[.51,-.44,i*.187],.047);box(p,iron,.5,-.44,0,.12,.1,2)})
def(2,'flag','Pennant',3,'flag','A racing pennant for the tail of your machine.',p=>{cyl(p,bright,0,1,0,.024,2);ball(p,gold,0,2.03,0,.06);for(let i=0;i<18;i++)box(p,red,-.025-i*.043,1.74,0,.05,.43-i*.023,.026)})
function wings(p){
 for(let d of sides){
 box(p,0xefd195,0,0,d*2.44,1.96,.135,3.82,.066)
 box(p,red,0,0,d*4.21,1.955,.146,.34,.07)
 for(let j=1;j<8;j++)box(p,0xd9a865,0,0,d*(.6+j*.424),1.93,.15,.031)
 for(let x of [-.911,.911]){rod(p,wood,[x,0,d*.61],[x,0,d*4.08],.062);rod(p,brass,[x*.62,-.71,d*.66],[x,0,d*2.7],.035)}
 }}
def(3,'wing','Main wings',98,'wing','Adds lift at speed. Fit a propeller and a tail to fly.',wings,2)
def(3,'prop','Propeller',48,'prop','Drives the aircraft. With wings, hold W to take off.',p=>{
 cyl(p,iron,0,0,0,.24,.41,'x');cyl(p,gold,.22,0,0,.19,.16,'x');ball(p,copper,.31,0,0,.157)
 for(let d of sides){ball(p,wood,.23,d*.643,0,.058,.58,.157).rotation.y=.34;box(p,bright,.23,d*1.093,0,.087,.095,.19,.037)}
})
def(3,'tail','Tail fin',32,'tail','Improves turning and climb rate in flight.',p=>{
 box(p,wood,0,.38,0,.16,.84,.16);box(p,0xf7da9e,-.12,.75,0,1,.094,3.42,.04)
 box(p,red,-.16,1.24,0,.84,1.072,.115,.054).rotation.z=.29
 box(p,milk,-.18,1.28,0,.88,.16,.128).rotation.z=.29
})
def(3,'jet','Ducted fan',70,'prop','A ducted fan with higher static thrust than the wooden propeller.',p=>{
 ring(p,steel,0,0,0,.86,.108,'x');for(let j=0;j<6;j++)box(p,iron,0,0,0,.12,1.57,.13).rotation.x=j*pi/6;ball(p,bright,0,0,0,.29,.23,.23)
})
def(4,'coal','Coal bunker',128,'deck','Steady heat for a boiler. A little heavier than gasoline.',p=>{
 box(p,paint,0,.38,0,.79,.76,1.47,.061)
 for(let y of [.107,.716])box(p,brass,0,y,0,.81,.069,1.49,.021)
 for(let i=0;i<43;i++){let x=rnd()*.58-.29,z=rnd()*1.23-.61;mesh(p,geo('coal',()=>new T.DodecahedronGeometry(.137)),i%3?black:iron,x,.74+.22*rnd()-.16*abs(z),z).rotation.x=i}
})
def(4,'gas','Gasoline',64,'deck','Lighter, hotter fuel for more speed and quicker takeoff.',p=>{
 box(p,red,0,.46,0,.72,.92,1.31,.13);for(let d of sides){box(p,iron,0,.46,d*.438,.744,.956,.078,.027);sign(p,'FUEL',0,.49,d*.662,.62,.25,'#7a1811','#fff3bd',d<0?pi:0)}
 cyl(p,steel,.19,.96,.16,.119,.13);box(p,brass,-.14,1,0,.098,.17,.61,.037)
})
def(5,'nails','Nails',3,'fix','Reinforces the deck and reduces body roll.',p=>{for(let d of sides)for(let i=-1;i<=1;i++){cyl(p,steel,i*.22,-.1,d*.826,.031,.2,'z');cyl(p,bright,i*.22,-.1,d*.93,.062,.036,'z')}})
def(5,'screw','Screws',5,'fix','Locks down the frame for better high-speed steering.',p=>{for(let d of sides)for(let i of [-1,1]){cyl(p,steel,i*.21,-.1,d*.85,.047,.21,'z');for(let j=0;j<6;j++)ring(p,iron,i*.21,-.1,d*(.81+j*.021),.05,.013);cyl(p,gold,i*.21,-.1,d*.961,.085,.054,'z',6);box(p,iron,i*.21,-.1,d*.99,.118,.022,.009).rotation.z=.71}})
def(5,'brace','Cross brace',18,'brace','Stiffens the chassis for rough terrain.',p=>{for(let d of sides)for(let s of sides)box(p,steel,0,-.18,d*.849,.855,.09,.062).rotation.z=s*.36})
const P=(id,i=0)=>({id,i}),copy=o=>JSON.parse(JSON.stringify(o)),blank=()=>({name:'Untitled build',paint:0,frame:null,items:[]})
const frames=[['oak','Oak ladder',136,'Light timber rails with moderate torsional stiffness.'],['ironframe','Riveted iron',175,'Balanced weight and stiffness for road or rail.'],['truss','Airframe',89,'Open triangulated spars reduce weight for flight.'],['boxbeam','Box girder',242,'Heavy crossmembers resist roll on rough ground.']]
for(let [id,title,kg,desc] of frames)def(6,id,title,kg,'foundation',desc,g=>frame(g,id))
const stations={water:[-2.03,-.59,0],pump:[-1.09,-.57,.47],feed:[0,-.35,-.81],heater:[.46,-.52,-.48],burner:[.79,-.48,0],draft:[2.46,-.46,0],lag:[0,-.31,.837],drive:[-.44,-.505,0],shaft:[0,-.55,0],diff:[-1.61,-.527,0],steer:[2.01,-.53,0],control:[-.55,.52,-.766],meter:[-.46,.96,-.74],reg:[.447,.84,-.755],exhaust:[1.55,.6,-.802],ballast:[0,-.43,0],rear:[-3.15,.39,0],rudder:[-3.48,1,0],flaps:[0,.99,0],spoiler:[0,1.07,0],strut:[0,0,0],damper:[0,-.55,0]}
function can(g,r,l,c,axis='z'){
 cyl(g,c,0,0,0,r,l,axis)
 for(let d of sides){
 let pos=axis=='z'?[0,0,d*l*.45]:[d*l*.45,0,0]
 cyl(g,brass,...pos,r*1.08,.053,axis)
 cyl(g,iron,...pos,r*1.04,.025,axis)
 }}
function gear(g,x,r,teeth,c){
 cyl(g,c,x,0,0,r,.102,'x')
 for(let j=0;j<teeth;j++){let t=j*tau/teeth;box(g,c,x,r*cos(t),r*sin(t),.103,.064,.034).rotation.x=t}
 cyl(g,iron,x,0,0,r*.58,.12,'x');cyl(g,gold,x,0,0,r*.25,.155,'x',8)
}
function equipment(cat,slot,rows){for(let [id,n,kg,desc,build] of rows)def(cat,id,n,kg,slot,desc,build)}
equipment(7,'water',[
 ['cistern','Copper cistern',92,'Carries 65 kg of water. Check remaining water with I.',g=>{can(g,.231,1.48,copper);cyl(g,gold,0,.241,.5,.099,.072)}],
 ['drums','Twin drums',156,'Holds 125 kg for long runs. Adds rear axle load.',g=>{for(let x of [-.18,.18])can(group(g,x,0,0),.166,1.57,paint)}],
 ['flask','Flight flask',32,'A lightweight 22 kg water supply for short flights.',g=>{can(g,.13,1.14,steel);gauge(g,0,0,.57,.1)}]])
equipment(7,'pump',[
 ['ram','Ram pump',19,'Mechanical feed pump. Draws 2% of shaft power.',g=>{can(g,.124,.49,brass,'x');cyl(g,steel,-.31,0,0,.056,.265,'x');ring(g,red,-.41,0,0,.163,.034,'x')}],
 ['injector','Steam injector',8,'Uses 6% extra steam to feed the boiler. Saves weight.',g=>{cyl(g,copper,0,0,0,.056,.51,'x',16,.129);for(let x of [-.19,.17])cyl(g,gold,x,0,0,.139,.046,'x');cyl(g,brass,0,.1,0,.06,.256)}]])
equipment(7,'feed',[['waterline','Feed pipe',8,'Connects the reservoir, pump and boiler inlet.',g=>{pipe(g,copper,.04,[-2,-.24,.22],[-1.44,-.28,.19],[-1,-.22,1.28],[-.62,-.16,.02],[.78,-.14,0],[.91,.07,.16]);for(let x of [-.35,.14,.56])cyl(g,gold,x,-.148,0,.062,.083,'x')} ]])
equipment(7,'heater',[['preheat','Economizer',27,'Captures exhaust heat and cuts feedwater heating demand by 12%.',g=>{for(let i=-4;i<=4;i++)ring(g,copper,i*.079,0,0,.174,.038,'x');cyl(g,iron,0,0,0,.123,.87,'x')} ]])
equipment(8,'burner',[
 ['grate','Coal grate',43,'Burns coal only. Slow warm-up and low mass.',g=>{box(g,iron,0,0,0,.78,.32,1.39,.04);for(let j=-3;j<=3;j++)box(g,brass,.097*j,0,.704,.035,.21,.028)}],
 ['nozzle','Vapor burner',24,'Atomizes gasoline only. Fast throttle response.',g=>{can(g,.139,1.22,red);for(let z of [-.45,0,.45])cyl(g,brass,0,.136,z,.05,.24)}],
 ['dual','Twin furnace',78,'Switches from gasoline to coal when gasoline runs out.',g=>{for(let x of [-.21,.21])can(group(g,x,0,0),.194,1.45,iron);box(g,copper,0,.167,0,.64,.07,1.04)}]])
equipment(8,'draft',[
 ['blower','Forced draft',19,'Increases heat delivery by 15% at 3% shaft power cost.',g=>{can(g,.214,.255,steel,'x');for(let j=0;j<6;j++)box(g,brass,.15,0,0,.034,.053,.4).rotation.x=j*pi/6}],
 ['scoop','Air scoop',7,'Increases heat delivery with road speed.',g=>{cyl(g,iron,0,0,0,.085,.46,'x',16,.24);ring(g,brass,.228,0,0,.24,.02,'x')} ]])
equipment(8,'lag',[
 ['wrap','Pipe lagging',9,'Insulated steam main. Halves standing heat loss.',g=>{cyl(g,0xbda781,0,0,0,.048,4.65,'x');for(let j=-7;j<=7;j++)cyl(g,brass,j*.3,0,0,.059,.026,'x')}],
 ['superheat','Superheater',30,'Raises useful work per kg of steam by 16%.',g=>{for(let y of [-.053,.053])cyl(g,copper,0,y,0,.038,3.01,'x');for(let d of sides)cyl(g,brass,1.49*d,0,0,.053,.18)}]])
equipment(9,'drive',[['reduction','Hill gears',52,'3.4 to 1 reduction. High starting torque and low road speed.',g=>{gear(g,0,.207,16,steel);gear(g,.15,.11,10,brass)}],
 ['standard','Road gears',37,'2.1 to 1 reduction for general use.',g=>{gear(g,-.08,.172,14,brass);gear(g,.08,.13,12,steel)}],
 ['overdrive','Speed gears',28,'1.45 to 1 reduction. Higher maximum speed with less pull.',g=>{gear(g,-.09,.109,10,iron);gear(g,.06,.171,15,copper)}],
 ['coupling','Rail coupling',44,'Direct drive for rail wheels. Locks the wheel speed to the crank.',g=>{for(let d of sides){cyl(g,iron,0,0,d*.17,.2,.12,'z');ring(g,brass,0,0,d*.237,.148,.032)}cyl(g,steel,0,0,0,.074,.52,'z')}],
 ['aerogear','Prop drive',22,'Speed multiplier for a propeller or ducted fan. Requires wings.',g=>{gear(g,0,.178,16,copper);gear(g,.117,.088,9,steel);cyl(g,steel,0,0,0,.044,.72,'x')} ]])
equipment(9,'shaft',[['shaft','Drive shaft',18,'Carries torque from the gearbox to the driven axle or propeller.',g=>{cyl(g,steel,0,0,0,.053,4.74,'x');for(let x of [-2.31,-.83,1.68,2.31])cyl(g,brass,x,0,0,.095,.16,'x',8)}]])
equipment(9,'diff',[['locker','Locking diff',26,'Increases rough-ground traction at a cost to steering lock.',g=>{ball(g,iron,0,0,0,.245,.17,.24);ring(g,copper,0,0,0,.185,.023);cyl(g,steel,0,0,0,.073,.9,'z')} ]])
equipment(10,'steer',[
 ['rack','Steering rack',16,'Quick steering and a tight turning circle.',g=>{cyl(g,steel,0,0,0,.055,1.89,'z');for(let d of sides)cyl(g,brass,0,0,d*.68,.088,.27,'z')}],
 ['worm','Worm steering',24,'Slower input response with reduced high-speed steering angle.',g=>{can(g,.122,1.07,brass);for(let i=-4;i<=4;i++)ring(g,steel,0,0,i*.11,.125,.024)}]])
equipment(10,'control',[['lever','Throttle lever',6,'Opens the steam valve. Required for all engines.',g=>{box(g,iron,0,0,0,.25,.18,.14);rod(g,steel,[0,0,0],[.19,.49,0],.027);ball(g,red,.19,.49,0,.069)}]])
equipment(10,'meter',[['dial','Manometer',5,'Adds a calibrated pressure dial and a larger gauge range in live instruments.',g=>{gauge(g,0,0,0,.183,-1);cyl(g,brass,0,-.23,0,.034,.16)}]])
equipment(10,'reg',[
 ['governor','Governor',9,'Limits forward speed to 75% for precise testing.',g=>{cyl(g,brass,0,0,0,.028,.48);for(let d of sides){rod(g,steel,[0,.208,0],[.15*d,0,0],.019);ball(g,brass,.15*d,0,0,.073)}}],
 ['cutoff','Cutoff valve',8,'Shortens steam admission. Saves steam at the cost of starting torque.',g=>{ring(g,red,0,0,0,.15,.026);cyl(g,brass,0,0,0,.055,.3,'z');for(let i=0;i<3;i++)box(g,red,0,0,0,.024,.296,.024).rotation.z=i*pi/3}]])
equipment(10,'exhaust',[['muffler','Silencer',11,'Reduces exhaust noise and adds back pressure.',g=>can(g,.112,.63,steel,'x')]])
equipment(11,'ballast',[
 ['weight','Iron ballast',115,'Move between stations to adjust axle loads and center of mass.',g=>{for(let z of [-.48,.48])box(g,iron,0,0,z,.69,.21,.41,.042)}],
 ['sand','Sand sacks',47,'Fine adjustment of fore and aft balance.',g=>{for(let z of [-.45,.45])ball(g,0xa48558,0,0,z,.33,.139,.244)}]])
equipment(11,'rear',[
 ['box','Tool chest',35,'A rear-mounted load for balancing a heavy nose.',g=>{box(g,paint,0,0,0,.42,.56,1.46,.063);for(let d of sides)box(g,brass,0,0,.53*d,.445,.588,.065)}],
 ['cargo','Timber load',218,'Test the effect of a heavy payload on stopping distance.',g=>{for(let i=0;i<5;i++)cyl(g,wood,0,.148*i,0,.119,1.7,'z',12)}]])
equipment(11,'damper',[['shock','Oil dampers',14,'Extra damping for bounce after rough terrain.',g=>{for(let d of sides){cyl(g,steel,0,.13,d*.79,.049,.48);cyl(g,red,0,0,d*.79,.08,.213)}}]])
equipment(12,'rudder',[['rudder','Rudder',12,'Boosts yaw authority. Requires a tail fin.',g=>box(g,red,0,0,0,.34,1.09,.086,.039)]])
equipment(12,'flaps',[
 ['flap','Landing flaps',23,'More lift and drag at low speed. Requires a wing.',g=>{for(let d of sides)box(g,wood,-1.112,0,2.24*d,.372,.062,2.94,.024).rotation.z=.24}],
 ['slats','Leading slats',16,'Delays wing stall at steep angles of attack.',g=>{for(let d of sides)cyl(g,brass,1.034,0,2.5*d,.076,3.47,'z')} ]])
equipment(12,'spoiler',[['aileron','Ailerons',16,'Faster roll response in banked turns.',g=>{for(let d of sides)box(g,red,-.9,0,3.586*d,.21,.06,1.436)}]])
equipment(12,'strut',[['wire','Wing bracing',8,'Adds drag and damps rolling motion.',g=>{for(let d of sides)for(let x of [-.62,.62])rod(g,steel,[x,0,.77*d],[x,1.05,3.81*d],.014)}]])
def(0,'vertical','Upright boiler',182,'deck','One deck position. Rated for 68% of standard output. Low steam reserve.',g=>{
 cyl(g,iron,0,.737,0,.401,1.462)
 for(let y of [.12,.37,1.17,1.425])cyl(g,gold,0,y,0,.421,.054)
 for(let d of sides){gauge(g,0,.91,.406*d,.153,d);box(g,brass,0,.29,.418*d,.47,.287,.065,.032)}
 for(let j=0;j<14;j++)ball(g,steel,.406*sin(j*tau/14),1.33,.406*cos(j*tau/14),.026)
})
def(0,'flash','Flash boiler',149,'deck','Two stations. Low water inventory and rapid pressure changes. Best with gasoline.',g=>{
 box(g,iron,0,.23,0,1.59,.46,1.19,.1)
 for(let d of sides){cyl(g,steel,0,.868,.319*d,.308,1.41,'x');for(let i=-7;i<=7;i++)ring(g,copper,i*.102,.868,.319*d,.323,.043,'x')}
 box(g,paint,0,1.311,0,1.538,.239,1.214,.09)
 for(let x of [-.63,.63])for(let d of sides)cyl(g,brass,x,.89,.629*d,.053,1.055)
},2)
def(0,'compound','Compound twin',195,'side','Two expansion stages. Lower steam use and more sustained torque.',g=>{
 parts.engine.fn(g)
 for(let d of sides){can(group(g,.15,.415,d*1.032),.148,.73,paint,'x');pipe(g,copper,.039,[.36,.112,d*1.18],[.46,.343,d*1.21],[.28,.443,d*1.144])}
})
def(0,'single','Light piston',83,'side','Lightweight power unit rated for 78% of standard output.',g=>{
 for(let d of sides){cyl(g,steel,.14,.035,d,.152,.792,'x');for(let x of [-.24,.48])cyl(g,copper,x,.035,d,.17,.062,'x');box(g,iron,0,-.06,d*.837,.86,.176,.213)}
})
for(let [id,title,kg,rad,c,desc] of [
 ['mine','Haulage twin',242,.299,paint,'Wide bore · 36% more starting pull. Lower speed, 13% more steam.'],
 ['express','Express twin',157,.192,steel,'Short stroke · 19% higher speed limit, 23% less starting pull.'],
 ['eco','Economy single',92,.17,red,'62% output · 23% less steam use for light loads.']
])def(0,id,title,kg,'side',desc,g=>{
 for(let d of sides){
 cyl(g,c,.143,.035,d,rad,.84,'x',36)
 box(g,iron,.086,.034,d*.84,1.067,.291,.224)
 for(let x of [-.27,-.19,.472,.556]){cyl(g,brass,x,.035,d,rad+.025,.045,'x')
 for(let j=0;j<10;j++)cyl(g,steel,x-.027,.035+rad*cos(j*tau/10),d+rad*sin(j*tau/10),.016,.036,'x',6)}
 for(let j=0;j<8;j++)ring(g,iron,-.102+j*.072,.035,d,rad,.009,'x')
 pipe(g,copper,.037,[.34,.118,d],[.34,.383,d],[.13,.435,.696*d])
 if(id=='mine')box(g,paint,.113,.358,d,.648,.117,.307,.021)
 }
})
Object.assign(stations,{nose:[3.1,.54,0],oiler:[.37,.37,.81],sandpot:[1.56,.71,-.75],aux:[-.9,-.53,-.72],recuperator:[1.32,.42,.796],jacket:[1.02,-.31,-.79]})
equipment(2,'nose',[['stream','1936 • Streamliner nose',68,'Raises the speed ceiling 11%.',g=>{ball(g,paint,0,0,0,.71,.64,.783);for(let j=-2;j<3;j++)ring(g,steel,j*.055,0,0,.723,.018,'x')} ]])
equipment(5,'oiler',[['lubricator','1909 • Mechanical oiler',17,'Cuts rail wear by 43%.',g=>{box(g,brass,0,0,0,.31,.235,.24);for(let i=-2;i<=2;i++)cyl(g,copper,i*.053,-.21,0,.013,.29)}]])
equipment(1,'sandpot',[['sander','1887 • Steam sander',52,'Raises the adhesion limit on rails.',g=>{cyl(g,iron,0,0,0,.191,.44);ball(g,gold,0,.21,0,.2,.1,.2);pipe(g,copper,.025,[0,0,0],[0,-.7,0],[.18,-1,-.33])}]])
equipment(9,'aux',[['lowgear','1892 • Reduction drive',64,'29% more pull and a 23% lower speed limit.',g=>{gear(g,0,.252,18,steel);gear(g,.27,.11,12,brass)}]])
equipment(0,'recuperator',[['bleed','1924 • Steam reheater',32,'Reduces steam demand by 12%.',g=>{for(let i=0;i<9;i++)ring(g,copper,i*.061,0,0,.154,.028,'x')} ]])
equipment(8,'jacket',[['lag2','1950 • Mineral jacket',21,'Reduces standing heat losses by 64%.',g=>{cyl(g,steel,0,0,0,.094,2,'x');for(let i=-6;i<=6;i++)ring(g,iron,i*.15,0,0,.097,.019,'x')} ]])
Object.assign(stations,{airpump:[1.91,.05,.86],feedheat:[-.33,.39,-.83],equalizer:[-.52,-.27,.83],booster:[-1.2,-.36,-.81]})
function ribbedPump(g,c,n){
 for(let i=0;i<n;i++){
 let h=group(g,(i-(n-1)/2)*.25,0,0)
 cyl(h,c,0,0,0,.102,.49)
 for(let j=-4;j<=4;j++)cyl(h,iron,0,j*.049,0,.119,.016)
 for(let d of sides){cyl(h,brass,0,d*.239,0,.12,.041);cyl(h,steel,0,d*.279,0,.059,.05,'y',6)}
 pipe(h,copper,.021,[0,.302,0],[.049,.355,0],[.049,.355,-.29])
 }
 box(g,iron,0,0,-.114,.26*n,.22,.07)
}
equipment(1,'airpump',[
 ['airbrake','1894 • Westinghouse pump',67,'Adds 0.65 m/s² braking on this locomotive.',g=>ribbedPump(g,steel,1)],
 ['tandem','1921 • Cross compound pump',115,'Adds 1.05 m/s² braking on this locomotive.',g=>ribbedPump(g,paint,2)]])
equipment(7,'feedheat',[
 ['exhaustcoil','1907 • Exhaust feed coil',42,'Cuts feedwater heat demand by 9%.',g=>{
 cyl(g,iron,0,0,0,.128,.67,'x')
 for(let j=-7;j<=7;j++)ring(g,copper,j*.041,0,0,.145,.018,'x')
 for(let d of sides)pipe(g,brass,.035,[.33*d,0,0],[.39*d,0,0],[.39*d,.18,.23])}],
 ['ejector','1931 • Recovery ejector',76,'Returns 36% of otherwise lost water.',g=>{ribbedPump(g,copper,2);cyl(g,steel,0,-.358,0,.093,.64,'x')}]])
equipment(5,'equalizer',[
 ['shoe','1884 • Cast grip weights',216,'More adhesive weight with a higher rolling mass.',g=>{
 for(let j=0;j<5;j++)box(g,iron,0,j*.048,0,.762,.045,.199,.012)
 for(let d of sides)cyl(g,brass,d*.244,.095,0,.035,.315,'y',6)}],
 ['oilbath','1912 • Oil bath bearings',34,'Reduces rail rolling resistance by 25% on this unit.',g=>{
 box(g,paint,0,0,0,.59,.195,.19,.03);for(let d of sides){cyl(g,brass,.16*d,0,.11,.091,.076,'z');cyl(g,iron,.16*d,0,.155,.052,.04,'z',6)}}]])
equipment(9,'booster',[
 ['boosterMotor','1923 • Trailing booster',138,'Adds 25% pull below 18 km/h, with extra steam demand.',g=>{
 for(let d of sides){cyl(g,iron,0,0,d*.11,.114,.65,'x');for(let j of sides)cyl(g,bright,j*.307,0,d*.11,.13,.058,'x',12)}
 pipe(g,copper,.025,[0,0,-.11],[0,.28,-.11],[0,.28,.38])}]])
function priority(id){return +((({speed:['express','flash','overdrive','gas','stream','nozzle'],pull:['boosterMotor','shoe','mine','boiler','sander','lowgear','reduction','compound'],range:['exhaustcoil','ejector','eco','drums','condenser','coal','grate','bleed','lag2']})[design.goal]||[]).includes(id))}
function settings(){
 let el=$('#opts')
 if(!el.children.length){
 el.innerHTML='<input id="findpart" placeholder="Search parts" aria-label="Search parts"><label>Prioritize <select id="goal"><option value="">Balanced</option><option value="speed">Speed</option><option value="pull">Pull</option><option value="range">Range</option></select></label><label><input id="handfit" type="checkbox"> Manual assembly</label><div id="fleet"></div>'
 $('#handfit').onchange=e=>{remember();design.manualFit=e.target.checked;save('current',design)}
 $('#findpart').oninput=()=>{cancel();cards()}
 $('#goal').onchange=e=>{remember();design.goal=e.target.value;change();cards()}
 }
 el.hidden=!design.frame
 $('#goal').value=design.goal||'';$('#handfit').checked=!!design.manualFit
 if(design.frame)fleetSettings()
}

const boilers=()=>design.items.filter(a=>['boiler','vertical','flash'].includes(a.id))
const supportsTop=(a,i)=>Math.abs(a.i-i)<parts[a.id].len/2
function connectLines(){
 if(!boilers().length)return
 let b=boilers()[0].i*.84
 let g=group(vehicle,0,base,0);g.name='serviceLines'
 for(let a of at('side')){
 let x=loc(a)[0],y=loc(a)[1]
 for(let d of sides){
 let z=d*.806
 pipe(g,copper,.031,[b,.53,d*.38],[b,.525,z],[b+.085,.434,z],[x-.095,.38,z],[x,.32+y,d*.84],[x,.19+y,d*1.025])
 for(let dx of [-.04,.04])cyl(g,brass,x+dx,.38,z,.051,.061,'x')
 }}
 if(has('waterline'))pipe(g,brass,.038,[.91,.07,-.65],[.84,.192,-.713],[b,.211,-.704],[b,.239,-.316])
 batch(g)
}

const frameMass=()=>parts[design.frame]?.mass||0
function checklist(){
 let todo=[],need=(label,...ids)=>{if(!ids.some(has))todo.push({label,ids})}
 if(!design.frame)return [{label:'Choose a frame',ids:frames.map(f=>f[0])}]
 need('Boiler','boiler','vertical','flash');need('Water supply','cistern','drums','flask');need('Feed pump','ram','injector');need('Feed pipe','waterline')
 need('Firebox',...(has('gas')?['nozzle','dual']:has('coal')?['grate','dual']:['grate','nozzle','dual']))
 need('Compatible fuel',...(has('grate')?['coal']:has('nozzle')?['gas']:['coal','gas']))
 need('Piston engine','engine','compound','single','mine','express','eco');need('Throttle','lever')
 let rail=has('rail')>0,air=has('aerogear')||has('wing')||at('prop').length
 if(rail&&air)todo.push({label:'Use landing gear instead of rail wheels',ids:['small']})
 let valid=at('axle').filter(a=>air||!rail?a.id!='rail':a.id=='rail')
 if(valid.length<2||valid.length!=at('axle').length)todo.push({label:'Fit two compatible axles',ids:air?['small','spoke']:rail?['rail']:['spoke','tyre','small','rail']})
 need('Transmission',...(air?['aerogear']:rail?['coupling']:['standard','reduction','overdrive']))
 need('Drive shaft','shaft')
 if(air){need('Main wings','wing');need('Propulsion','prop','jet');need('Tail fin','tail')}
 else if(!rail)need('Steering','rack','worm')
 return todo
}

function read(k,d){try{return JSON.parse(localStorage.getItem('swForge5'+k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem('swForge5'+k,JSON.stringify(v));return true}catch{return false}}
let design=blank(),library=read('garage',[]),history=[],future=[],category=6,active=null,hovered=-1,run=null,now=0,angles={a:.59,e:.274,r:1},base=1.19,spins=[],vents=[],metrics,models=[],points=[],selected=-1
const paints=[['Verdigris',0x25544c],['Oxide red',0x783426],['Prussian blue',0x244266],['Ochre',0xab6829],['Parchment',0xbeb195],['Graphite',0x33393b],['Plum',0x573847]]
const by=id=>design.items.filter(a=>a.id==id),has=id=>by(id).length,slot=a=>parts[a.id].slot,at=s=>design.items.filter(a=>slot(a)==s)
function stats(){
 let mass=frameMass()+design.items.reduce((t,a)=>t+parts[a.id].mass+fitMass(a),0),needs=[]
 needs=checklist().map(t=>t.label)
 let axles=at('axle'),ax=axles.map(a=>a.i).sort((a,b)=>a-b)

 let air=!!(has('wing')&&at('prop').length),rail=has('rail')>=2&&!air
 let hp=needs.length?0:Math.round((97+min(1,has('stack'))*5+min(1,has('gas'))*(has('grate')?0:53)+min(1,has('condenser'))*4)*min(has('boiler')+.68*has('vertical')+(has('gas')?1.08:.79)*has('flash'),has('engine')+1.12*has('compound')+.78*has('single')+1.19*has('mine')+.97*has('express')+.62*has('eco')))
 hp=Math.round(hp*(fitted('early')?.94:fitted('late')?1.08:1))
 let top=hp?air?clamp(41*(hp/150)**.333,0,55):rail?26.1:22.2:0
 top*= (has('stream')?1.11:1)*(has('lowgear')?.77:1)*(has('mine')?.68:has('express')?1.19:has('eco')?.81:1)*(has('governor')?.75:1)*(air||rail?1:2.1/ratio())
 return {needs,air,rail,hp,mass,top,oil:has("oilbath")?mass:0,span:ax.at(-1)-ax[0],lift:air?sqrt(2*mass*9.80665/(1.225*17.9*has('wing')*1.19)):999}
}
function ratio(){return has('reduction')?3.4:has('overdrive')?1.45:2.1}
function loc(a){
 let s=slot(a),x=a.i*.84
 if(stations[s]){
 let [u,v,w]=stations[s]
 if(s=='burner'&&boilers().length)u=boilers()[0].i*.84
 if(['strut','flaps','spoiler'].includes(s))u=(by('wing')[0]?.i||0)*.84
 return [u+x,v,w]
 }
 if(s=='axle'||s=='brake'){let wh=s=='axle'?a.id:at('axle').find(o=>o.i==a.i)?.id;return [x,(wh=='small'?.55:wh=='rail'?.76:.83)-base,0]}
 if(s=='spring')return [x,-.59,0]
 if(s=='prop')return [3.26,.61,0]
 if(s=='light')return [2.93,0,0]
 if(s=='side'&&has('rail')>=2&&!(has('wing')&&at('prop').length))return [x,-.23,0]
 if(s=='side'&&at('axle').some(o=>o.i==a.i))return [x,.704,0]
 if(s=='bumper')return [3.04,-.207,0]
 if(s=='flag')return [-2.89,0,-.69]
 if(s=='tail')return [-2.96,.02,0]
 return [x,s=='top'?1.44:s=='wing'?1.05:s=='fly'?.49:0,0]
}
function conflict(a,b){if(slot(a)!=slot(b))return false
 return abs(a.i-b.i)<(parts[a.id].len+parts[b.id].len)/2-.01 || (slot(a)=='axle'&&abs(a.i-b.i)<2)}
function mounts(id,omit){
 let {slot:s,len:l}=parts[id],m=[]
 let test=i=>{let a=P(id,i),replace=design.items.filter(b=>b!==omit&&conflict(a,b));if(replace.some(b=>b.id==id&&b.i==i))return
 if(['spring','brake'].includes(s)&&!at('axle').some(b=>b.i==i))return
 if(s=='top'&&!boilers().some(b=>supportsTop(b,i)))return
 if(['side','axle','fly'].includes(s)&&abs(i)>2)return
 if(s=='wing'&&i< -2)return
 m.push({a,replace})}
 if((stations[s]&&s!='ballast'&&s!='damper')||['foundation','prop','light','bumper','tail','flag'].includes(s))test(0)
 else for(let i=-3+(l-1)/2;i<=3-(l-1)/2;i++)test(i)
 let pref={boiler:1,vertical:1,flash:1.5,engine:0,stack:2,whistle:0,seat:-1,coal:-3,gas:-3,bed:-1.5,cab:-1.5,wing:.5}[id]??(s=='axle'?at('axle').some(a=>a.i==2)?-2:2:0)
 return m.sort((u,v)=>u.replace.length-v.replace.length||abs(u.a.i-pref)-abs(v.a.i-pref))
}
function frame(p,id=design.frame){
 if(!id)return
 if(id=='truss'){
 for(let d of sides){
 for(let y of [-.32,-.044])rod(p,steel,[-3,y,.78*d],[3,y,.78*d],.045)
 for(let j=0;j<14;j++)rod(p,brass,[-3+j*.428,j%2?-.32:-.044,.78*d],[-3+(j+1)*.428,j%2?-.044:-.32,.78*d],.027)
 }
 for(let i=-4;i<=4;i++)box(p,wood,i*.74,-.066,0,.122,.124,1.76)
 return
 }
 if(id=='boxbeam')for(let d of sides){
 box(p,steel,0,-.303,d*.84,6.1,.322,.223,.034)
 for(let i=-8;i<=8;i++)cyl(p,gold,i*.34,-.316,d*.967,.044,.041,'z',6)}
 
 box(p,id=='oak'?wood:iron,0,-.26,0,5.97,.22,1.59,.05)
 for(let i=-3;i<=3;i++){box(p,wood,i*.84,-.074,0,.834,.147,1.7,.016)
 for(let d of sides)for(let j of [-.31,.31])cyl(p,steel,i*.84+j,.003,d*.75,.028,.015,'y',6)}
 for(let d of sides){
 box(p,id=='oak'?wood:red,0,-.193,d*.836,5.96,.245,.114,.026)
 box(p,brass,0,-.094,d*.896,5.92,.031,.021)
 for(let i=-8;i<=8;i++)cyl(p,brass,i*.344,-.22,d*.9,.04,.035,'z',6)
 box(p,iron,d*2.97,-.208,0,.18,.33,1.95,.04)
 for(let j of sides){cyl(p,brass,d*3.08,-.204,j*.693,.113,.22,'x');cyl(p,iron,d*3.18,-.204,j*.693,.154,.069,'x')}
 }
}
// A two-cylinder double-acting engine. Each crosshead slides on a fixed guide.
// The opposite crank is quartered so the two rods never reach dead center together.
let valveGears=[],couplers=[],dials=[],benchAngle=0
// A locomotive's main rod acts on a driving axle. Its two crankpins are
// 90 degrees apart, and the other coupled axles follow the same phase.
function railLink(g,a,d){
 const x=g.position.x,axles=by('rail').map(p=>p.i*.84)
 let ax=axles.reduce((u,v)=>abs(x-2.2-v)<abs(x-2.2-u)?v:u)
 if(x-ax<1.65)ax=min(...axles)
 let left=x<ax+.9,sign=left?-1:1
 if(left)ax=max(...axles)
 let y=.76-g.position.y,slide=-sign*.858,dist=Math.hypot(ax-x-slide,y-.035)
 if(dist<.71)return
 let driver=group(g),slider=group(g),link=group(g)
 for(let v of [-.094,.094])box(driver,steel,-sign*.822,.035+v,d*1.402,1.14,.038,.067)
 box(driver,iron,-sign*1.316,.035,d*1.382,.093,.266,.116)
 for(let j of sides)rod(driver,iron,[-sign*1.32,.035,d*1.375],[-sign*1.32,.349,d*.786],.035)
 box(slider,brass,0,0,0,.185,.154,.158,.028)
 cyl(slider,steel,sign*.43,0,-.058*d,.042,.89,'x')
 cyl(slider,gold,0,0,.074*d,.073,.187,'z')
 box(link,steel,dist/2,0,0,dist,.088,.067,.015)
 box(link,iron,dist/2,0,.036*d,dist-.18,.043,.011)
 for(let u of [0,dist]){cyl(link,brass,u,0,0,.088,.102,'z');cyl(link,steel,u,0,d*.048,.05,.077,'z',6)}
 railMotion.push({x,ax,sign,d,dist,y,slider,link})
}

let railMotion=[]
function mechanicalDetails(){
 railMotion=[]
 valveGears=[];couplers=[];dials=[]
 for(let [i,a] of design.items.entries()){
 let g=models[i]
 if(a.id=='boiler'){
 for(let d of sides){
 let hand=group(g,-.18,.94,.811*d)
 box(hand,0x481400,0,.051,0,.012,.122,.009);dials.push([hand,d])
 }
 }
 if(slot(a)!='side')continue
 let companion=design.items.findIndex(b=>b.id=='fly'&&b.i==a.i-1)
 for(let d of sides){
 if(metrics.rail){railLink(g,a,d);continue}
 let mount=group(g),pinHeight=companion>=0?.49-(g.position.y-base):.035,x=companion>=0?-.84:-.89
 if(companion<0){
 box(mount,iron,x,-.071,d*.894,.24,.36,.196,.027)
 cyl(mount,steel,x,.035,d*.946,.18,.195,'z');ring(mount,brass,x,.035,d*1.046,.158,.018)
 }
 for(let j of sides)box(mount,steel,-.433,.035+j*.103,d*1.073,.543,.028,.092,.009)
 for(let j=0;j<8;j++){
 let t=j*pi/4
 for(let end of [-.277,.581])cyl(mount,iron,end,.035+.199*cos(t),d*(1+.199*sin(t)),.026,.048,'x',6)
 }
 for(let j=0;j<8;j++)ring(mount,brass,-.09+j*.064,.035,d,.228,.006,'x')
 cyl(mount,steel,.14,.321,d,.045,.143);cyl(mount,gold,.14,.419,d,.077,.073)
 pipe(mount,copper,.021,[.14,.415,d],[.31,.429,d],[.42,.358,d],[.45,.188,d])
 batch(mount)
 let crank=group(g,x,pinHeight,d*1.083),slider=group(g),link=group(g),r=companion<0?.123:.119,l=companion<0?.478:.662
 box(crank,iron,r*.5,0,0,.24,.108,.078,.024)
 cyl(crank,brass,0,0,0,.091,.187,'z')
 cyl(crank,steel,r,0,d*.069,.061,.163,'z')
 cyl(crank,gold,r,0,d*.158,.038,.037,'z',6)
 box(slider,iron,0,0,0,.133,.174,.125,.019)
 cyl(slider,steel,.174,0,-d*.128,.042,.44,'x')
 cyl(slider,brass,0,0,d*.071,.065,.193,'z')
 cyl(slider,iron,0,0,d*.18,.039,.038,'z',6)
 box(link,steel,l/2,0,0,l,.073,.041,.012)
 box(link,iron,l/2,0,d*.022,l-.15,.031,.005)
 for(let u of [0,l])ring(link,brass,u,0,0,.063,.019)
 valveGears.push({crank,slider,link,r,l,x,pinHeight,d,i,companion})
 }}
 let drivers=design.items.map((a,i)=>({a,i})).filter(({a})=>a.id=='rail').sort((a,b)=>a.a.i-b.a.i)
 for(let j=1;j<drivers.length;j++){
 let first=drivers[j-1],last=drivers[j],l=(last.a.i-first.a.i)*.84
 for(let d of sides){
 let bar=group(vehicle)
 box(bar,steel,l/2,0,0,l,.102,.079,.025);box(bar,red,l/2,0,d*.04,l-.19,.058,.009)
 for(let u of [0,l]){cyl(bar,brass,u,0,0,.092,.129,'z');cyl(bar,steel,u,0,d*.077,.051,.057,'z',6)}
 couplers.push({bar,d,first,last})
 }}
}
function updateMotion(dt,plantState=run){
 let rate=!metrics.hp?0:run?(metrics.air?run.rpm*tau/60:run.speed/phys.conf.radius*(metrics.rail?1:ratio())):1.46
 benchAngle=(benchAngle-rate*dt)%tau
 for(let [h,d] of dials)h.rotation.z=-d*(-1.89+2.66*(metrics.hp?(plantState?.pressure??.98):0)+.012*sin(now*9))
 for(let [g,s,d] of spins){
 if(s=='wheel'){if(run&&metrics.rail)g.rotation.z-=run.speed*dt/g.userData.radius*d}
 else if(s=='prop')g.rotation.x-=dt*(metrics.hp?(run?run.rpm*tau/60*2.36:1.46):0)
 else g.rotation.z=benchAngle
 }
 for(let {crank,slider,link,r,l,x,pinHeight,d,companion} of valveGears){
 let phi=benchAngle+(d<0?pi/2:0),cx=x+r*cos(phi),cy=pinHeight+r*sin(phi),rise=.035-cy
 let dx=sqrt(max(0,l*l-rise*rise))
 crank.rotation.z=phi;slider.position.set(cx+dx,.035,1.09*d)
 link.position.set(cx,cy,d*1.195);link.rotation.z=Math.atan2(rise,dx)
 }
 for(let {x,ax,sign,d,dist,y,slider,link} of railMotion){
 let w=spins.find(([g,s,side])=>s=='wheel'&&side==d&&abs(g.parent.parent.position.x-ax)<.01)
 let phi=(w?w[0].rotation.z*d:0)+(d<0?pi/2:0)
 let cx=ax-x+.32*sin(phi),cy=y-.32*cos(phi),dy=.035-cy,dx=sign*sqrt(max(0,dist*dist-dy*dy))
 slider.position.set(cx+dx,.035,1.405*d);link.position.set(cx,cy,d*1.457);link.rotation.z=Math.atan2(dy,dx)
 }
 for(let {bar,d,first,last} of couplers){
 let g=models[first.i],w=g.children.find(o=>o.isGroup&&o.position.z*d>0),a=w.children[0].rotation.z*d+(d<0?pi/2:0)
 bar.visible=g.visible&&models[last.i].visible
 bar.position.set(g.position.x+.32*sin(a),g.position.y-.32*cos(a),d*1.314)
 }
}
function runningGear(g,a){
 let m=group(g)
 for(let d of sides){
 let z=.706*d
 for(let i=0;i<4;i++){
 let a=.52-.063*i,h=.145+.031*i
 pipe(m,iron,.027,[-a,h+.058,z],[-a*.42,h+.014,z],[0,h,z],[a*.42,h+.014,z],[a,h+.058,z])
 }
 for(let x of [-.51,.51]){
 box(m,steel,x,.291,z,.084,.21,.079,.014)
 cyl(m,brass,x,.207,z,.047,.117,'z',8)
 }
 for(let x of [-.083,.083]){cyl(m,steel,x,.122,z+.075*d,.018,.38,'y',8);cyl(m,brass,x,.31,z+.075*d,.034,.045,'y',6)}
 }
 ball(m,iron,0,0,0,.267,.21,.234)
 ring(m,steel,0,0,0,.206,.024,'x')
 cyl(m,brass,.177,0,0,.113,.219,'x')
}

function springRate(i){let n=at('axle').length;let fraction=i==null?has('spring')/max(1,n):Number(by('spring').some(a=>a.i==i));return (36700-11800*fraction)*({oak:.89,truss:.81,boxbeam:1.28}[design.frame]||1)}
function reactions(){
 let x=at('axle').map(a=>a.i*.84).sort((a,b)=>a-b)
 if(x.length<2)return []
 let c=physicalLayout().center.x,mid=x.reduce((a,b)=>a+b)/x.length
 let den=x.reduce((total,n)=>total+(n-mid)**2,0)
 return x.map(n=>metrics.mass*9.80665*(1/x.length+(c-mid)*(n-mid)/den))
}
function rebuild(){
 clear(vehicle);spins=[];vents=[];models=[];metrics=stats();let nAxles=at('axle').length
 base=nAxles<2?1.19:(at('axle').every(a=>a.id=='small')?1.03:1.268)-min(.185,metrics.mass*9.80665/(2*nAxles*springRate()))
 if(!design.frame){valveGears=[];railMotion=[];couplers=[];dials=[];return}
 paint.color.setHex(paints[design.paint][1])
 let root=group(vehicle,0,base,0);frame(root);batch(root);root.userData.index=-1
 blob(vehicle,0,.01,0,8.5,3.75,.88);blob(vehicle,0,.012,0,6.9,2.78,.62)
 for(let [idx,a] of design.items.entries()){
 let [x,y,z]=loc(a),s=slot(a),g=group(vehicle,x,base+y,z);g.userData.index=idx
 parts[a.id].fn(g)
 if(a.fit)for(let n=0;n<a.fit.length;n++){
 let q=customHardware(g,a,n)
 if(s=='side'&&metrics.rail)q.children.forEach(o=>o.position.z+=Math.sign(o.position.z)*.356)
 }
 if(['control','meter','reg','exhaust'].includes(s)){
 cyl(g,iron,0,-y/2,0,.041,y)
 for(let v of [-y,-.101])cyl(g,brass,0,v,0,.074,.058,'y',8)
 box(g,steel,0,-y+.018,0,.22,.049,.171)
 }
 if(s=='side'&&metrics.rail){
 g.children.forEach(m=>m.position.z+=Math.sign(m.position.z)*.356)
 for(let d of sides){box(g,iron,0,.09,1.033*d,.47,.18,.47);pipe(g,copper,.053,[.09,.256,d*1.363],[.09,.544,d*1.198],[.062,.61,d*.665])}
 }
 if(s=='axle'){
 runningGear(g,a)
 for(let d of sides)blob(vehicle,x,.018,d*1.09,1.23,.75,.91)
 for(let f of g.children.filter(o=>o.isGroup&&o.children[0]?.userData.spin=='wheel')){let w=f.children[0];batch(w);f.userData.dynamic=true;spins.push([w,'wheel',f.position.z>0?1:-1])}
 for(let d of sides)box(g,steel,0,(base+y<.7?.12:.13),d*.7,.29,.35,.15,.04)
 }
 batch(g)
 if(s=='side'&&y>.4){for(let d of sides){
 box(g,iron,0,-.394,d*.833,.177,.784,.121,.018)
 for(let i of [-1,1])rod(g,steel,[0,-.654,d*.835],[i*.392,-.104,d*.866],.034)
 }}
 if(s=='prop'){
 let mount=group(vehicle,2.96,base,0)
 box(mount,iron,0,.29,0,.19,.68,.24,.029)
 cyl(mount,steel,.046,.61,0,.149,.34,'x')
 for(let d of sides)rod(mount,brass,[0,.03,d*.57],[0,.631,0],.038)
 batch(mount)
 }
 if(s=='prop'||s=='fly')spins.push([g,s,1])
 if(a.id=='stack')vents.push(V(x,base+y+1.15,0))
 models.push(g)
 }
 if(at('axle').length<2){
 for(let d of sides)for(let s of sides){
 let q=group(vehicle,d*2.36,0,.63*s)
 cyl(q,iron,0,.31,0,.229,.62,'y',5,.089);cyl(q,steel,0,.685,0,.063,.26)
 box(q,brass,0,.784,0,.21,.049,.21)
 }
 }
 mechanicalDetails();connectLines();sectionModel();updateMotion(0)
 if(!vents.length&&boilers().length)vents.push(V(boilers()[0].i*.84,base+1.57,0))
}
function surface(type){
 return tex(1024,1024,(c,w,h)=>{
 c.fillStyle=type==0?'#746c5e':type==1?'#434446':'#824a33';c.fillRect(0,0,w,h)
 if(type==2)for(let j=0;j<24;j++)for(let i=-1;i<9;i++){c.fillStyle=['#975636','#87432f','#71372a','#a95636'][Math.floor(rnd()*4)];c.fillRect(i*128+j%2*64,j*h/24,125,h/24-3)}
 let b=c.getImageData(0,0,w,h);for(let i=0;i<b.data.length;i+=4){let a=rnd()*21-11;for(let j=0;j<3;j++)b.data[i+j]+=a}c.putImageData(b,0,0)
 for(let i=0;i<2000;i++){c.fillStyle=i%2?'#100d0b06':'#fffbe608';c.beginPath();c.ellipse(rnd()*w,rnd()*h,rnd()*26,rnd()*11,rnd()*6,0,tau);c.fill()}
 if(type==0)for(let i=0;i<4;i++){c.strokeStyle='#2b221ca1';c.lineWidth=2;c.beginPath();c.moveTo(256*i,0);c.lineTo(256*i,h);c.moveTo(0,256*i);c.lineTo(w,256*i);c.stroke()}
 if(type==1){c.translate(512,512)
 function circle(r,col,l){c.lineWidth=l;c.strokeStyle=col;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
 circle(470,'#22232b',60);circle(474,'#87673e',4);circle(422,'#231e1c',4);circle(300,'#332e2c',3);circle(277,'#1e1a1677',2)
 for(let i=0;i<120;i++){c.rotate(tau/120);c.fillStyle='#b8a587';c.fillRect(-1.8,446,3.6,i%5?9:19);if(i%10==0){c.fillStyle='#201e21';c.fillRect(0,300,2,140);c.fillStyle='#544638';for(let j=0;j<5;j++){c.save();c.rotate(j*.042);c.transform(1,0,-.55,1,0,0);c.fillRect(272,484,11,16);c.restore()}}}
 }
 })
}
// Keep the distant shop separate so the focus stays on the working assembly.
let warehouseKey=''
const rear=new T.Scene(),backdrop=new T.WebGLRenderTarget(1,1,{depthBuffer:true,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
backdrop.texture.colorSpace=T.SRGBColorSpace
rear.background=new T.Color(0x877a66);rear.fog=new T.FogExp2(0x726758,.014)
let rearSun=sun.clone();rearSun.castShadow=false
let rearSky=sky.clone();rearSky.intensity=.8
rear.add(rearSun,rearSky,rim.clone())
const soft=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
soft.texture.colorSpace=T.SRGBColorSpace
const filterScene=new T.Scene(),filterCam=new T.OrthographicCamera(-1,1,1,-1,0,2),soften=new T.ShaderMaterial({
 uniforms:{image:{value:backdrop.texture},pitch:{value:new T.Vector2()}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v; uniform sampler2D image;uniform vec2 pitch;
 void main(){
 vec3 sum=vec3(0.);
 for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){
 vec2 o=vec2(float(i),float(j));
 sum+=texture2D(image,v+o*pitch*.51).rgb*float((2-abs(i))*(2-abs(j)));
 }
 gl_FragColor=vec4(sum/16.*vec3(.82,.85,.88),1.);
 #include <colorspace_fragment>
 }`
})
filterScene.add(new T.Mesh(new T.PlaneGeometry(2,2),soften))
function shopFocus(){
 let sig=[...cam.position.toArray(),cam.near,W,H,dh].join('|')
 scene.background=soft.texture
 if(warehouseKey==sig)return
 warehouseKey=sig
 let factor=software?.83:1.1
 backdrop.setSize(Math.ceil(W*factor),Math.ceil(H*factor))
 soft.setSize(backdrop.width,backdrop.height);soften.uniforms.pitch.value.set(1/backdrop.width,1/backdrop.height)
 let near=cam.near
 cam.near=max(.1,cam.position.distanceTo(V(focus10<0?-wagons.children.length*3.07:-6.14*focus10,1.62,0))-3.54)
 cam.updateProjectionMatrix()
 renderer.setRenderTarget(backdrop);renderer.render(rear,cam)
 cam.near=near;cam.updateProjectionMatrix()
 renderer.setRenderTarget(soft);renderer.render(filterScene,filterCam);renderer.setRenderTarget(null)
}

function depotFloor(){
 let floorMap=surface(0);floorMap.wrapS=floorMap.wrapT=T.RepeatWrapping;floorMap.repeat.set(13,4)
 let slab=new T.MeshPhongMaterial({map:floorMap,bumpMap:floorMap,bumpScale:.068,shininess:19,specular:0x383532})
 plane(rear,slab,-24,-.08,0,122,39,true)
 let tiles=floorMap.clone();tiles.repeat.set(13,1);tiles.offset.y=.5
 let floor=plane(shop,new T.MeshPhongMaterial({map:tiles,bumpMap:tiles,bumpScale:.06,shininess:16,specular:0x4d4339}),-24,-.075,0,122,9.75,true);floor.receiveShadow=true
 let apron=plane(shop,slab,-24,-.078,24.368,122,39,true)
 let bed=group(shop)
 box(bed,0x242421,-24,-.055,0,115,.064,3.38)
 for(let d of sides){
 for(let [h,w,y,c] of [[.02,.23,-.049,iron],[.069,.062,-.038,steel],[.03,.105,-.015,steel]])box(bed,c,-24,y,d*1.09,115,h,w)
 box(bed,0xc59c53,-24,-.071,d*2.11,115,.004,.064)
 for(let i=-73;i<24;i+=2){
 box(bed,iron,i,-.064,d*1.09,.23,.014,.55)
 for(let j of sides)cyl(bed,steel,i,-.044,d*1.09+j*.183,.041,.04,'y',6)
 }
 }
 for(let i=-74;i<26;i++){box(bed,i%2?0x533b2a:0x412f24,i,-.054,0,.295,.062,3.08)
 for(let d of sides)box(bed,0x665c50,i,-.071,d*3.48,.016,.006,2.68)}
 batch(bed,false)
 let roof=group(rear)
 for(let x=-72;x<=24;x+=6){
 for(let d of sides){
 rod(roof,iron,[x,9.86,13*d],[x,13.3,0],.142)
 for(let j=0;j<6;j++)rod(roof,steel,[x,9.62,2*d*j],[x,12.93-j*.53,d*(2*j+1)],.07)
 box(roof,iron,x,10.06,d*7.2,.24,.31,14.4)
 box(roof,0x40362c,x,11.7,d*7.6,6.01,.13,15.7).rotation.x=d*.26
 box(roof,iron,x,4.87,d*8.42,.28,9.84,.33)
 box(roof,0x494642,x,.73,d*8.42,.54,1.55,.51)
 cyl(roof,iron,x,7.41,d*5,.019,4.38)
 cyl(roof,paint,x,5.31,d*5,.48,.25,'y',24,.13)
 cyl(roof,lit,x,5.17,d*5,.35,.046)
 glow(roof,x,5.16,d*5,1.6,0xffbe6a,.52)
 }
 }
 for(let d of sides){
 box(roof,0x865025,-24,6.67,d*8.16,105,.54,.27)
 for(let j of [-1,1])box(roof,iron,-24,6.67+.266*j,d*8.16,105,.08,.48)
 }
 box(roof,0xa87236,3.65,6.26,0,.51,.69,16.4)
 sign(roof,'WORKS   •   No. 4',3.92,6.25,0,3,.53,'#242827','#f0d19a',pi/2)
 batch(roof,false)
 for(let i=-10;i<=3;i++){
 let spot=plane(shop,new T.MeshBasicMaterial({map:lightPrint,transparent:true,opacity:.26,depthWrite:false,blending:T.AdditiveBlending}),i*6,-.066,-2.14,5.56,4.44,true)
 spot.rotation.z=-.42
 }
}
const lightPrint=tex(512,512,c=>{c.filter='blur(5px)';c.fillStyle='#ffdda4';for(let x=0;x<6;x++)for(let y=0;y<7;y++)c.fillRect(9+x*84,7+y*72,75,65)})
function rollingDetail(g,k,n){
 for(let d of sides){
 let z=1.19*d
 box(g,iron,0,.863,z,5.47,.17,.091)
 for(let side of sides){
 let x=side*1.78
 for(let j=0;j<4;j++)box(g,steel,x,.798-.041*j,z,1.18-j*.15,.028,.081)
 for(let i of sides){
 box(g,iron,x+i*.23,.652,z,.088,.43,.078)
 cyl(g,brass,x+i*.23,.726,z+.063*d,.039,.033,'z',6)
 }
 box(g,black,x,.498,z,.372,.25,.097,.025)
 cyl(g,steel,x,.5,z+.067*d,.105,.074,'z',12)
 cyl(g,brass,x,.5,z+.122*d,.071,.052,'z',6)
 for(let j=0;j<3;j++)box(g,steel,2.56*side,.59+j*.155,z,.314,.036,.215)
 }
 rod(g,iron,[-2.39,.91,z],[-.69,.47,z],.031)
 rod(g,iron,[2.39,.91,z],[.69,.47,z],.031)
 rod(g,iron,[-.7,.47,z],[.7,.47,z],.033)
 sign(g,'SW    '+(3175+Object.keys(stock).indexOf(k)*17),0,.941,1.247*d,.96,.18,'#181e1d','#efdcb6',d<0?pi:0)
 }
 if(k=='tankcar'){
 cyl(g,0x39423e,0,2.273,0,.955,4.49,'x',48)
 for(let d of sides){ball(g,iron,d*2.24,2.273,0,.318,.955,.955)
 sign(g,'MOLASSES',0,2.28,d*.962,1.59,.336,'#2b332d','#ebdebc',d<0?pi:0)
 for(let x of [1.94,2.33])cyl(g,steel,x,2.34,d*1.018,.031,2.12)
 for(let j=0;j<8;j++)cyl(g,steel,2.138,1.45+j*.249,d*1.018,.023,.416,'x')
 }
 for(let x of [-2.18,-1.48,-.99,.99,1.48,2.18])ring(g,x==.99||x==-.99?brass:black,x,2.273,0,.954,.049,'x')
 cyl(g,iron,0,3.29,0,.387,.45);cyl(g,brass,0,3.53,0,.44,.064)
 }else if(k=='van'){
 for(let d of sides){
 for(let j=0;j<15;j++)box(g,j%2?0x713324:0x813f2d,0,1.396+j*.14,d*1.041,5.27,.132,.095)
 for(let x of [-2.59,-.94,.94,2.59]){
 box(g,iron,x,2.34,d*1.112,.105,2.18,.084)
 for(let y=0;y<8;y++)cyl(g,steel,x,1.46+y*.26,d*1.166,.03,.04,'z',6)
 }
 for(let m of sides)rod(g,iron,[m*.987,1.357,d*1.11],[m*2.54,3.33,d*1.11],.059)
 box(g,wood,0,2.32,d*1.139,1.73,1.99,.075)
 for(let i=-4;i<=4;i++)box(g,0x503521,i*.186,2.32,d*1.18,.013,1.98,.02)
 sign(g,'EXPRESS',0,2.63,d*1.201,1.39,.312,'#432c21','#ffe0a5',d<0?pi:0)
 box(g,red,2.61*d,2.354,0,.14,2.09,2.152)
 }
 box(g,iron,0,3.51,0,5.72,.242,2.49,.119)
 }else if(k=='steelcoil'){
 for(let i=0;i<n;i++){
 let x=-1.84+i*1.23
 for(let j=0;j<6;j++)ring(g,j%2?iron:steel,x,1.91,-.73+j*.286,.43,.145)
 for(let d of sides)box(g,wood,x+d*.45,1.395,0,.19,.193,1.93)
 }
 }
}
function realCab(p){
 for(let d of sides){
 for(let i=0;i<11;i++){
 let x=i*.14-.70
 cyl(p,brass,x,.804,d*.786,.022,.026,'z',6)
 cyl(p,iron,x,.121,d*.786,.022,.026,'z',6)
 }
 for(let j=0;j<5;j++)box(p,j%2?0x673f2b:0x563823,0,.15+.148*j,.668*d,1.469,.144,.044)
 for(let x of [-.73,.73])for(let y of [1.02,1.75])cyl(p,gold,x,y,d*.72,.068,.06)
 for(let j=0;j<3;j++)box(p,steel,-.36,-.019-j*.172,d*(.879+j*.058),.64,.054,.16)
 for(let x of [-.69,-.05])rod(p,iron,[x,.07,d*.79],[x,-.37,d*1.01],.033)
 cyl(p,copper,-.52,1.38,d*.774,.028,.802)
 for(let y of [1.009,1.75])cyl(p,brass,-.52,y,d*.734,.039,.14,'z')
 }
 for(let j=-7;j<=7;j++){
 let z=j*.129
 box(p,0x472e21,0,1.838,z,1.87,.038,.12)
 box(p,iron,0,2.038+.092*cos(z*1.7),z,2.051,.086,.134).rotation.x=.147*sin(z*1.7)
 }
 for(let z of [-.58,-.416,-.25,-.1,.071,.205]){
 cyl(p,copper,.555,.508,z,.023,.898)
 for(let y of [.264,.734])cyl(p,brass,.555,y,z,.042,.058,'y',6)
 }
 for(let z of [-.45,-.163]){
 ring(p,red,.491,.765,z,.093,.013,'x')
 for(let i=0;i<3;i++)box(p,brass,.49,.765,z,.02,.016,.185).rotation.x=i*pi/3
 }
 box(p,iron,.649,1.042,-.282,.043,.321,.766,.02)
 for(let z of [-.596,.042])for(let y of [.943,1.14])cyl(p,brass,.503,y,z,.017,.033,'x',6)
 box(p,wood,.39,.813,-.323,.237,.063,.663)
 for(let i=0;i<3;i++){
 rod(p,brass,[.37,.853,-.5+i*.164],[.25,.989,-.5+i*.164],.017)
 ball(p,[red,black,brass][i],.25,1,-.5+i*.164,.038)
 }
}

function workshopBenches(){
 let racks=group(shop)
 for(let i=-3;i<=1;i++){
 let q=group(racks,i*6-2,-.07,-6.12)
 for(let d of sides){
 for(let z of [-.39,.39])box(q,iron,d*1.64,.52,z,.094,1.04,.09)
 box(q,iron,d*1.64,1.34,-.39,.084,2.68,.085)
 }
 for(let y of [.21,1.01])box(q,wood,0,y,0,3.59,.103,.97,.022)
 box(q,0x293333,0,1.8,-.409,3.34,1.44,.063)
 for(let j=0;j<9;j++){
 let x=j*.193-1.43,l=.27+j*.047
 cyl(q,brass,x,2.22,-.34,.021,.14,'z')
 rod(q,steel,[x,2.18,-.29],[x,2.22-l,-.29],.027)
 for(let y of [2.21,2.22-l])ring(q,steel,x,y,-.29,.062,.016)
 }
 sign(q,'FITTING   /   0'+(i+4),.895,2.12,-.366,1.14,.32,'#212624','#ffdb94')
 for(let j=0;j<5;j++){
 box(q,0x3a504d,.89,1.13+j*.14,.05,1.29,.129,.71)
 box(q,brass,.89,1.13+j*.14,.422,.28,.042,.05)
 }
 for(let j=0;j<10;j++){
 let x=-1.38+j*.29
 cyl(q,j%2?steel:copper,x,.395,0,.127,.84,'z')
 cyl(q,black,x,.395,.424,.099,.016,'z')
 }
 let vise=group(q,-1,1.09,.32)
 cyl(vise,iron,0,.044,0,.175,.08)
 for(let d of sides){box(vise,0x384e53,d*.108,.165,0,.143,.23,.219);box(vise,steel,d*.093,.285,0,.124,.044,.226)}
 cyl(vise,brass,0,.169,0,.036,.56,'x');cyl(vise,steel,.281,.168,0,.018,.276)
 }
 batch(racks)
}
function warehouse(){
 workshopBenches()
 depotFloor()
 let brick=surface(2);brick.wrapS=brick.wrapT=T.RepeatWrapping;brick.repeat.set(6,1.4)
 let wallMat=new T.MeshLambertMaterial({map:brick,color:0x8b7a70})
 let windowTex=tex(512,512,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fffbde');g.addColorStop(.62,'#ffd890');g.addColorStop(1,'#b5885f');c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let j=0;j<5;j++)for(let i=0;i<5;i++){c.fillStyle='rgba(255,249,216,'+rnd()*.39+')';c.fillRect(i*102,j*102,99,99)}
 })
 let pane=new T.MeshBasicMaterial({map:windowTex})
 const beam=0x29343a,post=0x394348,trim=0x141f27,ochre=0x92652c
 for(let k=0;k<4;k++){
 let wall=group(rear);wall.rotation.y=k*pi/2;if(k==1)wall.position.x=-60
 let g=group(wall,0,-.16,-14.9);g.scale.set(1.43,1.33,1.43)
 box(g,wallMat,0,4,0,22,8,.2);box(g,0x353d41,0,.72,.114,22,1.44,.18)
 for(let i=-2;i<3;i++){
 let x=i*4.2
 if((k+i*3)%5!=0){
 box(g,trim,x,4.47,.15,3.56,4.84,.17)
 plane(g,pane,x,4.47,.242,3.31,4.56)
 for(let j=-2;j<=2;j++){box(g,beam,x+j*.548,4.47,.258,j==0?.085:.038,4.62,.073);box(g,beam,x,4.47+j*.76,.26,3.4,.056,.072)}
 box(g,beam,x,2.11,.33,3.75,.16,.48);glow(g,x,4.36,1.47,6.6,0xffe2ad,.42)
 }else{
 for(let j=-6;j<=6;j++)box(g,j%2?0x495353:0x41494a,x+j*.27,2.49,.25,.263,4.98,.14)
 for(let j of sides){rod(g,beam,[x+1.72*j,.08,.35],[x,3.36,.35],.096);box(g,trim,x+j*1.81,2.5,.32,.15,5,.21)}
 sign(g,'BAY   0'+(k+1),x,4.18,.34,2.57,.92,'#273538','#ffd98e')
 }
 let a=x-2.1
 box(g,beam,a,4.2,.46,.27,8.4,.39)
 for(let j of [-1,1])box(g,post,a,4.2,.46+j*.21,.46,8.4,.09)
 box(g,ochre,a,1,.691,.45,2,.04)
 for(let j=0;j<5;j++)box(g,trim,a,.34+j*.37,.724,.494,.151,.041).rotation.z=-.5
 box(g,trim,a,.23,.46,.68,.46,.71)
 }
 for(let y of [1.4,1.7,6.46,7.21])cyl(g,y>6?beam:0x915331,0,y,.83,.093,21,'x')
 for(let j=-1;j<=1;j++){let x=j*6.3
 box(g,beam,x,7.62,4.82,.18,.42,12)
 cyl(g,black,x,7.48,1.82,.025,2.36);cyl(g,beam,x,6.21,1.82,.59,.36,'y',24,.195);cyl(g,lit,x,6.015,1.82,.524,.048)
 glow(g,x,5.98,1.82,2.35,0xffb148,.55)
 }
 for(let [x,z] of [[-8.32,2.12],[6.43,1.86]]){
 let q=group(g,x,0,z);blob(q,0,.022,0,5.6,2.81,.91)
 box(q,0x633721,0,1.04,0,3.34,.176,1.13);box(q,0x343c40,0,.53,0,3.11,.96,.88)
 for(let j=-1;j<=1;j++)for(let i=0;i<3;i++){box(q,0x465358,j,.31+i*.25,.464,.95,.226,.071);box(q,steel,j,.32+i*.25,.524,.31,.044,.09)}
 for(let i=0;i<10;i++){let a=rnd()*3-1.5;let h=.14+rnd()*.4;cyl(q,[0x7d4d2c,0x723627,0x38424a,0x785623][i%4],a,1.13+h/2,rnd()*.66-.33,.127,h,'y',10)}
 box(q,trim,.72,1.38,0,.78,.465,.49);box(q,0x943b24,.72,1.6,0,.82,.127,.52)
 cyl(q,iron,-1.25,1.56,0,.035,.85);cyl(q,0x386257,-1.25,2,0,.302,.22,'y',18,.11);glow(q,-1.25,1.83,.08,.99)
 }
 for(let j=0;j<2;j++){let x=[-8.88,-7.93][j],z=3+rnd()*1.45
 let q=group(g,x,0,z);q.rotation.y=rnd()*.78
 if(j%3){crate(q,1.13);if(j==4)crate(group(q,0,1.13,0),.87)}else{cyl(q,0x824932,0,.66,0,.482,1.32);for(let y of [.09,.35,.95,1.27])cyl(q,trim,0,y,0,.5,.081)}
 blob(q,0,.018,0,2.45,2,.83)
 }
  // Factory line shafts and stored spur gears against the brickwork
 for(let j=0;j<3;j++){
 let y=2.37+j*.327
 cyl(g,j%2?steel:0x67452e,0,y,1.1,j==1?.156:.103,21,'x')
 for(let x of [-8,-4,-1.7,1.9,5.5,8.3]){cyl(g,iron,x,y,1.1,j==1?.197:.14,.142,'x');cyl(g,brass,x-.062,y,1.1,j==1?.218:.16,.038,'x')}
 }
 for(let x of [-7.2,2.87,8.45]){
 pipe(g,0x71503b,.153,[x,.12,1.37],[x,2.33,1.37],[x-.03,3.56,1.37],[x-.44,3.94,1.38],[x-1.02,4,1.38],[x-1.49,4.18,1.38],[x-1.57,6.97,1.38])
 for(let y of [.52,1.68,3.37])cyl(g,iron,x,y,1.37,.195,.143)
 cyl(g,steel,x,1.7,1.54,.094,.37,'z');ring(g,red,x,1.7,1.76,.266,.032)
 for(let j=0;j<3;j++)box(g,red,x,1.7,1.76,.044,.514,.032).rotation.z=j*pi/3
 }
 for(let [x,y,z,r] of [[-5.9,1.37,1.75,1.28],[-4.25,.712,2.05,.679],[1.52,1.07,1.74,.98]]){
 box(g,wood,x,.119,z,r*1.41,.17,.65)
 for(let d of sides)box(g,iron,x+d*r*.32,.202,z,.16,.24,.47)
 let q=group(g,x,y,z)
 q.rotation.x=-.125;q.rotation.y=(rnd()-.5)*.32
 q.scale.setScalar(r)
 ring(q,iron,0,0,0,.866,.079);ring(q,steel,0,0,.062,.91,.026)
 for(let l=0;l<38;l++){let a=l*tau/38;box(q,0x454039,.953*cos(a),.953*sin(a),0,.125,.078,.151).rotation.z=a}
 for(let l=0;l<4;l++)box(q,0x423930,0,0,0,.137,1.79,.118).rotation.z=l*pi/4
 cyl(q,iron,0,0,0,.297,.236,'z');ring(q,brass,0,0,.124,.188,.025);cyl(q,black,0,0,.123,.14,.018,'z')
 blob(g,x,.034,z,2*r,1,.9)
 }

 batch(g,false)
 if(k==0||k==2)for(let j=1;j<3;j++){let ext=wall.clone();ext.position.x=-30*j;rear.add(ext)}
 }
 // Soft-edged sunlight filtered through the high windows.
 let streak=new T.MeshBasicMaterial({map:tex(512,512,(c,w,h)=>{
 c.filter='blur(9px)';c.fillStyle='#fff1bd';for(let i=0;i<6;i++)for(let j=0;j<6;j++)c.fillRect(20+i*79,20+j*79,68,68)
 }),transparent:true,opacity:.38,depthWrite:false,blending:T.AdditiveBlending})
 for(let j=-1;j<=1;j++){let w=plane(rear,streak,j*6.68,-.141,-4.2,6.84,7.5,true);w.rotation.z=-.36}
 let dust=new T.BufferGeometry(),pts=[];for(let i=0;i<550;i++)pts.push(rnd()*17-8.5,rnd()*7,rnd()*13-9)
 dust.setAttribute('position',new T.Float32BufferAttribute(pts,3));node(shop,new T.Points(dust,new T.PointsMaterial({color:0xffe69a,size:.029,map:shadeTex,depthWrite:false,transparent:true,opacity:.86}))).name='dust'
}
let crew=[],jobs=[],sparks=[]
function worker(x,z,color){
 let root=group(shop,x,0,z),g=group(root),body=group(g,0,.46,0),legs=[],arms=[],skin=0xaa7052,denim=color==0xffb41f?0x313b40:0x46443b,shirt=color==0xffb41f?0xa39779:0x746551,boot=0x35271e,glove=0x694428
 blob(root,0,.019,0,.98,.72,.84)
 // Heavy work shirt, bib apron, suspenders and a leather tool belt
 ball(body,denim,0,.066,0,.169,.14,.124)
 cyl(body,shirt,0,.264,0,.149,.324,'y',12,.179).scale.z=.124
 ball(body,shirt,0,.406,0,.21,.086,.125)
 cyl(body,skin,0,.481,.016,.069,.139);cyl(body,shirt,0,.458,.01,.099,.065,'y',14,.093)
 box(body,denim,0,.235,.093,.239,.294,.085,.031)
 box(body,denim,0,.307,.142,.151,.098,.013,.005)
 for(let j of sides){
 pipe(body,denim,.021,[j*.09,.291,.14],[j*.131,.422,.098],[j*.13,.469,0],[j*.106,.411,-.104],[j*.043,.115,-.125])
 box(body,brass,j*.104,.35,.137,.042,.04,.016)
 }
 box(body,leather,0,.116,0,.331,.059,.288,.028);box(body,brass,0,.115,.148,.07,.052,.013)
 for(let j=0;j<3;j++)box(body,boot,-.156,.068+j*.001,-.097+j*.073,.077,.134,.069,.013)
 cyl(body,wood,-.202,.147,.012,.019,.232)
 cyl(body,steel,-.202,.256,.012,.032,.121,'z',8)
 // Face, ears, hair, brim and six-panel work cap
 ball(body,skin,0,.599,.041,.102,.126,.107);ball(body,skin,0,.547,.075,.078,.069,.068)
 ball(body,skin,0,.589,.141,.019,.029,.025);ball(body,0x3d2b1e,0,.624,-.001,.108,.105,.096)
 ball(body,0x493022,0,.555,.139,.045,.012,.013)
 for(let d of sides){
 ball(body,skin,d*.101,.592,.03,.019,.035,.021);ball(body,0x251b15,d*.041,.61,.14,.013,.005,.005)
 box(body,0x33241c,d*.042,.624,.139,.049,.009,.009).rotation.z=d*.15
 }
 let hat=color==0xffb41f?0x755538:0x373737
 cyl(body,hat,0,.664,.033,.117,.041);ball(body,hat,0,.689,.049,.128,.059,.143)
 ball(body,0x463124,0,.655,.139,.102,.009,.067).rotation.x=.11
 ball(body,hat,0,.749,.036,.014)
 for(let d of sides){
 let leg=group(g,d*.084,.491,0)
 cyl(leg,denim,0,-.124,0,.069,.255,'y',12,.089);ball(leg,denim,0,-.236,0,.074,.078,.076)
 cyl(leg,denim,0,-.329,0,.066,.19,'y',12,.075)
 cyl(leg,boot,0,-.411,0,.064,.128);box(leg,boot,0,-.431,.035,.137,.086,.231,.036);box(leg,black,0,-.471,.039,.139,.029,.24,.011)
 legs.push(leg)
 let arm=group(g,d*.196,.863,0)
 ball(arm,shirt,0,-.019,0,.076,.086,.078)
 cyl(arm,shirt,0,-.108,0,.058,.198,'y',12,.075)
 cyl(arm,shirt,0,-.199,0,.069,.047)
 rod(arm,skin,[0,-.203,0],[0,-.369,.067],.046)
 cyl(arm,glove,0,-.349,.065,.048,.076,'y',10,.058)
 ball(arm,glove,0,-.407,.077,.049,.077,.052);arms.push(arm)
 }
 let hammer=group(arms[1],0,-.405,.072);cyl(hammer,wood,0,0,.059,.014,.283,'z');cyl(hammer,steel,0,0,.197,.03,.133,'x',8)
 let cargo=group(g,0,.628,.342);crate(cargo,.361);cargo.visible=false
 root.scale.setScalar(1.59)
 crew.push({root,g,legs,arms,body,hammer,cargo,x,z,phase:rnd()*6})
}
const tackle=group(shop)
function liftHeavy(job,obj){
 let b=new T.Box3().setFromObject(obj,true),sz=b.getSize(V()),c=b.getCenter(V())
 let pulley=group(tackle,c.x,b.max.y+.78,c.z)
 for(let d of sides){
 cyl(pulley,iron,d*.13,3.81,0,.016,7.6,'y',8)
 cyl(pulley,brass,0,0,d*.088,.177,.044,'z')
 cyl(pulley,steel,0,0,d*.122,.045,.051,'z',8)
 }
 cyl(pulley,iron,0,0,0,.168,.148,'z')
 box(pulley,iron,0,-.148,0,.175,.192,.128,.029)
 ring(pulley,steel,0,-.285,0,.095,.023)
 for(let d of sides)for(let k of sides){
 let end=[d*min(.884,.37*sz.x),-.86,k*min(.597,.325*sz.z)]
 rod(pulley,steel,[0,-.356,0],end,.013,8)
 cyl(pulley,brass,...end,.031,.116)
 }
 job.hoist=slingPosition(pulley,obj)
 sound(137,.97,.026,'triangle',65)
}
function slingPosition(pulley,obj){
 let p=pulley.position.clone(),m=obj.position.clone()
 return t=>{
 let u=clamp(t/1.26,0,1),ease=u*u*(3-2*u),drop=(1-ease)*3.48
 let offset=sin(u*pi*2)*.074*(1-u)
 obj.position.set(m.x+offset,m.y+drop,m.z)
 pulley.position.set(p.x+offset,p.y+drop+max(0,t-1.36)**2*8,p.z)
 pulley.visible=t<2.23
 }
}


function deliver(a,index){
 let [x,y]=loc(a),d=crew.slice(0,2).filter(o=>!o.job).sort((a,b)=>abs(a.x-x)-abs(b.x-x))[0]||crew[0],side=d.x>0?1:-1
 if(d.job){let obj=models[d.job.idx];if(obj)obj.visible=true}
 d.job={idx:index,x:clamp(x,-2.9,2.9),z:1.82,fromX:d.x,fromZ:d.z,t:0,y:base+y}
 if(models[index]){
 let m=models[index]
 if(parts[a.id].mass>=50&&['deck','wing'].includes(slot(a))){liftHeavy(d.job,m);d.job.hoist(0)}
 fasten(d.job,m,a)
 }
}
function animateCrew(dt){
 for(let d of crew){
 let j=d.job,t=now+d.phase,action=false,walking=false,carrying=false
 let {root,arms,legs,body,hammer,cargo}=d
 if(j){j.t+=dt
 let s=j.t;if(j.hoist)j.hoist(s);j.fit?.(s);carrying=s<1.03;action=s>=1.03&&s<1.84;walking=!action
 let progress=carrying?s/1.03:clamp((s-1.84)/1.16,0,1)
 progress=progress*progress*(3-2*progress)
 let ax=carrying?j.fromX:j.x,az=carrying?j.fromZ:j.z,bx=carrying?j.x:d.x,bz=carrying?j.z:d.z
 let fx=mix(ax,bx,progress),fz=mix(az,bz,progress)
 if(d.x>0){let step=carrying?progress:1-progress
 fx=mix(d.x,j.x,clamp((step-.43)/.57,0,1));fz=mix(d.z,j.z,clamp(step/.43,0,1))}
 root.position.set(fx,0,fz);root.rotation.y=action?pi:d.x>0?(fz<j.z?(carrying?0:pi):(carrying?-pi/2:pi/2)):Math.atan2(bx-ax,bz-az)
 if(action){
 if(s>1.25&&models[j.idx])models[j.idx].visible=true
 if(Math.floor((s-1.04)*4)>(j.beat??-1)){j.beat=Math.floor((s-1.04)*4);clang()
 for(let i=0;i<11;i++){let v=mesh(shop,geo('spark',()=>new T.BoxGeometry(.022,.099,.022)),lit,j.x,j.hit?.y??1.04,j.hit?.z??1.39);v.rotation.z=rnd()*6;sparks.push({v,vel:V(rnd()*4-2,rnd()*2.8,rnd()*1.5),t:.36})}}
 }
 if(s>1.84&&models[j.idx]){models[j.idx].visible=true;models[j.idx].scale.setScalar(1)}
 if(s>3){d.job=null;clear(tackle)}
 }else{root.rotation.y=Math.atan2(-d.x,-d.z)+sin(t*.92)*.24;root.position.set(d.x,0,d.z)}
 cargo.visible=carrying;hammer.visible=!carrying
 body.rotation.y=action?0:.22*sin(t*.97);body.position.y=.46+.015*sin(t*3);body.rotation.x=action?.21+.11*sin(t*24):.033
 for(let i=0;i<2;i++){let k=sin(now*14+i*pi);legs[i].rotation.x=walking?k*.61:0;arms[i].rotation.x=carrying?-1.09:action&&i?-1.65+sin(j.t*25)*.83:walking?-k*.61:-.29+.17*sin(t*2+i)}
 }
 sparks=sparks.filter(o=>{o.vel.y-=dt*6;o.v.position.addScaledVector(o.vel,dt);if((o.t-=dt)<0){shop.remove(o.v);return false}return true})
}
const clouds=[]
function vapor(dt){
 for(let p of clouds){p.age+=dt;p.obj.position.addScaledVector(p.v,dt);p.obj.scale.setScalar((.19+p.age*.84)*(run?1.4:1));p.obj.material.opacity=.56*max(0,1-p.age/1.58)}
 while(clouds.length&&clouds[0].age>1.58){let o=clouds.shift().obj;scene.remove(o);o.material.dispose()}
 let freq=run?min(28,(metrics.rail&&!run.bed&&run.plant.coal?0:5)+run.flow*55):10
 if(run?.empty||!metrics.hp||Math.floor(now*freq)==Math.floor((now-dt)*freq))return
 for(let u of vents){let pos=vehicle.localToWorld(u.clone());let a=new T.Sprite(new T.SpriteMaterial({map:shadeTex,transparent:true,depthWrite:false,color:run?.plant.coal&&run.bed>0&&rnd()<.52?0x4d4640:0xfff6e7,rotation:rnd()*6}));scene.add(a);a.position.copy(pos);a.scale.setScalar(.18);clouds.push({obj:a,v:V(-.41+rnd()*.28+(run?.speed||0)*.25,1.57+rnd()*.86,rnd()*.39),age:0})}
}
let audio,muted=read('mute',false)
function sound(f=400,t=.07,vol=.05,type='sine',end=f,delay=0){
 if(!audio||muted)return
 let o=audio.createOscillator(),g=audio.createGain(),s=audio.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(end,s+t);g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(vol,s+.007);g.gain.exponentialRampToValueAtTime(.0001,s+t);o.connect(g);g.connect(audio.destination);o.start(s);o.stop(s+t+.01)
}
let noiseBuffer
function hiss(seconds,frequency,vol){
 if(!audio||muted)return
 if(!noiseBuffer){
 noiseBuffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
 let data=noiseBuffer.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 let src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain(),t=audio.currentTime
 src.buffer=noiseBuffer;filter.type='bandpass';filter.frequency.setValueAtTime(frequency,t);filter.frequency.exponentialRampToValueAtTime(frequency*.44,t+seconds)
 filter.Q.value=.61;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.006);gain.gain.exponentialRampToValueAtTime(.0001,t+seconds)
 src.connect(filter);filter.connect(gain);gain.connect(audio.destination);src.start(t,Math.random()*.16,seconds)
}
function clang(){hiss(.13,3500,.21);sound(1380,.21,.038,'sine',1292);sound(516,.203,.071,'sine',463);sound(3282,.31,.015,'sine',3280)}
function unlock(){try{audio??=new AudioContext();primeHorn();if(audio.state=='suspended')audio.resume()}catch{}}
addEventListener('pointerdown',unlock);addEventListener('keydown',unlock)
warehouse();worker(-3.34,1.67,0xffb41f);worker(3.68,-1.19,0xf89a17);rebuild()
const paths={ruler:'M2 15 15 2l7 7-13 13zM6 11l4 4m0-8 3 3m1-7 4 4',
undo:'M9 5 3 11l6 6M4 11h9q8 0 8 8',redo:'M15 5l6 6-6 6m5-6h-9q-8 0-8 8',
sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.5 2.6Q12 12 12 14m0 3v.1',
full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',book:'M12 6q-4-3-10-2v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
flag:'M5 22V3q4-2 8 0t8 0v10q-4 2-8 0t-8 0',pen:'M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4',paint:'M3 3h15v8H3zM18 7h3v7H11v3m-2 0h4v5H9z',
camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
plus:'M4 12h16M12 4v16',minus:'M4 12h16',Steam:'M3 19h18M5 16h14c1 0 3-1 3-5s-2-5-3-5H5c-4 0-4 10 0 10zm2-10v10m9-10v10M5 6V3h4v3',
Wheels:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M12 2v7m0 6v7M2 12h7m6 0h7M5 5l5 5m4 4 5 5m0-14-5 5m-4 4-5 5',
Body:'M2 17V9h12v8m0-5h5l3 4v3h-2m-4 0H8m-4 0H2v-2m6 2a2 2 0 1 1-4 0 2 2 0 1 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0M6 9V5h5v4',
Flight:'M10 8 2 13v2l8-2v5l-3 2v2l5-1 5 1v-2l-3-2v-5l8 2v-2l-8-5V4q-2-5-4 0z',
Fuel:'M4 7h12v14H4zM6 7V3h7v4m3 3h3l2 3v5q0 2-2 2t-2-2v-2M8 11l4 6m0-6-4 6',
Hardware:'M21 4l-5 5-2-1-1-2 4-4a6 6 0 0 0-8 8L2 17a3 3 0 0 0 5 5l8-8a6 6 0 0 0 6-10z',
mass:'M6 8h12l4 13H2zM15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0',power:'M3 19a10 10 0 1 1 18 0H3zm8-4 5-7m-9 3-1-1m6-3V5',
parts:'M12 2 2 7v10l10 5 10-5V7L12 2zm0 20V12l10-5m-10 5L2 7m5-3 10 5',
mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 6v4',click:'M5 3l14 9-6 1 4 6-3 2-4-7-4 4z',
close:'M5 5l14 14M5 19 19 5',back:'M10 5l-7 7 7 7m-7-7h18',trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7'}
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[n]+'"/></svg>'
$$('[data-icon]').forEach(b=>{b.innerHTML=icon(b.dataset.icon)+b.innerHTML})
$('#hint').innerHTML='<span>'+icon('mouse')+'Drag to rotate</span><i class="sep"></i><span>Scroll to zoom</span><i class="sep"></i><span>'+icon('click')+'Select a part to edit</span>'
function status(){
 $('#yard7').hidden=!design.frame||metrics.air
 $('#yard7').textContent='L  ·  '+(has('rail')?'Wagons':'Trailers')+' ('+manifest().length+')'
 $('#room7').hidden=!design.frame
 $('#name').textContent=design.name
 $('#stats').innerHTML=[['parts',(design.items.length+(design.frame?1:0))+' parts'],['mass',metrics.mass+' kg'],['power',metrics.hp+' hp']].map(([i,s])=>'<span>'+icon(i)+s+'</span>').join('<i class="sep"></i>')
 $('#ready').className=metrics.needs.length?'warn':''
 $('#ready').textContent=metrics.needs.length?metrics.needs.length+' steps left · T for checklist':metrics.air?'Ready for flight':metrics.rail?'Ready for rails':'Ready to run'
 $('#undo').disabled=!history.length;$('#redo').disabled=!future.length
 $('#sound').innerHTML=icon(muted?'mute':'sound')
}
const thumbs={},studio=new T.Scene(),lens=new T.OrthographicCamera()
studio.add(sky.clone(),sun.clone(),rim.clone())
function photo(obj,w,h,dir=V(.67,.44,1)){
 let r=renderer,dim=r.getSize(V()),ratio=r.getPixelRatio()
 r.setPixelRatio(1);r.setSize(w,h,false)
 studio.add(obj);let b=new T.Box3().setFromObject(obj),c=b.getCenter(V())
 lens.position.copy(c).addScaledVector(dir,10);lens.lookAt(c);lens.updateMatrixWorld()
 let bounds=new T.Box3();obj.traverse(o=>{if(o.isMesh){let m=lens.matrixWorldInverse.clone().multiply(o.matrixWorld);bounds.union(o.geometry.boundingBox.clone().applyMatrix4(m))}})
 let size=bounds.getSize(V()),half=max(size.x*h/w,size.y)*.537,ct=bounds.getCenter(V())
 Object.assign(lens,{near:.1,far:55,left:ct.x-half*w/h,right:ct.x+half*w/h,top:ct.y+half,bottom:ct.y-half});lens.updateProjectionMatrix()
 r.setClearColor(0,0);r.render(studio,lens);let img=r.domElement.toDataURL();studio.remove(obj);r.setPixelRatio(ratio);r.setSize(dim.x,dim.y,false)
 return img
}
function thumbnail(id){
 if(!thumbs[id]){
 let obj=new T.Group();parts[id].fn(obj)
 if(['engine','spring','brake','fly','nails','screw','brace'].includes(id)){obj.children.filter(o=>o.position.z<0).forEach(o=>obj.remove(o))}
 if(parts[id].slot=='axle')obj.children.filter(o=>o.position.z<=0).forEach(o=>obj.remove(o))
 thumbs[id]=photo(obj,242,152)
 }
 return thumbs[id]
}
const families=[
 ['All parts','Browse the whole workshop',[],[]],
 ['Rail train','Track-bound · L couples wagons after you fit rail wheels',['rail','coupling','shaft','stack','whistle','cab','bumper','brake'],['boxbeam','ironframe']],
 ['Road train','Free steering · drive on roads or across open ground',['tyre','rack','reduction','shaft','stack','cab','spring','brake'],['ironframe','oak']],
 ['Aircraft','Propeller drive · lightweight flight components',['small','wing','aerogear','shaft','prop','tail','flap','rudder'],['truss']]
]
let family=0
function fits(p){
 if(!family)return true
 if(['airpump','booster','equalizer'].includes(p.slot))return family==1
 if(p.cat==6)return families[family][3].includes(p.id)
 if([3,12].includes(p.cat)||['aerogear','small'].includes(p.id))return family==3
 if(['rail','coupling'].includes(p.id))return family==1
 if(['rack','worm','standard','reduction','overdrive','tyre','locker','spoke'].includes(p.id))return family==2
 if(['bed','cab','bumper','cargo','hood'].includes(p.id))return family!=3
 return true
}
function guide(){
 let todo=checklist()
 if(!family)return todo
 let air=has('wing')||at('prop').length||has('aerogear'),rail=has('rail'),road=has('tyre')||has('spoke')
 if((air&&family!=3)||(rail&&family!=1)||(road&&family!=2))return todo
 if(family!=2)todo=todo.filter(t=>t.label!='Steering')
 for(let t of todo){
 if(t.label=='Transmission'&&family!=2)t.ids=[family==3?'aerogear':'coupling']
 if(t.label=='Fit two compatible axles')t.ids=family==1?['rail']:family==3?['small']:['tyre','spoke']
 let candidates=t.ids.filter(id=>fits(parts[id]))
 if(candidates.length)t.ids=candidates
 if(family==3){
 let pref=['flash','flask','injector','gas','nozzle','single']
 t.ids.sort((a,b)=>Number(pref.includes(b))-Number(pref.includes(a)))
 }
 }
 return todo
}
function cards(){
 settings()
 let f=families[family]
 $('#family').innerHTML=families.map(([n,d],i)=>'<button data-family="'+i+'" aria-pressed="'+(i==family)+'" title="'+d+'">'+n+'</button>').join('')+'<small>'+f[1]+'</small>'
 $$('#family button').forEach((b,i)=>b.onclick=()=>{cancel();$('#findpart').value='';family=i;category=design.frame?(i?13:0):6;cards();sound(370)})
 
 if(!design.frame){category=6;$('#findpart').value=''}
 $('#dock').classList.toggle('start',!design.frame)
 
 let ids=design.frame?[...(family?[13]:[]),6,0,7,8,4,9,1,10,2,3,12,11,5].filter(i=>i==13||Object.values(parts).some(p=>p.cat==i&&fits(p))):[]
 if(design.frame&&!ids.includes(category))category=family?13:0
 $('#categories').innerHTML=design.frame?ids.map(i=>'<button class="'+(category==i?'on':'')+'">'+(i==13?'Essentials':cats[i])+'</button>').join(''):'<div class="eyebrow">Empty bay &nbsp; / &nbsp; Choose your first frame</div>'
 $$('#categories button').forEach((b,i)=>b.onclick=()=>{category=ids[i];$('#findpart').value='';cancel();cards();sound()})
 if($('#categories .on'))$('#categories').scrollLeft=$('#categories .on').offsetLeft-120
  let list=category==13?f[2].map(id=>parts[id]):Object.values(parts).filter(p=>p.cat==category&&fits(p))
 if(family&&category==6)list=f[3].map(id=>parts[id])
 if(design.frame&&$('#findpart').value)list=Object.values(parts).filter(p=>fits(p)&&p.title.toLowerCase().includes($('#findpart').value.toLowerCase()))
 list.sort((a,b)=>priority(b.id)-priority(a.id))
 $('#cards').innerHTML=list.map((p,i)=>'<button class="card" title="'+p.desc+'" data-id="'+p.id+'"><span class="partnum">'+['S','W','B','A','F','H','FR','WT','C','D','CT','L','AF','E'][category]+'–0'+(i+1)+'</span><img draggable="false" src="'+thumbnail(p.id)+'">'+p.title+'<small>'+p.mass+' kg</small></button>').join('')
 $$('.card').forEach(b=>b.onclick=()=>place(b.dataset.id))
 $('#cards').scrollLeft=0;resize()
 $('#cards').onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX))$('#cards').scrollLeft+=e.deltaY}
 $('#categories').onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX))$('#categories').scrollLeft+=e.deltaY}
}
let W,H,dh,zoom=1
function resize(){
 W=innerWidth;H=innerHeight;dh=document.body.classList.contains('tray')?H-$('#dock').getBoundingClientRect().top:0
 if(!run)document.documentElement.style.setProperty('--dock',(dh||18)+'px')
 cam.aspect=W/H;cam.updateProjectionMatrix();renderer.setPixelRatio(min(devicePixelRatio,1.6,(software?(run?790:1390):2100)/W));renderer.setSize(W,H,false)
}
let focus10=0,parkKey='',routeRail=false
function shedView(target){
 let n=manifest().length+engines()-1
 focus10=clamp(target,-1,n)
 angles.a=focus10<0?.19:focus10?.46:.59
 angles.e=focus10<0?.147:.24;angles.r=1
 tick.shadow=0
 $('#unit10').textContent=focus10<0?'Overview':focus10?focus10<engines()?'Engine '+(helpers[focus10-1].design.edit+1):stock[manifest()[focus10-engines()].k][0]:'Engine '+((design.edit||0)+1)
}
function park(){
 if(run)return
 let list=manifest(),k=JSON.stringify([list,roster()])
 if(k!=parkKey){
 parkKey=k;couple(list)
 for(let [i,g] of wagons.children.entries()){
 g.position.set(-6.32-i*6.14,0,0)

 }
 focus10=0
 }
 $('#line10').hidden=!wagons.children.length
 if(!wagons.children.length)return
 $('#unit10').textContent=focus10==-1?'Full length':focus10?focus10<engines()?'Engine '+(helpers[focus10-1].design.edit+1):stock[list[focus10-engines()].k][0]:'Engine '+((design.edit||0)+1)
}
function mode10(){
 if(!metrics.rail)return
 run.bed=run.plant.coal?.72:0
 run.next=0;run.dir=1;run.wear=0;run.broken='';run.service=0;run.time=0;run.calls=0;run.shovel=0;run.exhaustBeat=0
 run.grate=vehicle.getObjectByName('fireGlow')
}
function shovel(){
 let r=run
 if(!r||!metrics.rail||!r.plant.coal||r.shovel>0)return
 let charge=min(.95,2.8-r.bed,r.plant.fuel-r.fuelUsed-r.bed)
 if(charge<.03){toast(r.bed>2.7?'Firebed full':'Bunker empty');return}
 r.door=true;r.bed+=charge;r.shovel=1.04
 clang();hiss(.53,730,.52);sound(94,.46,.14,'triangle',41,.18)
 for(let i=0;i<9;i++)sound(127+rnd()*274,.114,.062,'triangle',57,.19+rnd()*.34)
}
function next10(){return stops9[run.next]}
function brakeBase(){return 1.11+.65*has('airbrake')+1.05*has('tandem')}
function railDuty(dt,r,total,braked,slope){
 r.time+=dt;r.shovel=max(0,r.shovel-dt)
 let speed=abs(r.speed),gap=(next10()[0]-r.x)*r.dir
 let a=((brakeBase()+1.17*phys.conf.brakes/at('axle').length)*metrics.mass+helpers.reduce((n,h)=>n+withPlant(h,()=>(brakeBase()+1.17*has('brake')/at('axle').length)*metrics.mass),0)+1.36*braked)/total
 let stop=speed**2/(2*max(.22,a+9.81*sin(slope)*r.dir))
 r.assist=gap<stop+5&&r.speed*r.dir>.2
 r.held=gap<8&&gap>=-.3&&speed<.32
 if(r.held)r.dwell=(r.dwell||0)+dt
 else r.dwell=0
 if(!r.broken){
 r.wear+=dt*(has('lubricator')?.57:1)*(speed*.000063+(r.kW/max(1,r.plant.nominal))*.0048+(r.bed>2.53?.0024:0)+.00006*r.train.length*(speed>1))
 if(r.wear>=1){r.broken=['Hot axle bearing','Leaking cylinder gland','Loose valve linkage'][Math.floor(rnd()*3)];hiss(.81,950,.51);clang()}
 }
 if(r.service>0){
 r.service=max(0,r.service-dt)
 if(!r.service){r.broken='';r.wear=0;toast('Service complete · regulator released');clang()}
 }
 r.timeToBrake=gap-stop
 return a
}
function service10(){
 let r=run
 if(!r||!metrics.rail||r.service)return
 if(abs(r.speed)>.34){toast('Stop the locomotive to service it');return}
 r.service=r.broken?5:2.4;clang()
}
function freightHud(dt){
 let r=run,ui=$('#duty10')
 ui.hidden=!metrics.rail
 if(!metrics.rail)return
 let [u,name]=next10(),gap=Math.round(abs(u-r.x))
 let message=r.service?'Workshop crew · '+r.service.toFixed(1)+' s':r.broken?r.broken+' · stop and press M':r.held?(r.dwell>1.5?'F · Station service':'Stopping · hold for service'):r.assist?'Brake assist':r.timeToBrake<40?'Brake now · Space':r.dir>0?'Outbound · W':'Return · S'
 let fire=r.plant.coal?(r.bed<.15?'Low fire':r.bed.toFixed(1)+' kg'):'Gasoline'
 let state=[name,gap,message,fire,Math.floor(r.wear*100),r.shovel>0,r.bed<.15,r.plant.coal].join()
 if(state!==ui.dataset.sig){
 ui.dataset.sig=state
 $('#dest10').textContent=name+'   ·   '+gap+' m'
 $('#call10').textContent=message
 $('#call10').style.color=r.broken||r.assist?'#ff9c6a':'#ffe0ac'
 $('#fuel10').textContent=r.plant.coal?(r.shovel>0?'Stoking…':'J  ·  '+fire):fire
 $('#fuel10').style.color=r.plant.coal&&r.bed<.15?'#ff9c6a':'#ffe0ac'
 $('#fix10').textContent='M  ·  Wear '+Math.floor(r.wear*100)+'%'
 }
 if(r.grate&&r.plant.coal&&r.bed<.01)r.grate.material.color.setHex(0x251a12);else if(r.grate)r.grate.material.color.setRGB((.23+.77*min(1,r.firing*2.6))*(.93+.07*sin(now*24)),.082+.14*r.firing,.009)
 if(r.shovel>0&&r.view==4)$('#scoop10').style.transform='translateY('+Math.round(115-115*sin(pi*r.shovel/1.04))+'%) rotate('+(-19+23*r.shovel)+'deg)'
 $('#scoop10').hidden=true
 if(r.service>0&&Math.floor(r.time*3)!=Math.floor((r.time-dt)*3))clang()
 if(r.plant.coal&&r.firing>.05&&Math.floor(r.time*4)!=Math.floor((r.time-dt)*4)){
 hiss(.37,330,.055*r.firing);if(rnd()<.47)sound(180+rnd()*510,.066,.011,'triangle',67)
 }
 if(abs(r.speed)>2&&Math.floor(r.time*5)!=Math.floor((r.time-dt)*5)){
 hiss(.38,r.view==4?260:496,.014+.0027*abs(r.speed))
 if(r.train.length&&rnd()<.36)sound(360+rnd()*90,.34,.014,'sine',320)
 }
}
function cutCamera(r,look){
 cam.up.set(0,1,0).applyQuaternion(vehicle.quaternion)
 let target=V(0,1.72,0)
 cam.position.copy(vehicle.localToWorld(target.clone().add(V(22*sin(r.a),22*sin(r.e),22*cos(r.a)))))
 look.copy(vehicle.localToWorld(target))
 cam.fov=clamp(max(11.9,19.45/cam.aspect)*r.zoom,8,42);cam.near=.24;cam.updateProjectionMatrix()
}
function cutaway(){
 const pane=$('#cut10')
 pane.hidden=run?.view!==8
 if(pane.hidden)return
 let scale=min(2,devicePixelRatio||1)
 if(pane.width!==Math.floor(W*scale)||pane.height!==Math.floor(H*scale)){pane.width=W*scale;pane.height=H*scale}
 const c=pane.getContext('2d'),r=run
 c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,W,H)
 let steam='#ffe3a1',wet='#72d6dd',cinder='#ff8546',silver='#cccabc',ink='#101819',edge='#bfa372',pale='#ede4d0'
 function rect(x,y,w,h,col,stroke,rad=0){c.beginPath();c.roundRect(x,y,w,h,rad);c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.6;c.stroke()}}
 function draw(pts,color,width=2){c.beginPath();for(let p of pts)c.lineTo(...p);c.lineWidth=width;c.strokeStyle=color;c.stroke()}
 function pipe(pts,col,on){
 draw(pts,ink,9);draw(pts,'#906749',6);draw(pts,'#312318',3)
 if(on){c.setLineDash([6,12]);c.lineDashOffset=-now*(46+r.flow*200);draw(pts,col,3);c.setLineDash([])}
 }
 function dot(x,y,d,col){c.beginPath();c.arc(x,y,d,0,tau);c.fillStyle=col;c.fill()}
 function tag(x,y,txt,col=pale){
 c.font='12px monospace';c.textAlign='center'
 let w=c.measureText(txt).width+16;x=clamp(x,w/2+8,W-w/2-8)
 rect(x-w/2,y-15,w,22,'#0e1718ed','#928470',3);c.fillStyle=col;c.fillText(txt,x,y)
 }
 function proj(x,y,z=0){
 let v=vehicle.localToWorld(V(x,y,z)).project(cam)
 return [(1+v.x)*W/2,(1-v.y)*H/2]
 }
 let [u,v]=proj(boilers()[0].i*.84,base+1.56)
 tag(u,v-10,(11.6*r.pressure).toFixed(2)+' bar(g) · '+r.temp.toFixed(1)+' °C',steam)
 let [cx,cy]=proj(at('side')[0].i*.84,base-.48,1.2)
 tag(cx,cy,Math.round(r.rpm)+' rpm · cutoff '+Math.round(100*r.cutoff)+'%',wet)
 tag(W/2,48,'09   LONGITUDINAL SECTION    ·    '+r.flow.toFixed(3)+' kg/s    ·    '+r.kW.toFixed(1)+' kW')
}
function ballast10(){
 let stone=tex(512,512,(c,w,h)=>{
 c.fillStyle='#443a30';c.fillRect(0,0,w,h)
 for(let j=0;j<12900;j++){
 let x=rnd()*w,y=rnd()*h,l=22+rnd()*27
 c.fillStyle='hsl(34,10%,'+l+'%)';c.strokeStyle='#352e24';c.beginPath()
 for(let i=0;i<5;i++){let a=tau*i/5;c.lineTo(x+cos(a)*(3+5*rnd()),y+sin(a)*(3+5*rnd()))}
 c.closePath();c.fill();c.stroke();c.fillStyle='#ffffff31';c.fillRect(x-3,y-3,5,1)
 }
 })
 stone.wrapS=stone.wrapT=T.RepeatWrapping;stone.repeat.set(2,1)
 return new T.MeshPhongMaterial({map:stone,bumpMap:stone,bumpScale:.087,shininess:4})
}
function wildgrass10(p){
 let range=routeRail?1040:270
 for(let a=-range;a<range;a+=52){
 let pos=[],cols=[],clr=new T.Color()
 for(let i=0;i<730;i++){
 let x=a+rnd()*52,z=road(x)+(rnd()<.5?-10.13-rnd()**2*14:5.11+rnd()**2*12)
 if(terrain==1&&abs(z-road(x))<12)continue
 let y=height(x,z),h=.094+rnd()*.27
 clr.setHex([0x736638,0xbba566,0x6d723f,0xa19352][i%4])
 for(let j=0;j<4;j++){
 let u=x+rnd()*.2,v=z+rnd()*.12
 pos.push(u-.038,y-.06,v,u+.038,y-.06,v+.053,u-.09+rnd()*.14,y+h*rnd()+.038,v)
 for(let t of [.56,.56,1.34])cols.push(t*clr.r,t*clr.g,t*clr.b)
 }
 }
 let b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(pos,3));b.setAttribute('color',new T.Float32BufferAttribute(cols,3));b.userData.disposable=true
 let o=mesh(p,b,mats.grass10??=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));o.castShadow=false
 }
}

function drone10(r,look){
 let p=vehicle.position,q=wagons.children.at(-1)?.position||p
 let span=p.distanceTo(q),time=(now-r.aerial)*.131
 let b=r.yaw+1.07+time+r.a,dist=(19+.72*span)*r.zoom
 look.lerp(q,.39);look.y+=.6
 cam.position.set(look.x-dist*cos(b),look.y+dist*(.49+r.e*.57+.12*sin(time*1.76)),look.z+dist*sin(b))
 cam.position.y=max(cam.position.y,height(cam.position.x,cam.position.z)+10)
 cam.fov=46;cam.updateProjectionMatrix()
}
function cabClock(q,speed){
 let key=speed?'roadClock':'pressureClock'
 let dial=mats[key]??=new T.MeshBasicMaterial({map:tex(384,384,(c,w,h)=>{
 let g=c.createRadialGradient(180,175,20,192,192,200)
 g.addColorStop(0,'#fff4d9');g.addColorStop(.77,'#d7c7a4');g.addColorStop(1,'#79674a')
 c.fillStyle=g;c.fillRect(0,0,w,h)
 c.textAlign='center'
 for(let i=0;i<=48;i++){
 let a=-2.1+4.2*i/48,x=sin(a),y=-cos(a),major=i%8==0
 c.strokeStyle=i>43?'#8b2416':'#342c25';c.lineWidth=major?6:3
 let u=major?140:156;c.beginPath();c.moveTo(192+x*u,192+y*u);c.lineTo(192+x*172,192+y*172);c.stroke()
 if(major){c.fillStyle=c.strokeStyle;c.font='bold 29px Georgia';c.fillText((speed?20:2)*i/8,192+x*115,202+y*115)}
 }
 c.fillStyle='#413420';c.font='bold 26px Georgia';c.fillText(speed?'KM / H':'BAR',192,261)
 c.font='bold 16px Georgia';c.fillText('S. W.   •   1906',192,292)
 })})
 cyl(q,iron,0,0,0,.132,.126,'z',48);ring(q,gold,0,0,.073,.119,.014)
 let face=mesh(q,geo('clockDisc',()=>new T.CircleGeometry(.111,64)),dial,0,0,.074)
 face.castShadow=false
 cyl(q,black,0,0,.1,.014,.034,'z')
}
function moving(p,name,...xyz){let q=group(p,...xyz);q.userData.dynamic=true;q.name=name;return q}
function forge(face,g){
 let door=moving(face,'door',-.221,0,.077)
 cyl(door,iron,.221,0,0,.223,.045,'z')
 ring(door,steel,.221,0,.023,.19,.012)
 for(let j=-2;j<=2;j++)box(door,black,.221,j*.045,.027,.186,.021,.017)
 cyl(door,brass,.389,0,.052,.027,.104,'z');cyl(door,wood,.389,0,.112,.026,.159)
 let flames=moving(face,'flames',0,0,.041)
 for(let j=0;j<17;j++)mesh(flames,geo('flame',()=>new T.ConeGeometry(.03,1,7)),mats['fire'+j%3]??=new T.MeshBasicMaterial({color:[0xffd037,0xff5a0a,0xffeb94][j%3]}),(j-8)*.021,0,0)
 let brake=moving(g,'brakeLever',.368,.507,.531)
 rod(brake,steel,[0,0,0],[-.15,.256,0],.021);cyl(brake,black,-.15,.256,0,.035,.137,'z')
 let q=moving(g,'blade')
 mesh(q,geo('shovel',()=>{let b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(bladeData,3));b.computeVertexNormals();return b}),steel).rotation.y=pi
 cyl(q,wood,-.41,.016,0,.022,.67,'x');cyl(q,iron,-.158,.016,0,.029,.16,'x')
 let heap=group(q);heap.name='charge'
 for(let j=0;j<26;j++)mesh(heap,geo('lump',()=>new T.DodecahedronGeometry(.029)),j%3?black:iron,rnd()*.167-.084,.028+.037*rnd(),rnd()*.15-.075)
 q.visible=false
}
function cabSetup(r){
 Object.assign(r,{reg:0,brakeLever:0,draft:.84,cut:.65,door:false,reverse:false,nodes:{}})
 for(let id of ['door','blade','flames','regulator10','draft','cut','brakeLever','charge'])r.nodes[id]=vehicle.getObjectByName(id)
}
function cabFrame(r,dt){
 let n=r.nodes,show=metrics.rail&&r.view==4&&!!n.door
 $('#desk').hidden=!show
 if(!n.door)return
 n.door.rotation.y=mix(n.door.rotation.y,r.door?-1.85:0,1-exp(-9*dt))
 n.brakeLever.rotation.z=r.brakeLever*1.1;n.cut.rotation.x=r.cut*6;n.draft.rotation.x=r.draft*6
 n.flames.children.forEach((o,j)=>{o.scale.y=(r.plant.coal?min(1,r.bed*4):1)*(.12+.18*r.firing)*(.72+.27*sin(now*18+j*7))*(1-abs(j-8)/13);o.position.y=-.097+o.scale.y*.5})
 n.blade.visible=show&&r.shovel>0
 if(n.blade.visible){
 let u=1-r.shovel/1.04,v=sin(u*pi)
 n.blade.position.set(.024+.197*v,.14+.257*v,.38*(1-v))
 n.blade.rotation.set(0,.38*(1-v),-.57*max(0,sin((u-.4)*6)))
 n.charge.visible=u<.57
 }
 if(!show)return
 cam.updateMatrixWorld()
 for(let b of $$('#desk [data-knob]')){
 let k=b.dataset.knob,o=n[k=='reg'?'regulator10':k]
 let pos=o.localToWorld(k=='reg'?V(-.045,.061,.286):k=='brakeLever'?V(-.15,.256,0):k=='door'?V(.221,0,0):V()).project(cam)
 b.style.left=(1+pos.x)*W/2+'px';b.style.top=(1-pos.y)*H/2+'px'
 b.textContent=b.title+' '+(k=='door'?(r.door?'Close':'Open'):Math.round(r[k]*100)+'%')
 }
 $('#rev').textContent=r.reverse?'Reverse':'Forward'
 $('#fire').disabled=!r.door||!r.plant.coal||r.shovel>0
}
function wireCab(){
 for(let b of $$('#desk [data-knob]')){
 let k=b.dataset.knob
 if(k=='door'){b.onclick=()=>{if(!run.shovel){run.door=!run.door;clang()}};continue}
 let from
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);from=[e.clientX,e.clientY,run[k]]}
 b.onpointermove=e=>{if(from)run[k]=clamp(from[2]+(from[1]-e.clientY+e.clientX-from[0])/145,0,1)}
 b.onlostpointercapture=()=>{from=null}
 b.onwheel=e=>{e.preventDefault();run[k]=clamp(run[k]-.05*Math.sign(e.deltaY),0,1)}
 }
 $('#fire').onclick=()=>shovel()
 $('#rev').onclick=()=>{if(abs(run.speed)>.3)return toast('Stop before reversing');run.reverse=!run.reverse;run.reg=0}
 $('#ahead').onclick=()=>{run.a=0;run.e=run.e>.45?.14:.73;run.zoom=1}
}
// The selected engine occupies the service bay. The other slots store plain blueprint data.
function engines(){return design.units||1}
function unitData(){return {frame:design.frame,items:design.items,paint:design.paint,goal:design.goal||'',manualFit:!!design.manualFit}}
function roster(){
 if(!design.slots)design.slots=Array.from({length:engines()},(_,i)=>i?copy(unitData()):null)
 return design.slots.map((o,i)=>({...o||unitData(),edit:i}))
}
function selectUnit(i){
 let list=roster()
 Object.assign(design,list[i]);list[i]=null;design.slots=list
 family=1;category=13;$('#findpart').value=''
 change();cards();home();resize()
}
function fleetSettings(){
 let list=roster(),idx=design.edit||0
 let el=$('#fleet')
 el.hidden=family!=1&&!has('rail')&&engines()==1
 el.innerHTML=list.map((o,i)=>'<button class="bay" aria-pressed="'+(idx==i)+'" style="--enamel:#'+paints[o.paint][1].toString(16).padStart(6,'0')+'">'+(i?'Engine '+(i+1):'Lead')+'</button>').join('')+(list.length<3?'<button id="bare">+ Frame</button><button id="duplicate">+ Copy</button>':'')+(idx?'<button id="uncouple">Detach</button>':'')
 $$('.bay').forEach((b,i)=>b.onclick=()=>selectUnit(i))
 function add(duplicate){
 remember();design.slots.push(duplicate?copy(unitData()):{...unitData(),items:[],paint:list.length})
 design.units=list.length+1;selectUnit(list.length);toast('Engine '+engines()+' in service bay · T for checklist')
 }
 if($('#bare')){$('#bare').onclick=()=>add(false);$('#duplicate').onclick=()=>add(true)}
 if(idx)$('#uncouple').onclick=()=>{
 remember();list.splice(idx,1);Object.assign(design,list[0]);list[0]=null;design.slots=list;design.units=list.length;selectUnit(0)
 }
}
const enamelCache=new Map()
let helpers=[]
function engineState(){return {design,vehicle,metrics,spins,models,vents,base,valveGears,couplers,dials,railMotion,benchAngle}}
function restoreState(state){
 ;({design,vehicle,metrics,spins,models,vents,base,valveGears,couplers,dials,railMotion,benchAngle}=state)
}
function buildHelpers(){
 helpers=[]
 let lead=engineState()
 try{
 for(let spec of roster()){
 if(spec.edit==(lead.design.edit||0))continue
 design=spec;vehicle=group(wagons);vehicle.name='helper';vehicle.userData.rot=[]
 rebuild()
 let color=design.paint
 if(!enamelCache.has(color))enamelCache.set(color,paint.clone())
 vehicle.traverse(o=>{if(o.material===paint)o.material=enamelCache.get(color)})
 helpers.push(engineState())
 }
 }finally{restoreState(lead);paint.color.setHex(paints[design.paint][1])}
}
function fleetMass(){return helpers.reduce((n,h)=>n+h.metrics.mass,metrics.mass)}
function moveHelpers(dt){
 if(!helpers.length)return
 let lead=engineState()
 for(let h of helpers){restoreState(h);updateMotion(dt,h.fire);h.benchAngle=benchAngle}
 restoreState(lead)
}
function sectionModel(){
 let cut=group(vehicle);cut.name='sectionModel';cut.visible=false
 let shell=mats.cutShell??=new T.MeshPhongMaterial({color:0x4a3731,side:T.DoubleSide})
 for(let a of boilers()){
 let len=a.id=='vertical'?.78:a.id=='flash'?1.51:2.28
 let q=group(cut,a.i*.84,base+.76,0)
 mesh(q,geo('half'+len,()=>new T.CylinderGeometry(.658,.658,len,56,1,true,pi/2,pi)),shell).rotation.z=pi/2
 for(let d of sides){cyl(q,iron,len*.5*d,0,0,.665,.048,'x');ring(q,gold,len*.5*d,0,0,.666,.032,'x');box(q,brass,0,.659*d,0,len,.035,.036)}
 for(let j=0;j<6;j++)for(let i=0;i<3;i++)cyl(q,j%2?copper:brass,0,-.41+j*.125,-.31+i*.16,.048,len,'x')
 box(q,mats.waterCut??=new T.MeshPhongMaterial({color:0x36afc5,transparent:true,opacity:.34,depthWrite:false}),0,-.146,-.096,len,.8,.54)
 for(let i=0;i<15;i++)ball(q,lit,0,0,.136,.017).name='bubble'+i
 }
 for(let a of at('side')){
 let [x,y]=loc(a),q=group(cut,x+.146,base+y+.035,metrics.rail?1.356:1)
 mesh(q,geo('cylcut',()=>new T.CylinderGeometry(.228,.228,.834,48,1,true,pi/2,pi)),shell).rotation.z=pi/2
 for(let d of sides){ring(q,gold,d*.415,0,0,.231,.02,'x');box(q,copper,0,d*.223,0,.82,.022,.03)}
 let piston=group(q);piston.name='piston'
 cyl(piston,steel,0,0,0,.209,.061,'x');cyl(piston,bright,-.51,0,0,.037,1,'x')
 box(q,iron,0,.303,0,.64,.107,.16);box(q,gold,0,.301,.103,.237,.075,.048).name='slide'
 }
}
function sectionFrame(){
 let cut=vehicle.getObjectByName('sectionModel')
 if(!cut)return
 let show=run?.view==8
 cut.visible=show
 design.items.forEach((a,i)=>{if(boilers().includes(a)||slot(a)=='side')for(let o of models[i].children)if(o.isMesh)o.visible=!show})
 if(show)cut.traverse(o=>{
 if(o.name=='piston')o.position.x=.317*sin(benchAngle)
 if(o.name=='slide')o.position.x=.172*cos(benchAngle)
 if(o.name.startsWith('bubble')){let i=+o.name.slice(6);o.position.x=sin(i*7)*.31;o.position.y=-.48+.76*((i*.132+now*(.18+run.firing))%1)}
 })
}

function driverGear(g){
 for(let d of sides){
 let z=.739*d
 for(let i=0;i<5;i++)box(g,wood,0,.13+i*.162,z,.89,.15,.036)
 rod(g,brass,[-.61,.85,z],[.608,.85,z],.028)
 }
 box(g,iron,.642,.637,0,.19,1.22,1.26,.1)
 for(let j=0;j<12;j++)for(let d of sides)cyl(g,brass,.519,.115+j*.095,d*.59,.02,.048,'x',6)
 let face=moving(g,"hearth",.447,.436,0);face.rotation.y=-pi/2
 ring(face,steel,0,0,0,.244,.047);ring(face,brass,0,0,.04,.217,.015)
 let m=cyl(face,new T.MeshBasicMaterial({color:0xff631a}),0,0,.012,.212,.04,'z');m.name='fireGlow';m.userData.dynamic=true
 forge(face,g)
 for(let d of sides){
 let q=group(g,.514,1.218,.333*d);q.rotation.y=-pi/2
 cabClock(q,d>0)
 let dial=group(q,0,0,.095);dial.userData.dynamic=true;dial.name=d<0?'steamNeedle':'speedNeedle'
 box(dial,red,0,.036,0,.006,.117,.008)
 let t=moving(g,d<0?'draft':'cut',.416,.77,d*.347)
 ring(t,red,0,0,0,.114,.019,'x')
 for(let j=0;j<3;j++)box(t,brass,0,0,0,.022,.013,.218).rotation.x=j*pi/3
 cyl(t,gold,0,0,0,.029,.27,'x')
 for(let z of [.52,.238]){cyl(g,copper,.48,.68,d*z,.022,1.07);for(let y of [.21,.69,1.077])cyl(g,gold,.48,y,d*z,.037,.046,'y',6)}
 }
 let handle=group(g,.41,1.029,0);handle.userData.dynamic=true;handle.name='regulator10'
 cyl(handle,brass,0,0,0,.062,.214,'x')
 rod(handle,steel,[0,0,0],[0,.058,.28],.027);cyl(handle,wood,-.045,.061,.286,.035,.171,'x')
}

function workshopCam(){
 let area=H-dh,focus=area*.495
 let span=has('wing')?12.25:9.64
 let dist=max(span/W*H,(has('wing')?7.73:6.98)*H/area)*1.745*angles.r
 let length=wagons.children.length*6.14
 let center=focus10<0?-length/2:-focus10*6.14
 if(focus10<0)dist=max(dist,(length+9.5)*H/W*1.86*angles.r)
 cam.clearViewOffset();cam.fov=32;cam.near=.09
 cam.setViewOffset(W,H,0,H*.5-focus,W,H)
 let y=1.62,a=angles.a,e=angles.e
 cam.position.set(center+dist*sin(a)*cos(e),dist*sin(e)+y,dist*cos(a)*cos(e));cam.lookAt(center,y,0)
 sun.target.position.set(center,0,0);sun.position.set(center-6,11,5)
}
function tick(){
 let dt=min(software?.22:.095,(performance.now()/1000-(tick.last||0))||.016);tick.last=performance.now()/1000
 if(section){now+=dt;sectionTick(dt)}else if($('#overlay').hidden){
 now+=dt
 if(run)drive(dt);else{workshopCam();shopFocus();animateCrew(dt);shop.getObjectByName('dust').position.y=.24*sin(now*.48)}
 updateMotion(dt);moveHelpers(dt);sectionFrame()
 vapor(dt);renderer.shadowMap.needsUpdate=!!run||!tick.shadow||now-tick.shadow>(crew.some(d=>d.job)?.14:1.25);if(renderer.shadowMap.needsUpdate)tick.shadow=now;renderer.render(scene,cam)
 if(active)projectPins();cutaway()
 }
 requestAnimationFrame(tick)
}

let toastTimer,ghost,preview=-1
const hint=$('#hint'),edit=$('#edit'),pins=$('#pins'),overlay=$('#overlay'),modal=$('#modal')
function toast(str){let e=$('#toast');e.hidden=false;e.textContent=str;clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.hidden=true,2600)}
function remember(){history.push(copy(design));if(history.length>65)history.shift();future=[]}
function change(){
 cancel();clear(tackle);for(let d of crew)d.job=null
 rebuild();park();tick.shadow=0;status();save('current',design)
}
function undo(back){
 let src=back?history:future,dst=back?future:history;if(!src.length)return
 dst.push(copy(design));design=src.pop();change();if(document.body.classList.contains('tray'))cards();sound(240)
}
function cancel(){
 pins.hidden=false
 if(ghost){vehicle.remove(ghost);ghost=null}
 for(let g of models){if(!g.visible&&!crew.some(d=>d.job&&d.job.idx==g.userData.index))g.visible=true}
 clearTint();preview=-1;active=null;selected=-1;pins.innerHTML='';edit.hidden=true;hint.hidden=false
 $$('.card.on').forEach(b=>b.classList.remove('on'))
}
const ghostMat=new T.MeshBasicMaterial({color:0xffd365,transparent:true,opacity:.32,depthWrite:false})
function place(id,omit){
 if(focus10)home()
 if(['flaps','spoiler','strut'].includes(parts[id].slot)&&!has('wing')){toast('Fit main wings first');return}
 if(id=='rudder'&&!has('tail')){toast('Fit a tail fin first');return}
 if(!design.frame&&parts[id].slot!='foundation'){panels('tray');return}
 if(!fits(parts[id])){family=0;category=parts[id].cat;cards()}
 else if(parts[id].cat!=category&&!(category==13&&families[family][2].includes(id))){category=parts[id].cat;cards()}
 
 if(!document.body.classList.contains("tray"))panels("tray");
 cancel();let options=mounts(id,omit)
 if(!options.length){toast(['spring','brake'].includes(parts[id].slot)&&!at('axle').length?'Fit a wheel set first.':parts[id].slot=='top'&&!boilers().length?'Install a boiler first.':'Already fitted at every available mount.');return}
 active={id,options,omit};sound(558);hint.hidden=true;edit.hidden=false
 $('.card[data-id="'+id+'"]')?.classList.add('on')
 ghost=group(vehicle);parts[id].fn(ghost);ghost.traverse(o=>{if(o.isMesh){o.material=ghostMat;o.castShadow=false}if(o.isSprite)o.visible=false})
 pins.innerHTML=options.map(({a,replace})=>'<button class="'+(replace.length?'swap':'')+'" title="'+(replace.length?'Replace '+replace.map(r=>parts[r.id].title).join(', '):'Free mount')+'">'+(replace.length?'↻':'+')+'</button>').join('')
 ;[...pins.children].forEach((b,i)=>{b.onpointerenter=e=>{if(e.pointerType=='mouse')choose(i)};b.onclick=()=>{if(preview==i)install();else choose(i)}})
 choose(0)
}
function choose(i){
 if(!active||active.fitting)return
 let {options,id}=active;preview=(i+options.length)%options.length
 let {a,replace}=options[preview],p=parts[id];ghost.position.set(...loc(a));ghost.position.y+=base+.063
 ghostMat.color.setHex(replace.length?0xd9a65d:0x8cbbb9)
 ;[...pins.children].forEach((b,j)=>b.classList.toggle('current',j==preview))
 edit.innerHTML='<div><b>'+p.title+' &nbsp; · &nbsp; '+p.mass+' kg</b><small>'+(replace.length?'Replaces '+replace.map(r=>parts[r.id].title).join(', ')+'. ': '')+p.desc+'</small></div>'+(options.length>1?'<button class="tool square" id="prev" aria-label="Previous mount">◀</button><span>'+(preview+1)+' / '+options.length+'</span><button class="tool square" id="next" aria-label="Next mount">▶</button>':'')+'<button class="gold" id="install">'+(replace.length?'Replace':'Install')+'</button><button class="square" id="cancel" title="Cancel">'+icon('close')+'</button>'
 if($('#prev')){$('#prev').onclick=()=>choose(preview-1);$('#next').onclick=()=>choose(preview+1)}
 if(design.manualFit&&detailSteps(a))$('#install').textContent='Assemble'
 $('#install').onclick=install;$('#cancel').onclick=cancel
}
function projectPins(){
 if(active.fitting){
 let s=active.slide
 if(s){let k=max(0,1-(now-s.start)/.62)**2;s.q.position.set(.26*k,.57*k,1.56*k)}
 return
 }
 active.options.forEach(({a},i)=>{
 let v=V(...loc(a));let s=slot(a);v.y+=base+(s=='deck'?.45:s=='top'?.65:.12);v.z+=['side','fly','axle','fix','spring','brace','brake'].includes(s)?(cos(angles.a)>0?1.36:-1.36):0
 v.project(cam);let b=pins.children[i];b.style.left=(v.x+1)*W/2+'px';b.style.top=(1-v.y)*H/2+'px';b.hidden=v.z>1||abs(cos(angles.a))*W<275&&i!==preview
 })
}
function cleanAttachments(){
 design.items=design.items.filter(a=>!(['flaps','spoiler','strut'].includes(slot(a))&&!has('wing'))&&!(a.id=='rudder'&&!has('tail')))
 
 design.items=design.items.filter(a=>slot(a)=='top'?boilers().some(b=>supportsTop(b,a.i)):['brake','spring'].includes(slot(a))?at('axle').some(b=>b.i==a.i):true)
}
// Bench stages are stored on the mounted component, so moving it keeps its specification.
const cylinderSteps=[
 ['Liner','Bore changes steam use and starting force.',[['Narrow • −12% pull','slim'],['Standard','stock'],['Wide • +16% pull','wide']]],
 ['Valve chest','Port timing trades output for economy.',[['Economy • −12% steam','early'],['Full flow • +8% output','late']]],
 ['Gland','Choose piston rod packing.',[['Iron • 4 kg','iron'],['Bronze • 9 kg, −4% steam','bronze']]]]
const kettleSteps=[
 ['Tube bank','More heating surface adds mass.',[['Light • 12 kg','plain'],['Dense • +9% heat','dense']]],
 ['Shell','A heavy shell stabilizes pressure changes.',[['Thin • 8 kg','thin'],['Heavy • +22% reserve','thick']]],
 ['Cladding','Insulation reduces standing heat loss.',[['Brass • 5 kg','brass'],['Lagged • −25% loss','lagged']]]]
function detailSteps(a){return slot(a)=='side'?cylinderSteps:['boiler','flash','vertical'].includes(a.id)?kettleSteps:null}
function fitMass(a){return (a.fit||[]).reduce((n,k)=>n+({slim:3,stock:8,wide:17,early:6,late:12,iron:4,bronze:9,plain:12,dense:38,thin:8,thick:56,brass:5,lagged:21}[k]||0),0)}
function fitted(k){return design.items.some(a=>a.fit?.includes(k))}
function customHardware(g,a,n){
 let k=a.fit[n],p=group(g)
 if(slot(a)=='side'){
 for(let d of sides){
 let r=({mine:.299,express:.192,eco:.17,single:.152}[a.id]||.227)
 let z=d
 if(!n){
 r+=k=='wide'?.048:k=='stock'?.026:.012
 for(let j=0;j<4;j++)ring(p,k=='wide'?copper:steel,-.08+j*.137,.035,z,r,.02,'x')
 }else if(n==1){
 box(p,k=='early'?iron:brass,.092,r+.099,z,.44,.12,.21,.019)
 for(let x of [-.075,.256])cyl(p,bright,x,r+.174,z,.025,.039,'y',6)
 }else{
 cyl(p,k=='bronze'?brass:iron,-.326,.035,z,.139,.103,'x',12)
 for(let j=0;j<8;j++)cyl(p,steel,-.389,.035+.105*cos(j*pi/4),z+.105*sin(j*pi/4),.015,.038,'x',6)
 }
 }
 }else{
 let len=parts[a.id].len*.73
 if(!n){
 for(let i=0;i<(k=='dense'?7:4);i++)cyl(p,copper,0,.45+i*.063,.736,.028,len,'x')
 }else if(n==1){
 for(let d of sides)box(p,iron,d*len*.36,.65,.773,k=='thin'?.042:.098,.53,.066)
 }else{
 box(p,k=='brass'?brass:paint,0,.65,.813,len*.57,.265,.046,.02)
 sign(p,k=='brass'?'SW • BRASS':'SW • THERMAL',0,.65,.84,len*.49,.125,'','#ffe4ab')
 }
 }
 return p
}
function benchFit(a){
 let steps=detailSteps(a),n=a.fit.length
 pins.hidden=true
 if(n==3){
 edit.innerHTML='<div><b>'+parts[a.id].title+' · '+(parts[a.id].mass+fitMass(a))+' kg</b><small>'+a.fit.join(' / ')+'</small></div><button id="finish" class="gold">Mount assembly</button><button class="tool" id="cancel">Cancel</button>'
 $('#finish').onclick=()=>install(true)
 }else{
 let [label,note,choices]=steps[n]
 edit.innerHTML='<div><b>0'+(n+1)+' / 03 · '+label+'</b><small>'+note+'</small></div>'+choices.map(([name])=>'<button class="tool fitChoice">'+name+'</button>').join('')+'<button class="tool" id="cancel">Cancel</button>'
 $$('.fitChoice').forEach((b,i)=>b.onclick=()=>{
 a.fit.push(choices[i][1])
 if(active.slide)active.slide.q.position.set(0,0,0)
 let q=customHardware(ghost,a,n)
 if(slot(a)=='side'&&has('rail')>=2)q.children.forEach(o=>o.position.z+=Math.sign(o.position.z)*.356)
 active.slide={q,start:now};clang();benchFit(a)
 })
 }
 $('#cancel').onclick=cancel
}
function install(done=false){
 if(!active)return
 let {a,replace}=active.options[preview]
 if(active.fitting&&(done!==true||a.fit?.length!==3))return
 if(design.manualFit&&detailSteps(a)&&done!==true){
 active.fitting=true;a.fit=[]
 if(slot(a)=='side'&&has('rail')>=2)ghost.children.forEach(o=>o.position.z+=Math.sign(o.position.z)*.356)
 benchFit(a);return
 }
 if(!a.fit&&active.omit?.fit)a.fit=copy(active.omit.fit)
 remember()
 if(slot(a)=='foundation'){
 design.frame=a.id;change();panels();
 let j=crew[0].job={idx:-1,x:0,z:1.82,fromX:crew[0].x,fromZ:crew[0].z,t:0,y:base}
 liftHeavy(j,vehicle.children[0]);j.hoist(0);category=family?13:0;cards();toast('Frame fitted · Right-click for parts · T for checklist');return
 }
 design.items=design.items.filter(o=>!replace.includes(o)&&o!=active.omit);design.items.push(a);cleanAttachments()
 change();panels();deliver(a,design.items.indexOf(a));sound(267,.13,.05,'triangle',540)
}
let tinted=[]
function clearTint(){for(let [o,m] of tinted){o.material.dispose();o.material=m}tinted=[];hovered=-1}
function tint(idx){
 if(idx==hovered)return
 clearTint();if(idx<0)return;hovered=idx
 models[idx].traverse(o=>{if(o.isMesh&&o.material.emissive){tinted.push([o,o.material]);o.material=o.material.clone();o.material.emissive.setHex(0x60370b)}})
}
function inspect(i){
 cancel();if(i<0)return
 let a=design.items[i],p=parts[a.id];selected=i;tint(i)
 hint.hidden=true;edit.hidden=false
 edit.innerHTML='<div><b>'+p.title+' &nbsp; · &nbsp; '+(p.mass+fitMass(a))+' kg</b><small>'+(a.fit?a.fit.join(' / ')+' · ':'')+p.desc+'</small></div>'+(mounts(a.id).length?'<button id="move" class="tool">Move</button>':'')+'<button class="tool" id="remove">'+icon('trash')+'Remove</button><button class="square" id="cancel" title="Close">'+icon('close')+'</button>'
 if(detailSteps(a)){
 let b=document.createElement('button');b.className='tool';b.id='refit';b.textContent='Rebuild'
 $('#remove').before(b)
 b.onclick=()=>{
 place(a.id,a)
 if(active){choose(active.options.findIndex(o=>o.a.i==a.i));active.fitting=true
 let item=active.options[preview].a;item.fit=[]
 if(slot(a)=='side'&&metrics.rail)ghost.children.forEach(o=>o.position.z+=Math.sign(o.position.z)*.356)
 benchFit(item)}
 }
 }
 if($('#move'))$('#move').onclick=()=>place(a.id,a)
 $('#remove').onclick=()=>{remember();design.items.splice(i,1);cleanAttachments();change();sound(330,.21,.07,'triangle',133)}
 $('#cancel').onclick=cancel
}
const ray=new T.Raycaster(),cv=$('#scene'),pointer=new Map()
let drag=null,pinch=0
function pick(e){
 ray.setFromCamera({x:e.clientX/W*2-1,y:1-e.clientY/H*2},cam)
 for(let hit of ray.intersectObjects(vehicle.children,true)){
 let g=hit.object;if(!g.isMesh||g.material.transparent)continue
 while(g.parent&&g.parent!=vehicle)g=g.parent
 if(g.visible&&g!==ghost&&g.userData.index!==undefined)return g.userData.index
 }
 return -1
}
function zoomBy(scale){if(run)run.zoom=clamp(run.zoom*scale,.58,2.5);else angles.r=clamp(angles.r*scale,.49,1.56)}
function home(){focus10=0;$('#unit10').textContent='Engine';angles={a:.59,e:.274,r:1}}
cv.onwheel=e=>{e.preventDefault();zoomBy(exp(clamp(e.deltaY,-150,150)*.0013))}
cv.onpointerdown=e=>{if(e.button!==0)return;
 cv.setPointerCapture(e.pointerId);pointer.set(e.pointerId,e)
 if(pointer.size>1){drag.moved=true;pinch=distance();return}
 drag={x:e.clientX,y:e.clientY,moved:false};cv.style.cursor='grabbing'
}
function distance(){let [a,b]=[...pointer.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
cv.onpointermove=e=>{
 if(!drag){if(!run&&!active&&selected<0&&!document.body.classList.contains("menu")){let h=pick(e);tint(h);cv.style.cursor=h<0?'grab':'pointer'}return}
 if(!pointer.has(e.pointerId))return
 let prev=pointer.get(e.pointerId);pointer.set(e.pointerId,e)
 if(pointer.size>1){let d=distance();if(d&&pinch)zoomBy(pinch/d);pinch=d;return}
 if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4)drag.moved=true
 if(!drag.moved)return
 if(run?.view==4||run?.view==3){run.a=clamp(run.a+(e.clientX-prev.clientX)*.005,-2.9,2.9);run.e=clamp(run.e+(e.clientY-prev.clientY)*.005,-1.29,1.29);return}
 let a=run||angles;a.a-=(e.clientX-prev.clientX)*.007;a.e=clamp(a.e+(e.clientY-prev.clientY)*.006,.038,1.39)
 if(selected<0)clearTint()
}
cv.onpointerup=e=>{
 pointer.delete(e.pointerId);if(pointer.size)return
 if(drag&&!drag.moved&&!run&&e.button==0){if(active||selected>=0||document.body.classList.contains("menu"))panels();else{let i=pick(e);if(i<0)toggleParts();else{panels();inspect(i)}}}
 drag=null;cv.style.cursor='grab'
}
cv.onpointercancel=()=>{drag=null;pointer.clear()}
cv.onpointerleave=()=>{if(selected<0)clearTint()}
$('#home').onclick=home;$('#plus').onclick=()=>zoomBy(.84);$('#minus').onclick=()=>zoomBy(1.19);$('#undo').onclick=()=>undo(true);$('#redo').onclick=()=>undo(false)
$('#sound').onclick=()=>{muted=!muted;if(muted)hornSource?.stop();save('mute',muted);status();sound(510)}
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('Use your browser’s fullscreen control.')}} 
function dialog(title,html){
 $('#toast').hidden=true;keys.clear();overlay.hidden=false
 modal.innerHTML='<div class="row"><h2>'+title+'</h2><div class="spacer"></div><button class="square tool" id="close" aria-label="Close">'+icon('close')+'</button></div>'+html
 $('#close').onclick=close;modal.scrollTop=0
}
function close(){section=null;keys.clear();overlay.hidden=true;modal.innerHTML='';tick.last=performance.now()/1000}
overlay.onclick=e=>{if(e.target===overlay)close()}
function rename(saving=false){
 dialog(saving?'Save blueprint':'Rename vehicle','<p>Give this machine a name.</p><form class="row"><input maxlength="24" required><button class="gold">Save</button></form>')
 let el=$('input');el.value=design.name;el.select()
 $('form').onsubmit=e=>{e.preventDefault();if(!el.value.trim())return;remember();design.name=el.value.trim();change()
 if(saving){library.unshift(copy(design));toast(save('garage',library)?'Blueprint saved':'Saved for this session only')}
 close()}
}
$('#rename').onclick=()=>rename()
$('#color').onclick=()=>{
 dialog('Enamel paint','<p>Choose a finish for the boiler, body panels and cab.</p><div class="row">'+paints.map(([n,c],i)=>'<button class="swatch '+(i==design.paint?'on':'')+'" title="'+n+'" style="background:#'+c.toString(16).padStart(6,'0')+'"></button>').join('')+'</div>')
 $$('.swatch').forEach((b,i)=>b.onclick=()=>{remember();design.paint=i;change();close()})
}
const photos={}
function loadPlan(d){remember();design=copy(d);family=0;change();close();home();category=design.frame?0:6;cards();panels(design.frame?'':'tray');sound(300,.21,.06,'triangle',600)}
function plans(){
 panels()
 dialog('My blueprints','<p>Save a copy before clearing your bay. Undo also restores the last build.</p><div class="row"><button class="tool" id="new">Empty bay</button><button class="gold" id="savePlan">Save current</button></div><div id="saved"></div>')
 $('#new').onclick=()=>loadPlan(blank())
 let last=read('current',null)
 if(last?.frame&&!design.frame){
 let btn=document.createElement('button');btn.className='tool';btn.textContent='Resume last build';btn.onclick=()=>loadPlan(last);$('#saved').before(btn)
 }
 $('#savePlan').disabled=!design.frame
 $('#savePlan').onclick=()=>rename(true)
  if(library.length)$('#saved').innerHTML='<h3>My blueprints</h3>'
 library.forEach((d,i)=>{
 let row=document.createElement('div');row.className='row';row.innerHTML='<button></button><div class="spacer"></div><button title="Delete saved blueprint" class="square">'+icon('trash')+'</button>';$('#saved').append(row)
 row.firstChild.textContent=d.name+' · '+(d.items.length+1)+' parts';row.firstChild.onclick=()=>loadPlan(d)
 row.lastChild.onclick=()=>{let b=row.lastChild;b.textContent='Delete?';b.className='tool';b.onclick=()=>{library.splice(i,1);save('garage',library);plans()}}
 })
}
$('#plans').onclick=()=>run?leave():plans()
$('#help').onclick=()=>dialog('Engineer’s handbook','<h3>Build a machine</h3><p>Right-click or press B to open parts. Press Tab for tools, I for measurements and T to test. Fit rail wheels and press L to couple wagons. E opens the engine room. Use the bench sliders or adjust throttle and firing limits while driving. Select the piston to see the pressure–volume plot. The motion button slows only the drawing. H sounds a fitted whistle. In rail service, use J to shovel coal when the firebed is low. M services the stopped engine. All scheduled platforms require F, then Depart. Reverse with S at the terminal. 8 is the orbiting drone and 9 is the live longitudinal section. With road wheels L opens the trailer yard. During a run use 1–9 for cameras, 5 for driver view and Q to lean. Stop near a station and press F for passenger and cargo service. Pick a part from the tray and use the arrows to preview mount points. A solid + is free. A dashed ring replaces the listed parts. Click the mount or press Enter to install. Select a fitted part to move or remove it. The boiler carries its stack and whistle.</p><p>Use T for a live checklist. Choose a water reservoir, feed system and fuel matched to your firebox. Select a geared drive, steering and two axles for a road vehicle. Save designs under Blueprints before leaving the page.</p><h3>Take it for a spin</h3><p><kbd>W</kbd><kbd>S</kbd> Drive or reverse &nbsp; <kbd>A</kbd><kbd>D</kbd> Steer &nbsp; <kbd>Space</kbd> Brake</p><p>Two rail wheel sets follow the tracks automatically. Fit wings and a propeller or fan, then hold W to take off. Use <kbd>↑</kbd> and <kbd>↓</kbd> to climb and descend. Slow down near the ground to land.</p><p><kbd>C</kbd> Camera &nbsp; <kbd>I</kbd> Instruments &nbsp; <kbd>H</kbd> Whistle &nbsp; <kbd>R</kbd> Reset &nbsp; <kbd>Esc</kbd> Back</p><p>Drag to orbit and scroll or pinch to zoom. Use the sound button to mute the workshop and engines.</p>')
const axon=new T.OrthographicCamera(-5,5,5,-5,.05,80)
function drawing(view=0){
 if(!design.frame){panels('tray');return}
 if(crew.some(c=>c.job))change()
 panels()
 const plan=new T.Group(),b=new T.Box3(),paintCopies=[]
 for(let o of [vehicle.children[0],...models]){
 let clone=o.clone();clone.visible=true;clone.scale.setScalar(1);plan.add(clone)
 clone.traverse(m=>{if(m.isSprite||m.material?.transparent)m.visible=false
 if(m.isMesh&&m.material?.isMeshPhongMaterial){let a=m.material.clone();a.color.lerp(new T.Color(0x91958e),.11);m.material=a;paintCopies.push(a)}})
 clone.updateMatrixWorld(true)
 clone.traverse(m=>{if(m.isMesh&&m.visible)b.expandByObject(m,true)})
 }
 let size=b.getSize(V()),c=b.getCenter(V()),width=view==1?size.z:size.x,height=view==2?size.z:size.y
 let unit=min(950/width,427/height),w=1240,h=677,mx=w/2-13,my=h/2-12
 axon.position.copy(c).add([V(0,0,20),V(20,0,0),V(0,20,0)][view]);axon.up.set(0,view==2?0:1,view==2?-1:0);axon.lookAt(c)
 Object.assign(axon,{left:-mx/unit,right:(w-mx)/unit,top:my/unit,bottom:-(h-my)/unit});axon.updateProjectionMatrix()
 studio.add(plan)
 let r=renderer,dim=r.getSize(V()),ratio=r.getPixelRatio()
 r.setPixelRatio(1);r.setSize(w,h,false);r.setClearColor(0,0);r.render(studio,axon)
 const measure=n=>Math.round(n*1000).toLocaleString('en-US')+' mm'
 let x=mx-width*unit/2,y=my-height*unit/2,xx=2*mx-x,yy=2*my-y
 let sheet=canvas(w,h,(g)=>{
 g.fillStyle='#152229';g.fillRect(0,0,w,h)
 function line(a,b,c,d,col='#e0c694',lw=1.5){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}
 for(let i=0;i<w;i+=25)line(i,0,i,h,i%125?'#ffffff0b':'#ffffff18',1)
 for(let j=0;j<h;j+=25)line(0,j,w,j,j%125?'#ffffff0b':'#ffffff18',1)
 g.fillStyle='#d5c196';g.font='20px monospace';g.fillText(['01    SIDE ELEVATION','02    FRONT ELEVATION','03    PLAN VIEW'][view],28,42)
 g.textAlign='right';g.fillText('DIMENSIONS IN mm',w-28,42)
 g.drawImage(r.domElement,0,0)
 for(let j of [x,xx]){line(j,yy+9,j,yy+72);line(j-9,yy+69,j+9,yy+51)}
 for(let j of [y,yy]){line(xx+9,j,xx+72,j);line(xx+51,j+9,xx+69,j-9)}
 line(x,yy+60,xx,yy+60);line(xx+60,y,xx+60,yy)
 g.textAlign='center';g.font='25px monospace'
 function label(str){g.fillStyle='#152229';g.fillRect(-76,-17,152,34);g.fillStyle='#edd49d';g.fillText(str,0,8)}
 g.save();g.translate(mx,yy+60);label(measure(width));g.restore();g.save();g.translate(xx+60,my);g.rotate(-pi/2);label(measure(height));g.restore()
 if(view!=1){
 let centroid=physicalLayout().center.x,at=mx+(centroid-c.x)*unit
 g.setLineDash([11,7]);line(at,75,at,yy+22,'#efb678');g.setLineDash([]);g.fillStyle='#ffcc7d';g.font='20px monospace';g.fillText('CG',at,72)
 }
 })
 studio.remove(plan);paintCopies.forEach(m=>m.dispose());r.setPixelRatio(ratio);r.setSize(dim.x,dim.y,false)
 dialog('Assembly inspection','<div id="views" class="row">'+['Side','Front','Top'].map((s,i)=>'<button class="tool '+(view==i?'chosen':'')+'">'+s+'</button>').join('')+'</div><div id="layout"><div id="print"></div><div id="partlist"><div class="eyebrow">Components</div></div></div><div class="data"></div><p>CG marks the estimated longitudinal center of mass. Select a component to edit it in the workshop. Values are game estimates.</p>')
 $('#print').append(sheet)
 let diagnostic=document.createElement('p')
 diagnostic.style.color='#d9b47d'
 diagnostic.textContent=metrics.needs.length?'Missing · '+metrics.needs.join(' / '):'Connected · '+(metrics.air?'Propeller drive':metrics.rail?'Direct rail drive':ratio()+' : 1 road drive')+' · '+(has('drums')?125:has('flask')?22:65)+' kg water · '+(has('condenser')?'81% water recovery':'Open exhaust')
 $('#print').append(diagnostic)
 let loads=reactions()
 if(loads.length){let line=document.createElement('p')
 line.textContent='Static axle loads, rear to front  ·  '+loads.map(n=>(n/1000).toFixed(2)+' kN').join('  /  ')+(min(...loads)<=0?'  ·  Unstable support. Move the axles outward.':'')
 $('#print').append(line)}
 $$('#views button').forEach((btn,i)=>btn.onclick=()=>drawing(i))
 design.items.forEach((a,i)=>{let btn=document.createElement('button');btn.innerHTML='<span>'+parts[a.id].title+'</span><span>'+(parts[a.id].mass+fitMass(a))+' kg</span>';btn.onclick=()=>{close();inspect(i)};$('#partlist').append(btn)})
 let f=document.createElement('div');f.textContent=parts[design.frame].title+' · '+frameMass()+' kg';$('#partlist').append(f)
 $('.data').innerHTML=[['Mass',metrics.mass+' kg'],['Power',metrics.hp+' hp'],['Wheelbase',metrics.span?measure(metrics.span*.84):'—'],['Top speed',metrics.needs.length?'—':Math.round(metrics.top*3.6)+' km/h'],['Lift-off',metrics.air?Math.round(metrics.lift*3.6)+' km/h':'—']].map(([l,v])=>'<div>'+l+'<strong>'+v+'</strong></div>').join('')
}
$('#inspect').onclick=()=>drawing()

const keys=new Set()
const areas=[['Greenfield','Open meadows and a long, level airstrip'],['Ironbridge, 1890','Brick mills, shopfronts and gas lamps'],['Alpine Pass','Pine forests, steep grades and winding roads'],['Summit incline','Progressive load test · 0–24% rail / 0–42% road'],['Quarry jumps','Launch ramps for wheels · rolling grades for rail']]
let terrain=0,obstacles=[],roadside=[],shadow,worldSky,train,spare,depth=0
const road=x=>terrain==2?16*sin(x*.026)+4*sin(x*.053):terrain==1?4*sin(x*.029):0
function height(x,z){
 let v=abs(z-road(x)),t=clamp((v-10)/54,0,1);t=t*t*(3-2*t)
 let field=sin(.053*x)*cos(.034*z)+.26*sin(.112*z+.11*x)+.7*cos(.069*z)
 if(terrain==3){
 // Integral of a linearly increasing grade with a level approach and constant final pitch.
 let dx=max(0,x+(routeRail?835:100)),length=routeRail?1410:290
 let ramp=min(dx,length)
 return (routeRail?.24:.42)*(ramp*ramp/(2*length)+dx-ramp)+t*field*5
 }
 if(terrain==4){let p=((x+99)%72+72)%72;return routeRail?1.6*sin(.024*x):p<16?p*p*.016:p<22?4.096*(22-p)/6:0}
 if(terrain==2)return (routeRail?1.3*sin(.016*x)+.32*sin(.034*x):4.2*sin(.029*x)+.94*sin(.051*x))+t*(16+field*9)+max(0,v-66)*.14
 return t*(terrain==1?1.6:2.6)*field
}
function strip(g,z,w,color,dy=0){
 let pos=[],ix=[],v=[]
 for(let i=0;i<=(routeRail?1120:300);i++){
 let x=-(routeRail?1120:300)+i*2,k=i*2
 for(let d of sides){let y=road(x)+z+d*w*.5,xx=x
 if(z< -5){
 let theta=Math.atan((road(x+.5)-road(x-.5)))
 let side=z+7.7+d*w*.5;xx=x-side*sin(theta);y=road(x)-7.7+side*cos(theta)
 }
 pos.push(xx,height(x,y)+dy,y);v.push(i/5,d/2+.5)}
 if(i)ix.push(k-2,k-1,k,k,k-1,k+1)
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(v,2));geo.setIndex(ix);geo.computeVertexNormals()
 let o=mesh(g,geo,color);o.castShadow=false;geo.userData.disposable=true
}
function obstacle(x,z,r,h){obstacles.push({x,z,r,h:height(x,z)+h})}
// Paint crossed cutout foliage at load time so distant woodland stays inexpensive.
function foliage(pine){
 let texture=tex(512,640,(c,w,h)=>{
 const stroke=(x,y,x1,y1,width,color)=>{
 c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 c.lineCap='round'
 if(pine){
 stroke(256,620,256,32,11,'#463c29')
 for(let j=0;j<122;j++){
 let y=519-4.02*j,d=j%2?1:-1,l=(.35+rnd()*.65)*d*(y*.43),rise=l*(rnd()*.35-.08)*d
 let color=['#293e31','#405842','#23382a','#49624a','#364d33'][j%5]
 stroke(256,y,256+l,y+rise,5,color)
 for(let i=0;i<60;i++){
 let t=rnd(),x=256+l*t,ty=y+rise*t,sz=(1.5-t)*(rnd()*24+8)
 stroke(x,ty,x+d*sz*.89,ty+sz*(rnd()*.95-.3),2+rnd()*6,color)
 stroke(x,ty,x+d*sz*.4,ty-rnd()*18,2+rnd()*5,j%4?'#365037':'#586943')
 }
 }
 }else{
 function branch(x,y,a,l,r,depth){
 let x1=x+l*sin(a),y1=y-l*cos(a)
 stroke(x,y,x1,y1,r,'#503f31')
 if(depth>1){for(let i=-1;i<=1;i++)branch(x1,y1,a+i*.63+rnd()*.29-.145,l*(.54+rnd()*.19),r*.61,depth-1)}
 else {
 let tone=rnd()*19+(450-y1)*.052
 for(let j=0;j<174;j++){
 let angle=rnd()*tau,r=sqrt(rnd())*57,tx=x1+sin(angle)*r,ty=y1+cos(angle)*r*.82
 c.fillStyle='hsl('+(76+rnd()*16)+', '+(17+rnd()*28)+'%, '+(12+tone+(y1-ty)*.16+rnd()*10)+'%)'
 c.fillRect(tx,ty,3+rnd()*11,3+rnd()*9)
 }
 }
 }
 branch(256,637,0,157,24,6)
 }
 })
 return new T.MeshLambertMaterial({map:texture,side:T.DoubleSide,alphaTest:.45,color:0xbfbfa8})
}
function tree(g,x,z,size,pine){
 let h=height(x,z),q=group(g,x,h-.14,z);q.scale.setScalar(size)
 cyl(q,0x503e2a,0,1.32,0,.147,2.72,'y',7,.093)
 let c=mats['foliage'+pine]??=foliage(pine)
 for(let d of [0,pi/3,pi*2/3])plane(q,c,0,3.21,0,pine?4.66:5.9,6.52).rotation.y=d
 blob(q,0,.22,0,6.3,5.29,.69);obstacle(x,z,.32*size,4.5*size)
}
function pathTexture(city){
 let map=tex(1024,1024,(c,w,h)=>{
 c.fillStyle=city?'#504c44':'#bfa57f';c.fillRect(0,0,w,h)
 if(city)for(let y=0;y<36;y++)for(let x=-1;x<18;x++){
 let light=26+rnd()*19;c.fillStyle='hsl(34,9%,'+light+'%)';c.beginPath();c.roundRect(x*57+(y%2)*28.5,y*1024/36,54,26,4);c.fill()
 }
 else for(let j=0;j<2000;j++){
 let y=rnd()*h;c.fillStyle=j%2?'#3826130d':'#f7e4c411';c.fillRect(rnd()*w-100,y,rnd()*650,2+rnd()*5)}
 let b=c.getImageData(0,0,w,h)
 for(let i=0;i<b.data.length;i+=4){
 let y=i/4/w%h,edge=min(y,h-y),grain=(rnd()-.5)*(city?45:67)
 let lm=(1-.25*exp(-edge/44))*(city?1:1-.115*exp(-(((abs(y-512)-121)/31)**2)))
 for(let j=0;j<3;j++)b.data[i+j]=b.data[i+j]*lm+grain
 }c.putImageData(b,0,0)
 for(let i=0;i<9400;i++){let x=rnd()*w,y=rnd()**2*490+(rnd()*20);if(i%2)y=h-y;c.fillStyle=i%3?'#2921164a':'#e9d7b669';c.fillRect(x,y,1+rnd()*4,1+rnd()*4)}
 })
 map.wrapS=T.RepeatWrapping;return new T.MeshLambertMaterial({map})
}
function house(g,x,z,d,j,barn){
 let p=group(g,x,height(x,z)-.34,z);if(d>0)p.rotation.y=pi
 let h=barn?4.55:6.16+j%3*1.39,w=barn?7.88:8.4
 let c=barn?0xad4133:[0xa2563e,0xb68965,0x985445,0x938064,0x713f33][j%5],edge=barn?0xf3dfa7:0xd6b793
 box(p,c,0,h*.5,0,w,h,6.4);box(p,edge,0,.508,0,w+.08,.83,6.54)
 for(let s of sides){box(p,edge,s*(w/2-.14),h*.5,3.22,.247,h,.18)
 box(p,0x393c43,0,h+.84,s*1.72,w+.59,.27,4.024).rotation.x=s*.48}
 box(p,c,0,h+.48,0,w,1.23,3.61)
 if(barn){box(p,0x67372d,0,1.96,3.26,3.6,3.88,.13);for(let s of sides)box(p,edge,0,2.04,3.36,.148,4.93,.09).rotation.z=s*.754}
 else{
 box(p,0x694234,-2.35,h+.65,.33,.79,3.45,.89);box(p,0x493836,-2.35,h+2.36,.33,1.03,.3,1.08)
 for(let y=1.79;y<h-.51;y+=2.74)for(let a of [-2.67,0,2.67]){
 box(p,edge,a,y,3.24,1.686,2.15,.12);box(p,0x233b45,a,y,3.32,1.42,1.98,.11)
 box(p,edge,a,y,3.401,.057,1.96,.055);box(p,edge,a,y+.21,3.401,1.42,.058,.055)
 }
 box(p,0x42332f,0,1.46,3.4,1.62,2.63,.165)
 box(p,0x2f4d4b,0,3.17,3.75,7.94,.156,1.47).rotation.x=.18
 sign(p,['THE FOUNDRY','FINE GOODS','RAIL HOTEL','BAKERY','CLOCKS'][j%5],0,3.32,4.49,6.86,.86,'#283539','#ffdeb0')
 }
 blob(p,0,.42,0,12,10,.84)
 for(let i of [-2.5,2.5])obstacle(x+i,z,3.23,h+1)
}
function generate(k){
 terrain=k;routeRail=metrics.rail
 stops9=k==3&&routeRail?[[608,'Summit'],[742,'High pass'],[876,'Crest']]:routeRail?[[-635,'Elm Junction'],[0,'Mill Street'],[675,'East Wharf']]:[[-65,'Elm Junction'],[55,'Mill Street'],[177,'East Wharf']]
 seed=467;clear(out);obstacles=[]
 let planeGeo=new T.PlaneGeometry(routeRail?2250:650,650,routeRail?850:204,204);planeGeo.rotateX(-pi/2)
 let pos=planeGeo.attributes.position,cols=[],col=new T.Color()
 for(let i=0;i<pos.count;i++){
 let x=pos.getX(i),z=pos.getZ(i),y=height(x,z);pos.setY(i,y)
 col.setHex(k==2?0x6a7956:k==1?0x797358:0x83844a).multiplyScalar(.85+.12*sin(x*.23)*cos(z*.16)+rnd()*.18)
 if(k==2&&y>30)col.lerp(new T.Color(0x848078),.8)
 cols.push(col.r,col.g,col.b)
 }
 planeGeo.setAttribute('color',new T.Float32BufferAttribute(cols,3));planeGeo.computeVertexNormals();planeGeo.userData.disposable=true
 let land=mesh(out,planeGeo,mats.land??=patinate(new T.MeshLambertMaterial({vertexColors:true})));land.castShadow=false
 strip(out,0,9.5,k==1?0x84817a:0xa78958,.045)
 strip(out,0,8.43,mats['road'+k]??=pathTexture(k==1),.069)
 if(k==1)strip(out,0,15,0x736e62,.038)
 strip(out,-7.7,4,mats.stone10??=ballast10(),.097);wildgrass10(out)
 for(let d of sides)strip(out,-7.7+d*1.09,.166,steel,.229)
 let scenery=group(out),details=group(out)
 if(k==3)for(let j=1;j<=6;j++){
 let x=routeRail?-835+1410*j/6:-100+290*j/6
 let marker=group(scenery,x,height(x,0),routeRail?-10.25:-5.2)
 cyl(marker,iron,0,.96,0,.054,2)
 box(marker,black,0,1.82,0,1.27,.72,.084)
 sign(marker,'+'+j*(routeRail?4:7)+'%',0,1.82,.05,1.24,.69,'#352f25','#ffce74')
 }
 for(let i=routeRail?-1090:-295;i<(routeRail?1090:296);i++){
 let z=road(i)-7.7,y=height(i,z)
 let sleeper=box(scenery,0x594435,i,y+.13,z,.334,.1,3.152)
 sleeper.rotation.set(0,-Math.atan((road(i+1)-road(i-1))/2),Math.atan((height(i+1,z)-height(i-1,z))/2),'ZXY')
 if(i%18==0&&!stops9.some(([u])=>abs(u-i)<10)){
 let p=group(scenery,i,y,z-2.78);cyl(p,wood,0,3.04,0,.131,6.43,'y',8);box(p,wood,0,5.84,0,.125,.163,2.48)
 for(let a of sides){cyl(p,0x354444,0,6,a,.125,.33,'y',6)
 if(i<270){let prev=[i,y+6.15,z-2.78+a];for(let u=1;u<=4;u++){let x=i+u*4.5,n=[x,mix(y,height(i+18,road(i+18)),u/4)+6.15-.72*sin(pi*u/4),road(x)-10.48+a];rod(scenery,0x363330,prev,n,.02,4);prev=n}}}
 obstacle(i,z-2.78,.14,6.3)
 }
 }
 for(let i=0;i<48;i++){
 let a=i*tau/48,r=247+rnd()*47,h=k==2?65+rnd()*79:20+rnd()*45,x=cos(a)*r,z=sin(a)*r
 let m=group(scenery,x,-10,z);m.rotation.y=a
 cyl(m,k==2?0x657581:0x768c7c,0,h/2,0,49,h,'y',7,1)
 if(k==2)cyl(m,0xe8f2f1,0,h*.87+.45,0,13.81,h*.27,'y',7,.76)
 }
 for(let i=0;i<(routeRail?610:345);i++){let x=routeRail?rnd()*2050-1025:rnd()*480-240,z=road(x)+(rnd()>.5?1:-1)*((k==1?29:14)+rnd()**1.7*123)
 if(k==0&&abs(z)<40&&x%50<20)continue
 tree(scenery,x,z,.65+rnd()*1.36,k==2||rnd()<.16)}
 if(k==1){
 for(let d of sides)for(let j=routeRail?-65:0;j<(routeRail?101:35);j++){
 let x=j*11-184,z=road(x)+(d>0?10.4:-16.3)
 if(j<0&&j%3!=0||j>34&&j%3!=0||j%6==2||d<0&&stops9.some(([u])=>abs(u-x)<14))continue
 house(scenery,x,z,d,j+2*d+92,false)
 let q=group(scenery,x-3,0,road(x-3)+(d>0?5.52:-5.64))
 cyl(q,iron,0,1.71,0,.084,3.42,'y',8);cyl(q,iron,0,.38,0,.18,.87,'y',8,.107)
 cyl(q,lit,0,3.56,0,.24,.58,'y',6,.35);cyl(q,iron,0,3.97,0,.437,.32,'y',6,.05)
 if(j%4==0){cyl(scenery,0x954b39,x,7,z+d*5,1.13,16,'y',12,.668);cyl(scenery,0x57352e,x,15,z+d*5,.84,.72)}
 }
 }else{
 for(let i=routeRail?-59:-12;i<=(routeRail?59:12);i++){let x=i*17,z=road(x)+6
 for(let j=0;j<3;j++){let a=x+j*4.12,b=a+4.12,y=height(a,road(a)),h=height(b,road(b))
 box(scenery,0x785736,a,y+.64,road(a)+6,.168,1.32,.168)
 for(let t of [.55,1.11])rod(scenery,0xb08856,[a,y+t,road(a)+6],[b,h+t,road(b)+6],.077,5)}
 if(k==0&&abs(i%3)==1){house(scenery,x,16,1,i,true)
 let f=group(scenery,x+8,height(x+8,18),18)
 cyl(f,0xe6d6b2,0,4.54,0,2.14,9.3,'y',10,1.37);cyl(f,0x97372e,0,10.15,0,1.88,2.17,'y',10,.081)
 let rotor=group(f,0,8,-1.73);for(let j=0;j<4;j++){let q=group(rotor);q.rotation.z=j*pi*.5+.48;box(q,wood,0,2.42,0,.16,5.3,.16);box(q,0xfff4ce,.56,3.12,0,.97,3.78,.092)}
 obstacle(x+8,18,2.15,11)
 }}
 for(let j=0;j<3600;j++){
 let x=rnd()*407-204,z=road(x)+(rnd()>.5?1:-1)*(11+rnd()**2*46)
 let y=height(x,z)
 cyl(details,[0x97844f,0x636736,0x959d59,0xb5a377][j%4],x,y+.113,z,.151,.24+rnd()*.34,'y',3,0)
 }
 }
 stations9(scenery);batch(scenery,false);batch(details,false)
 worldSky=mesh(out,geo('sky',()=>new T.SphereGeometry(310,32,20)),mats.sky??=new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;
 float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec2 p){vec2 t=floor(p),a=fract(p);a=a*a*(3.-2.*a);
 return mix(mix(h(t),h(t+vec2(1.,0.)),a.x),mix(h(t+vec2(0.,1.)),h(t+vec2(1.)),a.x),a.y);}
 void main(){
 vec3 d=normalize(v);float s=max(0.,dot(d,normalize(vec3(-.6,.52,.42))));
 vec3 sky=mix(vec3(.78,.867,.88),vec3(.105,.33,.55),pow(max(0.,d.y),.53));
 if(d.y>.008){
 vec2 p=(d.xz/(d.y+.13)+vec2(1.1,3.6))*1.67;
 float l=0.,a=.51;for(int j=0;j<5;j++){l+=noise(p)*a;p=mat2(1.77,1.1,-1.1,1.77)*p;a*=.5;}
 sky=mix(sky,mix(vec3(.94,.936,.89),vec3(.66,.69,.75),smoothstep(.51,.86,l)),smoothstep(.43,.68,l)*smoothstep(.0,.155,d.y));
 }
 gl_FragColor=vec4(sky+vec3(.28,.19,.08)*pow(s,12.)+vec3(1.,.85,.5)*pow(s,530.),1.);}`
 }));worldSky.castShadow=false
 shadow=blob(out,0,.16,0,7.8,3.6,.77)
}
function gradePoster(k){
 return canvas(560,280,c=>{c.fillStyle='#162630';c.fillRect(0,0,560,280);c.strokeStyle='#40505b'
 for(let i=0;i<560;i+=28){c.strokeRect(i,0,1,280);c.strokeRect(0,i,560,1)}
 c.beginPath();for(let i=0;i<560;i++)c.lineTo(i,k==3?241-207*(i/560)**2:223-127*(i%140/140)**2)
 c.strokeStyle='#ffcc89';c.lineWidth=5;c.stroke();c.fillStyle='#fff';c.font='22px monospace';c.fillText(k==3?'GRADE TEST':'RAMP TEST',28,44)}).toDataURL()
}
function poster(k){if(k>=3)return gradePoster(k);return ["data:image/jpeg;base64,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", "data:image/jpeg;base64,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", "data:image/jpeg;base64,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"][k]}
function coursePicker(){
 panels()
 if(!run&&engines()>1){
 let missing=helpers.find(h=>!h.metrics.rail||h.metrics.needs.length)
 if(metrics.rail&&!metrics.needs.length&&missing)selectUnit(missing.design.edit)
 if(!metrics.rail||metrics.needs.length)family=1
 else if(design.edit)selectUnit(0)
 }
 if(!run&&(metrics.needs.length||engines()>1&&!metrics.rail)){
 let todo=guide()
 if(engines()>1)for(let t of todo){
 if(t.label=='Fit two compatible axles')t.ids=['rail']
 if(t.label=='Transmission')t.ids=['coupling']
 }
 if(engines()>1&&!metrics.rail&&!todo.some(t=>t.label=='Fit two compatible axles'))todo.unshift({label:'Rail axles required on every engine',ids:['rail']})
 for(let t of todo)t.ids.sort((a,b)=>priority(b)-priority(a))
 dialog('Assembly checklist'+(engines()>1?' · Engine '+((design.edit||0)+1):''),'<p>Choose a component below to preview it. Each row shows one missing connection or assembly.</p>'+todo.map(t=>'<div class="step"><b>'+t.label+'</b><div>'+t.ids.map(id=>'<button class="tool choice" data-part="'+id+'">'+parts[id].title+'</button>').join('')+'</div></div>').join('')+'<p>For rail travel, fit rail wheels. For flight, fit wings. Switch transmission and running gear to match.</p>')
 $$('.choice').forEach(b=>b.onclick=()=>{close();place(b.dataset.part)})
  return
 }
 dialog('Choose a test ground','<p>'+(metrics.air?'Flight mode · Hold W to build speed. Use ↑ and ↓ to climb and descend.':metrics.rail?'Scheduled rail service · W forward, S reverse, Space brakes. J shovels coal. Stop at each platform and use F to depart. M services a stopped engine. Fit an enclosed cab and press 5. Drag the controls up or down. Open the door and click Shovel coal. 8 launches the drone. 9 opens the moving cutaway.':'Road mode · Drive with W and S, steer with A and D, brake with Space.')+'</p><div class="grid">'+areas.map(([n,t],i)=>'<button class="tile"><img src="'+poster(i)+'"><b>'+n+'</b><small>'+t+'</small></button>').join('')+'</div><p>Explore freely. Return to the workshop at any time to adjust your build.</p>')
 $$('.tile').forEach((b,i)=>b.onclick=()=>start(i))
}
function flush(){for(let o of clouds){scene.remove(o.obj);o.obj.material.dispose()}clouds.length=0}
function start(k){
 panels();document.body.classList.add('riding');close();flush();change();keys.clear()
 if(!out.children.length||k!=terrain||metrics.rail!=routeRail)generate(k)
 out.visible=true;shop.visible=false;lighting(false);cam.clearViewOffset();cam.near=.15;cam.fov=55;cam.updateProjectionMatrix()
 $('#inspect').hidden=$('#workshop').hidden=$('#history').hidden=true;$('#drive').hidden=false
 $('#plans').innerHTML=icon('flag')+' Terrain';$('#test').innerHTML=icon('back')+' Workshop'
 resetRun();resize();sound(195,.41,.056,'triangle',360)
 let bindings=metrics.rail?[]:[['KeyA','◀'],['KeyD','▶']]
 if(metrics.air)bindings.push(['ArrowUp','↑'],['ArrowDown','↓'])
 bindings.push(['',''],['KeyR','↻'],['Space','■'],['KeyS','−'],['KeyW','+'])
 $('#touch').innerHTML=bindings.map(([a,i])=>a?'<button data-key="'+a+'">'+i+'</button>':'<div class="spacer"></div>').join('')
 $$('#touch button').forEach(b=>{
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(b.dataset.key)}
 b.onlostpointercapture=()=>keys.delete(b.dataset.key)
 })
 $('#drivehelp').innerHTML='<span><kbd>W</kbd><kbd>S</kbd> Drive</span>'+(metrics.rail?'': '<span><kbd>A</kbd><kbd>D</kbd> Steer</span>')+(metrics.air?'<span><kbd>↑</kbd><kbd>↓</kbd> Pitch</span>':'')+'<span><kbd>Space</kbd> Brake</span><span><kbd>C</kbd> View</span><span><kbd>R</kbd> Reset</span>'
 toast(areas[k][0]+'  ·  '+(metrics.air?'W to lift off · ↑ ↓ pitch':metrics.rail?'W / S on rails':'WASD to drive')+'  ·  1–9 views · 5 cab · F station')
}
function resetRun(){
 $("#scoop10").hidden=true
 let x=metrics.rail?-883:metrics.air&&terrain!=2?-201:terrain==2?-98:-123,z=road(x)-(metrics.rail?7.7:0),y=height(x,z)+(metrics.rail?.23:.092)
 let yaw=-Math.atan((road(x+1)-road(x-1))/2)
 run={x,y,z,yaw,speed:0,roll:0,pitch:0,a:.57,e:.293,zoom:1,alt:0,vy:0,pressure:1,beat:0,view:0,steer:0}
 vehicle.position.set(x,y,z);vehicle.rotation.set(0,yaw,0,'YXZ');flush();run.train=manifest();run.payload=run.train.reduce((a,o)=>a+loaded(o),0)
 run.handle=vehicle.getObjectByName('wheelHandle');run.steamDial=vehicle.getObjectByName('steamNeedle');run.speedDial=vehicle.getObjectByName('speedNeedle')
 startPhysics();couple();mode10();cabSetup(run);
 for(let h of helpers){
 let r=h.fire={pressure:1,cut:.78,draft:.85,bed:1.3}
 withPlant(h,()=>initPlant(r))
 }$("#duty10").hidden=!metrics.rail;run.handle10=vehicle.getObjectByName("regulator10")
 if(!metrics.rail&&run.train.length){run.view=1;run.a=1.25;roadTow(0)}
 if(metrics.rail){
 let n=cars().filter(k=>k=='tender').length
 run.plant.water+=450*n;if(has('coal'))run.plant.fuel+=180*n
 if(wagons.children.length){run.view=1;run.a=1.25;run.e=.23}
 tow(0)
 }
}
function leave(){
 $('#cut10').hidden=true
 cam.up.set(0,1,0)
 parkKey="";clearStock();hornSource?.stop();telemetry=false;$('#telemetry').hidden=true;
 document.body.classList.remove('riding');
 close();keys.clear();run=null;shop.visible=true;out.visible=false;lighting(true);flush()
 vehicle.position.set(0,0,0);vehicle.rotation.set(0,0,0);$('#inspect').hidden=$('#workshop').hidden=$('#history').hidden=false;$('#drive').hidden=true
 $('#plans').innerHTML=icon('book')+' Blueprints';$('#test').innerHTML=icon('flag')+' Test drive'
 change();resize();home();$('#toast').hidden=true
}
$('#plans').onclick=()=>run?coursePicker():plans()
$('#test').onclick=()=>run?leave():coursePicker()
const down=(...codes)=>codes.some(c=>keys.has(c))?1:0
// SI units. Inertia and center of mass are assembled from the fitted modules.
// Positive X runs toward the front and positive Z toward the right wheels.
const cv3=v=>new C.Vec3(v.x,v.y,v.z),tv=v=>V(v.x,v.y,v.z)
function physicalLayout(){
 let pieces=[{kg:frameMass(),c:V(0,base-.17,0),d:V(6.1,.34,1.74),slot:'frame'}],center=V(),bounds=new T.Box3()
 for(let [i,g] of models.entries()){
 let b=new T.Box3().setFromObject(g,true),c=b.getCenter(V()),d=b.getSize(V()),a=design.items[i]
 if(slot(a)=='axle'){c.set(a.i*.84,g.position.y,0);d.set(1.15,.91,2.21)}
 if(slot(a)=='prop')c.copy(g.position)
 pieces.push({kg:parts[a.id].mass+fitMass(a),c,d,slot:slot(a)})
 }
 for(let p of pieces)center.addScaledVector(p.c,p.kg/metrics.mass)
 let inertia=V()
 for(let {kg,c,d} of pieces){
 let v=c.clone().sub(center)
 for(let [a,b,k] of [['x','y','z'],['y','x','z'],['z','x','y']])inertia[a]+=kg*((d[b]**2+d[k]**2)/12+v[b]**2+v[k]**2)
 }
 return {pieces,center,inertia}
}
let phys=null,worldTerrain=-1,terrainShape
function roadSurface(x,z){
 let dist=abs(z-road(x)),off=clamp((dist-4.18)*2,0,1)
 let roughness=off*(.036*sin(x*2.36+z)*cos(z*1.8)+.051*sin(x*.985-z*.43))
 return height(x,z)+.077-off*.065+roughness+(terrain==1?.006:.003)*sin(6.3*x+z*2)
}
// Reduced-order steam plant. Heat duty and enthalpy in kJ/s and kJ/kg.
// Hot start, automatic feed and stoking for an open-ended sandbox.
function initPlant(r=run,bench=false){
 let m=metrics
 r.rpm=0;r.cutoff=.78;r.firing=.23;r.flow=0;r.waterUsed=0;r.fuelUsed=0;r.kW=0;r.heat=0;r.temp=188
 r.plant={water:has('flask')?22:has('drums')?125:65,fuel:(has('grate')?0:has('gas')*28)+(has('nozzle')?0:has('coal')*85),capacity:(has('flash')?.44:has('vertical')?.65:1)+has('tank')*.36,nominal:(m.hp||97)*.7457,coal:!has('gas')||!!has('grate'),recov:1-(has('condenser')?.19:1)*(has('ejector')?.64:1),fly:has('fly'),gear:m.rail?1:ratio()}
}
function plant(dt,demand,speed,r=run){
 let p=r.plant,m=metrics,v=abs(speed)
 let test=r.manual
 if(r.waterUsed>=p.water||r.fuelUsed>=p.fuel){
 r.relief=0;r.firing=0;r.heat=0;r.temp=100+88*r.pressure
 if(!r.empty)toast('Supply exhausted · R to reset')
 r.empty=true;r.admission=0;r.kW=0;r.flow=0;r.pressure=max(0,r.pressure-dt*.15);return {power:0,maxPull:0}
 }
 let load=abs(demand);r.admission=load
 let rev=test?r.rpm:m.air?65+load*(422+min(84,v*2.6)):v/phys.conf.radius*p.gear*60/tau
 r.rpm=!test&&m.air?mix(r.rpm,rev,1-exp(-dt*(p.fly?2.5:4.5))):rev
 r.cutoff=test?test.timing:m.rail?clamp(r.cut-(has('cutoff')?.1:0),.14,.89):clamp((has('cutoff')?.65:.79)-r.rpm*.00091,.26,.79)
 let exhaust=p.recov?.081:.119,pressure=1.16*r.pressure+.101,ratio=(pressure-exhaust)/1.142
 let indicated=p.nominal*ratio*(has('ram')?.98:1)*(has('blower')?.97:1)*(has('muffler')?.96:1)*(p.coal&&has('dual')&&has('gas')?.65:1)
 let torqueCurve=r.cutoff*(1-Math.log(r.cutoff))/.956
 let phase=(r.crank??0)+dt*r.rpm*tau/60;r.crank=phase%tau
 let pulse=(abs(sin(phase))+abs(cos(phase)))*pi/4
 let boost=m.rail&&has('boosterMotor')?clamp((5-v)/2,0,1):0
 let maxPull=test?0:estimatedPull(p.nominal)*(fitted('wide')?1.16:fitted('slim')?.88:1)*(1+.25*boost)*(has('lowgear')?1.29:1)*(has('mine')?1.36:has('express')?.77:has('eco')?.8:1)*ratio*(m.rail?1:p.gear/2.1)*torqueCurve*(p.fly?1:.8+.2*pulse)
 let power=test?indicated*torqueCurve*min(1,r.rpm/260)*(.22+.78*test.load):m.air?indicated*min(1,r.rpm/416):min(indicated,maxPull*v*.001/.82)
 r.kW=max(0,power*load)
 let workPerKg=(215+35*min(1,r.rpm/310)+27*p.recov)*clamp(r.pressure,.5,1)
 let out=(r.kW/workPerKg+.0032+load*.0055)*(has('superheat')?.84:1)*(has('injector')?1.06:1)*(has('cutoff')?.92:1)*(has('compound')?.83:1)
 out*=has('mine')?1.13:has('eco')?.77:1
 if(m.rail&&!test)out*=.68+.49*r.cutoff
 if(has('bleed'))out*=.88
 out*=(fitted('wide')?1.12:fitted('slim')?.91:1)*(fitted('early')?.88:fitted('late')?1.07:1)*(fitted('bronze')?.96:1)*(1+.18*boost)
 if(test)out*=.52+.83*r.cutoff
 r.flow=out
 let maxHeat=p.nominal*10.68,request=clamp(load*.83+(1-r.pressure)*3.35+.058,.052,1)
 r.firing=mix(r.firing,test?test.fire:min(request,r.fireLimit??1),1-exp(-dt/(p.coal?4.6:1.75)))
 let heat=maxHeat*r.firing*(has('blower')?1.15:has('scoop')?1+.007*v:1),loss=(has('lag2')?.36:has('wrap')?.5:1)*maxHeat*(.037+.009*r.pressure),enthalpy=(steamValue(r.pressure,1)-84-p.recov*272)*(has('preheat')?.88:1)*(has('exhaustcoil')?.91:1)
 if(has('dual')&&r.fuelUsed>=28*has('gas'))p.coal=true
 if(!test&&m.rail)heat*=(.09+1.1*r.draft)*(r.door?.81:1)
 if(!test&&m.rail&&p.coal){
 heat*=clamp(r.bed/.47,0,1)
 let ash=min(r.bed,dt*.006)
 r.bed=max(0,r.bed-dt*heat/19400-ash)
 r.fuelUsed+=ash
 }
 if(fitted('dense'))heat*=1.09
 if(fitted('lagged'))loss*=.75
 let net=heat-loss-out*enthalpy
 let predicted=r.pressure+net*dt/(p.capacity*p.nominal*174*(fitted('thick')?1.22:1))
 r.relief=predicted>1?max(0,net/2670):0
 r.waterUsed+=r.relief*dt
 r.heat=heat;r.pressure=clamp(predicted,.016,1)
 r.waterUsed+=dt*out*(1-p.recov);r.fuelUsed+=dt*heat/(p.coal?19400:32500)
 r.temp=steamValue(r.pressure,0)
 return {power:max(0,power)*1000,maxPull}
}
function estimatedPull(kW){return min(6500,4850*(kW/59)**.56)+has('tank')*385}
function instruments(){
 const r=run
 if(!r||!telemetry)return
 let form=[...helpers.map((h,i)=>['Engine '+(i+2),Math.round(h.fire.kW)+' kW · '+(11.6*h.fire.pressure).toFixed(1)+' bar']),['Water left',max(0,r.plant.water-r.waterUsed).toFixed(1)+' kg'],['Fuel left',max(0,r.plant.fuel-r.fuelUsed).toFixed(2)+' kg'],['Steam pressure',(r.pressure*11.6).toFixed(has('dial')?3:1)+' bar(g)'],['Saturation',r.temp.toFixed(1)+' °C'],['Shaft speed',Math.round(r.rpm)+' rpm'],['Shaft power',r.kW.toFixed(1)+' kW'],['Steam flow',r.flow.toFixed(3)+' kg/s'],['Steam cutoff',Math.round(r.cutoff*100)+'%'],['Firing rate',Math.round(r.firing*100)+'%'],['Makeup water',r.waterUsed.toFixed(2)+' kg'],[r.plant.coal?'Coal used':'Gasoline used',r.fuelUsed.toFixed(2)+' kg'],['Wheel contact',r.contacts+' / '+phys.wheels.length],['Pitch',(r.pitch*180/pi).toFixed(1)+'°'],['Roll',(r.roll*180/pi).toFixed(1)+'°']]
 $('#telemetry').innerHTML='<div class="eyebrow">Live instruments</div>'+form.map(([a,b])=>'<div>'+a+'<b>'+b+'</b></div>').join('')
}
let telemetry=false

function startPhysics(){
 initPlant()
 let {center,inertia,pieces}=physicalLayout(),r=run
 let world=new C.World({gravity:new C.Vec3(0,-9.80665,0)})
 world.broadphase=new C.SAPBroadphase(world);world.solver.iterations=13
 world.defaultContactMaterial.friction=.54;world.defaultContactMaterial.restitution=.095
 if(worldTerrain!=terrain&&!metrics.rail){
 let arr=[];for(let i=0;i<=560;i++){let row=[];for(let j=0;j<=560;j++)row.push(roadSurface(i-280,280-j));arr.push(row)}
 terrainShape=new C.Heightfield(arr,{elementSize:1});worldTerrain=terrain
 }
 if(!metrics.rail){
 let floor=new C.Body({mass:0,shape:terrainShape,position:new C.Vec3(-280,0,280)})
 floor.quaternion.setFromEuler(-pi/2,0,0);world.addBody(floor)
 for(let o of obstacles){
 let y=height(o.x,o.z),h=o.h-y
 let obj=new C.Body({mass:0,shape:new C.Box(new C.Vec3(o.r,h/2,o.r)),position:new C.Vec3(o.x,y+h/2,o.z)})
 world.addBody(obj)
 }
 }
 let body=new C.Body({mass:metrics.mass,angularDamping:.087,linearDamping:.002,allowSleep:false})
 for(let {c,d,slot:s} of pieces){
 if(!['frame','deck','top','wing','prop','tail'].includes(s))continue
 let half=d.clone().multiplyScalar(.47)
 if(s=='wing')half.y=.084
 if(s=='prop')half.set(.15,.2,.2)
 if(s=='wing'||s=='prop')c.y=s=='wing'?base+1.05:base+.61
 body.addShape(new C.Box(cv3(half)),cv3(c.clone().sub(center)))
 }
 for(let [i,a] of design.items.entries())if(slot(a)=='axle'){
 let radius=models[i].position.y
 for(let d of sides)body.addShape(new C.Sphere(radius*.79),cv3(V(a.i*.84,radius,1.09*d).sub(center)))
 }
 body.inertia.copy(inertia);body.invInertia.set(1/inertia.x,1/inertia.y,1/inertia.z)
 let pitch=Math.atan((height(r.x+1.6,r.z)-height(r.x-1.6,r.z))*cos(r.yaw)/3.2)
 let roll=-Math.atan((height(r.x+1.6,r.z)-height(r.x-1.6,r.z))*sin(r.yaw)/3.2)
 body.quaternion.setFromEuler(roll,r.yaw,pitch,'YXZ');body.updateInertiaWorld(true)
 body.position.copy(cv3(center.clone().applyQuaternion(body.quaternion).add(V(r.x,r.y+.105,r.z))))
 world.addBody(body)
 let wheels=[],front=max(...at('axle').map(a=>a.i)),rear=min(...at('axle').map(a=>a.i))
 for(let [i,a] of design.items.entries())if(slot(a)=='axle'){
 let g=models[i]
 for(let wheel of g.children.filter(o=>o.isGroup)){
 let rad=wheel.children[0].userData.radius
 wheels.push({wheel,rad,k:springRate(a.i),sprung:by('spring').some(o=>o.i==a.i),disc:by('brake').some(o=>o.i==a.i),p:V(a.i*.84,rad,wheel.position.z).sub(center),front:a.i==front,back:a.i==rear,side:Math.sign(wheel.position.z),tire:a.id=='tyre',omega:0,stroke:0,angle:0})
 }}
 let conf={radius:wheels.find(w=>w.back)?.rad||.83,springK:springRate(),profile:at('top').length+has('cab')+has('bed'),springs:has('spring'),brakes:has('brake'),tank:has('tank'),condenser:has('condenser'),tail:has('tail'),wings:has('wing'),nails:has('nails'),screws:has('screw'),brace:has('brace'),fan:has('jet')}
 let last=-1
 body.addEventListener('collide',e=>{if(now-last>.4&&abs(e.contact.getImpactVelocityAlongNormal())>1.4){last=now;sound(88,.26,.11,'triangle',26)}})
 phys={world,body,wheels,center,inertia,conf,acc:0}
 vehicle.children.filter(o=>o.isMesh&&o.material.transparent).forEach(o=>o.visible=false)
 if(metrics.rail)return
 for(let i=0;i<55;i++)rigidStep(1/120,true)
}
function rigidStep(dt,settle=false){
 let r=run,m=metrics,{world,body:b,wheels,conf:f,inertia,center}=phys,q=b.quaternion
 let X=V(1,0,0).applyQuaternion(q),Y=V(0,1,0).applyQuaternion(q),Z=V(0,0,1).applyQuaternion(q)
 let vel=tv(b.velocity),omega=tv(b.angularVelocity),pos=tv(b.position),v=vel.dot(X),mass=m.mass
 const force=(fv,p)=>b.applyForce(cv3(fv),p?cv3(p):undefined)
 const torque=(axis,t)=>{b.torque.x+=axis.x*t;b.torque.y+=axis.y*t;b.torque.z+=axis.z*t}
 let throttle=settle?0:down('KeyW',...(m.air?[]:['ArrowUp']))-down('KeyS',...(m.air?[]:['ArrowDown']))
 let brake=settle||down('Space')||throttle*v<-.35
 if(brake)throttle=0
 let turn=settle?0:down('KeyA','ArrowLeft')-down('KeyD','ArrowRight')
 r.steer=mix(r.steer,turn,1-exp(-dt*((has('worm')?3.25:5.6)+f.screws*.4)))
 let wheelbase=m.span*.84
 let towRatio=mass/(mass+r.payload),auxBrake=r.payload&&brake?r.train.reduce((t,o)=>t+(o.brake?loaded(o):0),0)/r.payload:0
 let angle=r.steer*sqrt(towRatio)*(has('worm')?.82:1)*(has('locker')?.9:1)*min(.49,Math.atan(wheelbase*(f.screws?5.9:5.15)/(v*v+2)))
 let airSpeed=vel.length(),rho=1.225*exp(-max(0,pos.y)/8500)
 let governing=clamp((m.top*(throttle<0?.41:1)-abs(v))/2.65,0,1)
 let demand=throttle*governing*(r.limit??1),{power,maxPull}=plant(dt,demand,v)
 let drive=demand*min(maxPull,power*.82/max(.02,abs(v)))
 if(abs(v)<.1)drive=demand*maxPull
 let dampingBoost=.13*min(1,has('shock'))
 let contacts=0,compression=0
 for(let w of wheels){
 let k=w.k,damp=2*sqrt(k*mass/wheels.length)*((w.sprung?.74:.54)+dampingBoost),sag=mass*9.80665/(k*wheels.length)
 let arm=w.p.clone().applyQuaternion(q),hub=pos.clone().add(arm),x=hub.x,z=hub.z
 let ground=roadSurface(x,z),normal=V((roadSurface(x-.18,z)-roadSurface(x+.18,z))/.36,1,(roadSurface(x,z-.18)-roadSurface(x,z+.18))/.36).normalize()
 let gap=(hub.y-ground)*normal.y-w.rad,travel=(sag-gap)/max(.52,normal.dot(Y))
 w.stroke=clamp(travel-sag,-sag,.21);let load=0
 let steer=w.front?Math.atan2(wheelbase*sin(angle),wheelbase*cos(angle)+w.side*1.09*sin(angle)):0
 let fwd=X.clone().multiplyScalar(cos(steer)).addScaledVector(Z,-sin(steer)).projectOnPlane(normal).normalize()
 let side=fwd.clone().cross(normal).normalize()
 let lever=arm.addScaledVector(normal,-w.rad+max(0,-gap)),contactV=vel.clone().add(omega.clone().cross(lever))
 let u=contactV.dot(fwd),lat=contactV.dot(side)
 if(travel>0&&Y.dot(normal)>.31){
 let normalSpeed=contactV.dot(normal)
 load=clamp(k*travel-damp*normalSpeed+max(0,travel-sag-.16)*k*4,0,mass*9.81*1.72)
 if(load>0){contacts++;compression+=load
 let rough=abs(z-road(x))>4.5,mu=rough?(w.tire?.76:.43)*(has('locker')?1.23:1):terrain==1?.73:.84
 let rolling=rough?(w.tire?.028:.067):.015
 let fx=(m.air?0:drive/wheels.length)-load*rolling*Math.tanh(u/.24)
 if(brake)fx-=clamp(u*mass/wheels.length/(dt*1.8),-load*(w.disc?.83:.52),load*(w.disc?.83:.52))
 let fy=-lat*load*(w.back?12.7:10.1)/max(3.4,abs(u))
 let limit=mu*load
 fy=limit*Math.tanh(fy/limit)
 let longitudinal=sqrt(max(0,limit*limit-fy*fy));fx=clamp(fx,-longitudinal,longitudinal)
 if(r.payload){fx=fx*towRatio-load*(1-towRatio)*(.022*Math.tanh(u/.4)+(brake?(.075+.37*auxBrake)*Math.tanh(u/.3):0))}
 force(normal.clone().multiplyScalar(load).addScaledVector(fwd,fx).addScaledVector(side,fy),lever)
 w.omega=mix(w.omega,brake&&abs(u)<.25?0:u/w.rad,1-exp(-dt*46))
 }}
 if(!load)w.omega*=exp(-dt*(brake?6:.22))
 w.angle-=w.omega*dt;w.wheel.rotation.y=(w.side<0?pi:0)+steer;w.wheel.position.y=w.stroke
 w.wheel.children[0].rotation.z=w.angle*w.side
 }
 r.contacts=contacts
 if(!settle&&Y.y<.3&&!r.tipped){r.tipped=true;toast('Overturned · Press R to reset')}
 if(f.brace||f.nails)torque(X,-omega.dot(X)*inertia.x*(.34*f.brace+.16*f.nails))
 let dynamic=.5*rho*airSpeed**2
 let dragArea=1.04+.21*(piecesHigh())+(m.air?.24:0)
 if(m.air){
 let s=17.9*f.wings,alpha=Math.atan2(-vel.dot(Y),max(1,v)),aoa=alpha+.17+(has('flap')?.057*clamp(3-v/12,0,1):0)
 let stall=clamp((abs(aoa)-(has('slats')?.39:.32))/.38,0,1),cl=clamp(5.25*aoa,-1.3,1.63)*(1-.81*stall)
 let lift=.5*rho*max(v,0)**2*s*cl
 let dir=Z.clone().cross(vel).normalize()
 let pitchKey=down('ArrowUp')-down('ArrowDown')
 let thrust=r.empty?0:demand*min(f.fan?5900:4450,power*(f.fan?.86:.79)/max(9,abs(v)))
 force(X.clone().multiplyScalar(thrust))
 force(dir.multiplyScalar(lift))
 dragArea+=.146*has('wire')+.28*has('flap')+s*(.025+.051*cl*cl+.51*stall)
 // Assisted elevator and rudder. Authority depends on airspeed.
 let authority=clamp(v/22,0,1)**2,ascent=clamp((v-17)*.024,0,.132)
 let pathAngle=Math.atan2(vel.y,max(6,v))
 let pitchTarget=clamp(ascent+pitchKey*.165+(contacts?0:clamp(-vel.y*.024,-.136,.136)), -.31, min(.28,pathAngle+.119))
 let pitch=Math.asin(clamp(X.y,-1,1)),roll=Math.atan2(-Z.y,Y.y)
 let bank=-r.steer*.51*(contacts?0:1)
 torque(Z,authority*inertia.z*((pitchTarget-pitch)*(f.tail?13:8)-omega.dot(Z)*5.6))
 torque(X,authority*inertia.x*((bank-roll)*(has('aileron')?13:9)-omega.dot(X)*(has('wire')?6:4.9)))
 torque(Y,authority*inertia.y*((r.steer*(has('rudder')?.42:.32)-omega.dot(Y))*2.9-vel.dot(Z)*.175)*(f.tail?1:.63))
 force(Z.clone().multiplyScalar(-vel.dot(Z)*mass*.73*authority))
 }
 force(vel.clone().normalize().multiplyScalar(-dynamic*dragArea))
 world.step(dt)
 let bp=tv(b.position).sub(center.clone().applyQuaternion(b.quaternion))
 r.x=bp.x;r.y=bp.y;r.z=bp.z;r.yaw=Math.atan2(-X.z,X.x);r.speed=v;r.vy=b.velocity.y
 r.alt=max(0,r.y-roadSurface(r.x,r.z));r.pitch=Math.asin(clamp(X.y,-1,1));r.roll=Math.atan2(-Z.y,Y.y)
 if(!settle&&(abs(r.x)>245||abs(r.z)>233)){
 let x=r.x,z=r.z,dx=abs(x)>245?-Math.sign(x)*489:0
 let dz=abs(z)>233?-Math.sign(z)*465:dx?road(x+dx)-road(x):0
 let dy=roadSurface(x+dx,z+dz)-roadSurface(x,z)
 b.position.x+=dx;b.position.z+=dz;b.position.y+=dy
 r.x+=dx;r.z+=dz;r.y+=dy;flush()
 }
 if(!settle&&(r.y< -45||!Number.isFinite(r.y))){resetRun();toast('Returned to the starting position')}
}
function piecesHigh(){return phys.conf.profile}
function withPlant(h,fn){
 const d=design,m=metrics
 try{design=h.design;metrics=h.metrics;return fn()}finally{design=d;metrics=m}
}
function drawbar(r,dt,dir,v){
 let demand=r.pressure<.06?0:dir*clamp((metrics.top-abs(v))/2,0,1)
 let motor=plant(dt,demand,v,r)
 let grip=(has('sander')?.36:has('mine')?.31:.24)*metrics.mass*9.81
 return demand*min(grip,motor.maxPull,motor.power*.88/max(.001,abs(v))||motor.maxPull)
}
function railStep(dt){
 let r=run,m=metrics,dir=down('KeyW','ArrowUp')-down('KeyS','ArrowDown'),brake=down('Space')
 if(dir||brake)r.reg=0;else dir=r.reg*(r.reverse?-1:1)
 let dz=(road(r.x+1)-road(r.x-1))*.5
 let dy=(height(r.x+1,r.z)-height(r.x-1,r.z))*.5
 let slope=Math.atan(dy/sqrt(1+dz*dz)),v=r.speed
 
 let total=fleetMass()+haul(),towed=cars(),braked=r.train.reduce((n,o)=>n+(trainBrakes(o)?loaded(o):0),0)
 let gravity=m.mass*sin(slope),xx=r.x
 for(let h of helpers){
 xx-=6.14*cos(slope)
 let z=road(xx)-7.7
 gravity+=h.metrics.mass*sin(Math.atan((height(xx+1,z)-height(xx-1,z))*.5))
 }
 for(let o of r.train){
 let grad=(road(xx+1)-road(xx-1))/2
 xx-=6.15/sqrt(1+grad*grad)
 let zz=road(xx)-7.7
 gravity+=loaded(o)*sin(Math.atan((height(xx+1,zz)-height(xx-1,zz))*.5/sqrt(1+grad*grad)))
 }
 let brakePower=railDuty(dt,r,total,braked,slope)
 brake=brake||r.assist||r.held||r.service>0||!!r.broken
 if(brake)r.reg=0
 let command=brake?0:dir*(r.limit??1)
 let force=drawbar(r,dt,command,v)
 for(let h of helpers){
 let f=h.fire
 if(f.plant.coal)f.bed=min(1.3,max(0,f.plant.fuel-f.fuelUsed))
 f.cut=r.cut
 force+=withPlant(h,()=>drawbar(f,dt,command,v))
 }
 r.pull=force
 v+=dt*((brake?0:force)/total-9.81*gravity/total-.0012*v*abs(v)*m.mass/total)
 let resistance=brake?max(brakePower,(r.broken||r.assist)?1.82:0):.035*(1-.25*(metrics.oil+helpers.reduce((n,h)=>n+h.metrics.oil,0))/total)+1.85*r.brakeLever
 v-=clamp(v,-dt*resistance,dt*resistance);if(r.held||r.service>0||brake&&abs(v)<.06)v=0;r.speed=v
 r.x+=dt*v/sqrt(1+dz*dz+dy*dy)
 if((r.x-next10()[0])*r.dir>=0){r.x=next10()[0];r.speed=0}
 if(r.x< -950||r.x>950){r.x=clamp(r.x,-950,950);r.speed=0}
 r.contacts=phys.wheels.length;r.z=road(r.x)-7.7;r.y=height(r.x,r.z)+.245;r.yaw=-Math.atan(dz);r.pitch=slope;r.roll=0
}
function simulate(dt){
 let step=1/120;phys.acc+=min(dt,.24)
 while(phys.acc+1e-10>=step){phys.acc-=step;if(metrics.rail)railStep(step);else rigidStep(step)}
}
function drive(dt){
 simulate(dt);let r=run;if(metrics.rail)tow(dt);else if(r.train.length)roadTow(dt)
 vehicle.position.set(r.x,r.y,r.z);if(metrics.rail)vehicle.rotation.set(r.roll,r.yaw,r.pitch,'YXZ');else vehicle.quaternion.copy(phys.body.quaternion)
 shadow.position.set(r.x,r.y-r.alt+.032,r.z);shadow.rotation.set(-pi/2,0,r.yaw);shadow.visible=r.alt<.38
 sun.position.copy(vehicle.position).add(V(-9,19,8));sun.target.position.copy(vehicle.position)
 if(!drag&&r.view==0&&abs(r.speed)>.6)r.a*=exp(-dt*2)
 let a=r.yaw+r.a,dist=(metrics.air?13.7:10.53)*r.zoom*max(1,1.27/cam.aspect)
 let look=vehicle.position.clone().add(V(cos(r.yaw)*.82,1.31,-sin(r.yaw)*.82))
 if(wagons.children.length&&r.view!=3){
 let n=wagons.children.length
 if([0,1,5].includes(r.view)){
 let tail=wagons.children.at(-1).position
 look.lerp(tail,.5);look.y+=.74
 dist*=1+.45*n
 if(r.view==0)r.e=max(r.e,.36)
 }
 }
 cam.position.set(look.x-dist*cos(a)*cos(r.e),look.y+dist*sin(r.e),look.z+dist*sin(a)*cos(r.e))
 cam.position.y=max(cam.position.y,height(cam.position.x,cam.position.z)+1.3)
 if(r.view!=3){
 let off=cam.position.clone().sub(look),limit=1
 for(let o of obstacles){
 let dx=o.x-look.x,dz=o.z-look.z,u=clamp((dx*off.x+dz*off.z)/max(.001,off.x**2+off.z**2),0,1)
 if(u>.2&&look.y+off.y*u<o.h+.65&&(dx-u*off.x)**2+(dz-u*off.z)**2<(o.r+1.05)**2)limit=min(limit,max(.43,u-(o.r+1)/dist))
 }
 cam.position.copy(look).addScaledVector(off,limit)
 }
 cam.up.set(0,1,0);cam.near=.15;cam.fov=55;cam.updateProjectionMatrix()
 if(r.view==8)cutCamera(r,look)
 if(r.view==7)drone10(r,look)
 if(r.view==4)cab9(r,look)
 if(r.view==6){
 let tail=wagons.children.at(-1)||vehicle
 look.copy(tail.position);look.y+=1.5
 cam.position.copy(look).add(V(-9*cos(a)*cos(r.e),9*sin(r.e),9*sin(a)*cos(r.e)).multiplyScalar(r.zoom))
 }
 if(r.handle10)r.handle10.rotation.x=.51-max(r.reg,r.admission||0)*.93
 if(r.handle&&!metrics.rail)r.handle.rotation.y=r.steer*1.7
 if(r.steamDial){r.steamDial.rotation.z=2.1-4.2*r.pressure*11.6/12;r.speedDial.rotation.z=2.1-4.2*min(1,abs(r.speed)/33)}
 if(r.view==3){
 cam.fov=clamp(62*r.zoom,38,100);cam.updateProjectionMatrix()
 cam.position.copy(vehicle.localToWorld(V(2.8,base+1.83,.21)));look.copy(vehicle.localToWorld(V(2.8+12*cos(r.a),base+1.83-12*sin(r.e),.21+12*sin(r.a))))
 }
 cam.lookAt(look);cabFrame(r,dt);worldSky.position.copy(cam.position);instruments()
 let grade=(height(r.x+1,r.z)-height(r.x-1,r.z))*50
 r.maxGrade=max(r.maxGrade||0,grade)
 $('#speed').innerHTML='<div class="'+(terrain==3?'gradeReadout':'eyebrow')+'">'+(terrain==3?'Grade '+grade.toFixed(1)+'% · Peak '+r.maxGrade.toFixed(1)+'%'+(metrics.rail?' · '+((r.pull||0)/1000).toFixed(1)+' kN':''):areas[terrain][0])+((r.train.length||helpers.length)?' · '+(fleetMass()+haul())+' kg':'')+'</div><strong>'+Math.round(abs(r.speed)*3.6)+'</strong><em>KM/H</em><div>'+(r.speed<-.1?'Reverse · ':'')+(r.pressure*11.6).toFixed(1)+' bar'+(metrics.air?' · '+Math.round(r.alt)+' m':'')+'</div>'
 freightHud(dt)
 if(!metrics.air&&!metrics.rail){
 let station=nearest9(),dist=abs(station[0]-r.x)
 if(dist<65)$('#speed').innerHTML+='<div style="color:#eed19c;margin-top:7px">'+station[1]+' · '+(platform9()?(abs(r.speed)<.34?'F to load':'Stop to load'):Math.round(dist)+' m')+'</div>'
 }
 rhythm(r,dt,metrics.rail)
}
function press(code){
 keys.add(code);if(!run)return
 if(code=='KeyJ')shovel()
 if(code=='KeyM')service10()
 if(code=='KeyI'){telemetry=!telemetry;$('#telemetry').hidden=!telemetry}
 if(code=='KeyR')resetRun()
 if(code=='KeyV')cameraPanel()
 if(code=='KeyC')camera9((run.view+1)%9)
 if(/^Digit[1-9]$/.test(code))camera9(Number(code.at(-1))-1)
 if(code=='KeyF')stop9()
 if(code=='KeyH'){
 if(!has('whistle'))toast('Fit a whistle in the Steam tray')
 else horn()
 }
}
addEventListener('keydown',e=>{
 if(e.target.id=='findpart'){if(e.code=='Escape')e.target.blur();return}
 if(section){
 if(e.code=='Escape'||e.code=='KeyE'&&!e.repeat){close();return}
 if(run&&!section.pause&&['KeyW','KeyS','KeyA','KeyD','KeyH','KeyJ','KeyM','Space','ArrowUp','ArrowDown'].includes(e.code)){e.preventDefault();if(!e.repeat)press(e.code)}
 return}
 if(!overlay.hidden){if(e.code=='Escape')close();return}
 if(e.code=='KeyE'&&!e.repeat){openSection();return}
 if(e.code=='KeyL'&&!e.repeat&&!run){consist();return}
 if(e.code=='Escape'){run?leave():panels();return}
 if(e.code=='Tab'){e.preventDefault();if(!e.repeat){if(run)coursePicker();else toggle('menu')}return}
 if(e.code=='KeyT'&&!e.repeat){coursePicker();return}
 if(e.code=='KeyB'&&!e.repeat&&!run){toggleParts();return}
 if(e.code=='KeyI'&&!e.repeat&&!run){drawing();return}
 if(e.repeat)return
 if(run){if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();press(e.code);return}
 if(e.code=='KeyC')home()
 if((e.ctrlKey||e.metaKey)&&['KeyZ','KeyY'].includes(e.code)){e.preventDefault();undo(e.code=='KeyZ'&&!e.shiftKey)}
 if(active){if(e.code=='Enter'){e.preventDefault();install()}else if(e.code=='ArrowLeft'||e.code=='ArrowRight')choose(preview+(e.code=='ArrowLeft'?-1:1))}
 if(e.code=='Delete'&&selected>=0)$('#remove').click()
})
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear())
let idleTimer
function quiet(){clearTimeout(idleTimer);idleTimer=setTimeout(()=>hint.classList.add('gone'),9000)}
function panels(which=''){
 if(run)return
 cancel()
 if(which=='tray'&&(!$('#cards').children.length||$('#dock').classList.contains('start')===!!design.frame))cards()
 document.body.classList.toggle('menu',which=='menu')
 document.body.classList.toggle('tray',which=='tray')
 hint.classList.toggle('gone',which!='');quiet()
 resize()
}
function toggle(which){panels(document.body.classList.contains(which)?'':which)}
function toggleParts(){if(!run&&overlay.hidden)toggle('tray')}
$('#leftmenu').onclick=()=>toggle('menu')
$('#dismiss').onclick=()=>panels()
$('#return').onclick=leave
cv.oncontextmenu=e=>{e.preventDefault();toggleParts()}
headerParts()
function headerParts(){
 let b=document.createElement('button');b.className='tool';b.innerHTML=icon('parts')+' Parts';b.onclick=toggleParts
 $('header').insertBefore(b,$('#inspect'))
}
hint.innerHTML=matchMedia('(pointer:coarse)').matches?'<span>Tap the floor for parts &nbsp; · &nbsp; Drag to orbit &nbsp; · &nbsp; Menu to test</span>':'<span>Right-click for parts</span><span>Drag to orbit</span><span><kbd>T</kbd> Test drive</span><span><kbd>Tab</kbd> Tools</span>'
quiet()

// Tare, load count, unit mass, initial quantity. Separate memories for the two hitch types.
const stock={
 tankcar:['Molasses tanker',910,30,100,9,'100 kg lots'],
 van:['Covered freight van',890,32,65,10,'parcels'],
 steelcoil:['Steel bolster',870,4,550,2,'coils'],
 coach:['Passenger coach',1310,16,75,5,'passengers'],
 baggage:['Luggage car',820,36,25,12,'bags'],
 diner:['Dining car',1560,12,75,4,'diners'],
 caboose:['Caboose',1080,4,75,2,'crew'],
 hopper:['Ore wagon',810,30,100,18,'ore bins'],
 flat:['Flat wagon',620,12,100,0,'crates'],
 tender:['Water tender',890,0,0,0,'450 kg water + 180 kg coal'],
 trailer:['Cargo trailer',340,12,100,4,'crates'],
 coachroad:['Passenger trailer',605,10,75,3,'passengers'],
 logcart:['Timber trailer',405,12,110,6,'logs'],
 galley:['Food cart',490,20,25,8,'food boxes'],
 luggage:['Baggage cart',310,32,25,6,'bags']
}
const rails=['van','tankcar','steelcoil','coach','baggage','diner','caboose','hopper','flat','tender'],roads=['trailer','coachroad','logcart','galley','luggage']
function manifest(){
 if(metrics.air)return []
 let rail=!!has('rail')
 return (design[rail?'cars':'trailers']||[]).map(o=>typeof o=='string'?{k:o,n:stock[o]?.[4]}:{...o}).filter(o=>(rail?rails:roads).includes(o.k)).slice(0,rail?8:3)
}
const loaded=o=>stock[o.k][1]+o.n*stock[o.k][3]+(o.brake?28:0)
const trainBrakes=o=>o.brake||['coach','diner','caboose','tender'].includes(o.k)
function cars(){return (run?.train||manifest()).map(o=>o.k)}
function haul(){return run?.payload??manifest().reduce((s,o)=>s+loaded(o),0)}
function consist(){
 if(run)return
 panels()
 if(!design.frame){panels('tray');return}
 if(metrics.air){toast('Trailers need a ground vehicle');return}
 let rail=!!has('rail'),list=manifest(),limit=rail?8:3
 dialog(rail?'Marshalling yard':'Trailer yard','<p>'+(rail?'Couple up to eight wagons.':'Hitch up to three trailers. Fit rail wheels to switch to the rail yard.')+' Set each load below. Stop at a station and press F to exchange passengers and cargo.</p><div class="stock">'+(rail?rails:roads).map(k=>'<button data-car="'+k+'" class="tool" '+(list.length>=limit?'disabled':'')+'><b>＋ '+stock[k][0]+'</b><small>'+stock[k][1]+' kg '+(k=='tender'?'full · extra water and coal':'empty · up to '+stock[k][2]+' '+stock[k][5])+'</small></button>').join('')+'</div><p class="eyebrow" id="total9"></p>'+list.map(({k,n,brake},i)=>'<div class="step load9"><b>'+ (i+1)+' &nbsp; '+stock[k][0]+'</b><div>'+(k!='tender'?'<input aria-label="'+stock[k][0]+' load" type="range" data-load="'+i+'" min="0" max="'+stock[k][2]+'" value="'+n+'">':'')+'<span></span>'+(!trainBrakes({k})?'<button class="tool" title="28 kg auxiliary brake kit" data-brake="'+i+'">'+(brake?'✓ Braked':'+ Brakes')+'</button>':'<small>Braked</small>')+'<button class="tool" data-up="'+i+'" '+(!i?'disabled':'')+'>↑</button><button class="tool" data-drop="'+i+'">Remove</button></div></div>').join('')+'<button id="track" class="gold">Check build</button>')
 function report(){
 $('#total9').textContent=list.length+' / '+limit+' coupled  ·  '+(fleetMass()+list.reduce((a,o)=>a+loaded(o),0))+' kg gross'
 $$('.load9 span').forEach((el,i)=>{let {k,n}=list[i];el.textContent=(k=='tender'?'Full':n+' '+stock[k][5])+' · '+loaded(list[i])+' kg'})
 }
 report()
 function apply(refresh=true){remember();design[rail?'cars':'trailers']=copy(list);change()
 if(refresh){let y=modal.scrollTop;consist();modal.scrollTop=y;clang()}}
 $$('[data-car]').forEach(b=>b.onclick=()=>{let k=b.dataset.car;list.push({k,n:stock[k][4]});apply()})
 $$('[data-load]').forEach(b=>{b.oninput=()=>{list[+b.dataset.load].n=+b.value;report()};b.onchange=()=>apply(false)})
 $$('[data-brake]').forEach(b=>b.onclick=()=>{let o=list[+b.dataset.brake];o.brake=!o.brake;apply()})
 $$('[data-drop]').forEach(b=>b.onclick=()=>{list.splice(+b.dataset.drop,1);apply()})
 $$('[data-up]').forEach(b=>b.onclick=()=>{let i=+b.dataset.up;list.splice(i-1,0,list.splice(i,1)[0]);apply()})
 $('#track').onclick=()=>{close();coursePicker()}
}
function cargo9(g,k,n){
 let logs=k=='logcart',bags=['luggage','baggage'].includes(k)
 if(k=='galley'){
 for(let d of sides)for(let a of sides)cyl(g,brass,2.26*d,2.14,a*.94,.045,1.82)
 for(let j=-5;j<=5;j++)box(g,j%2?milk:red,j*.46,3.04,0,.46,.17,2.22)
 box(g,wood,0,1.66,0,4.63,.68,1.95)
 for(let d of sides)sign(g,'HOT  MEALS',0,1.69,d*.99,2.07,.5,'#572e22','#ffdf97',d<0?pi:0)
 }
 for(let i=0;i<n;i++){
 if(logs){cyl(g,wood,0,1.55+.42*Math.floor(i/4),(i%4-1.5)*.47,.223,5.15,'x',12);continue}
 let row=bags?6:5,h=bags?.37:k=='galley'?.27:.77
 let q=group(g,(i%row-(row-1)*.5)*(bags?.76:.91),(k=='galley'?2:1.315)+Math.floor(i/(row*2))*h,(Math.floor(i/row)%2-.5)*.83)
 if(bags){box(q,i%2?leather:iron,0,.173,0,.66,.34,.59,.04);for(let d of sides)box(q,brass,.2*d,.173,0,.03,.351,.6);box(q,black,0,.35,0,.22,.05,.065)}
 else crate(q,h*.97)
 }
}
function passenger9(g,i,sitting=false){
 let suit=[0x34414b,0x735349,0x3b5749,0x393639,0x764433][i%5],skin=[0x9e6946,0xc6936c,0x795139][i%3]
 let head=sitting?1.21:1.5
 cyl(g,suit,0,head-.5,0,.192,.65,'y',9,.226)
 for(let d of sides){rod(g,suit,[.21*d,head-.24,0],[.256*d,head-.76,.09],.073,7)
 ball(g,skin,.256*d,head-.76,.09,.069)
 if(!sitting){cyl(g,iron,d*.106,.391,0,.093,.716,'y',7);box(g,black,d*.106,.055,.056,.17,.112,.293)}
 }
 ball(g,skin,0,head,0,.133,.172,.146);ball(g,skin,0,head-.018,.139,.029)
 cyl(g,black,0,head+.102,0,.204,.028);cyl(g,suit,0,head+.172,0,.144,.129)
 box(g,milk,0,head-.289,.193,.087,.188,.029)
 if(!sitting&&i%2)box(g,leather,.291,head-.98,.079,.184,.31,.52,.03)
}
function roadTow(dt){
 let r=run,angle=r.yaw,x=r.x-3.1*cos(angle),z=r.z+3.1*sin(angle)
 for(let g of wagons.children){
 
 let target=Math.atan2(g.position.z-z,x-g.position.x)
 if(!dt||Math.hypot(x-g.position.x,z-g.position.z)>30)target=angle
 let bend=clamp(Math.atan2(sin(target-angle),cos(target-angle)),-1.02,1.02)
 angle+=bend
 g.userData.heading=angle
 let dx=cos(angle),dz=-sin(angle)
 x-=3.58*dx;z-=3.58*dz
 let y1=roadSurface(x+1.78*dx,z+1.78*dz),y2=roadSurface(x-1.78*dx,z-1.78*dz)
 g.position.set(x,(y1+y2)*.5+.012,z)
 g.rotation.set(0,angle,Math.atan((y1-y2)/3.56),'YXZ')
 for(let w of g.userData.rot)w.rotation.z-=dt*r.speed*cos(bend)/.49
 x-=2.95*dx;z-=2.95*dz
 }
}
let stops9=[]
function stations9(g){
 for(let [x,name] of stops9){
 let z=road(x)-7.7,y=height(x,z),p=group(g,x,y,z)
 let slope=(height(x+1,z)-height(x-1,z))/2,grad=(road(x+1)-road(x-1))*.5
 p.rotation.set(0,-Math.atan(grad),Math.atan(slope/sqrt(1+grad*grad)),'YXZ')
 box(p,0x6b5540,0,.08,-3.84,18,.98,3.9)
 for(let i=-14;i<=14;i++)box(p,wood,i*.6,.588,-3.68,.58,.07,3.57)
 box(p,milk,0,.621,-1.945,17.98,.042,.085)
 for(let j of [-6,-2,2,6]){
 cyl(p,paint,j,2.19,-4.86,.108,3.25)
 for(let d of sides)rod(p,paint,[j,2.82,-4.86],[j+d,3.69,-4.86],.076)
 cyl(p,brass,j,1.03,-4.86,.157,.81)
 }
 box(p,iron,0,3.84,-3.79,15.76,.23,4.1)
 box(p,red,0,3.69,-1.78,15.76,.233,.14)
 sign(p,name.toUpperCase(),0,3.34,-1.748,4.49,.676)
 for(let j of [-5,5]){box(p,wood,j,.91,-4.16,2.77,.19,.58);box(p,wood,j,1.31,-4.43,2.77,.439,.097)
 for(let d of sides)box(p,iron,j+d,.781,-4.16,.16,.41,.35)}
 for(let i=0;i<11;i++){
 let q=group(p,-7+i*1.36,.63,-2.55-i%3*.36)
 q.rotation.y=.48*sin(i*1.7);passenger9(q,i)
 }
 for(let i=0;i<4;i++)crate(group(p,6.96+i%2*.72,.64,-4.48+Math.floor(i/2)*.79),.68)
 for(let j of [-7,-4,-1,2,5,8])obstacle(x+j,road(x+j)-11.54,1.48,3.85)
 }
}
function nearest9(){
 if(metrics.rail)return next10()
 let r=run
 return stops9.reduce((a,b)=>abs(b[0]-r.x)<abs(a[0]-r.x)?b:a)
}
function platform9(){
 let r=run
 return !metrics.air&&abs(nearest9()[0]-r.x)<10&&abs(r.z-road(r.x)+(metrics.rail?7.7:0))<5
}
function stop9(){
 let r=run
 if(metrics.rail&&!(r.dwell>1.5)){toast('Stop at the scheduled platform for 1.5 s');return}
 if(!platform9()||abs(r.speed)>.34){toast('Stop beside the platform to load or unload');return}
 keys.clear()
 let name=nearest9()[1]
 dialog(name,'<p>Stopped at the platform · '+(fleetMass()+haul())+' kg gross. Station changes last for this run.</p>'+r.train.map(({k,n},i)=>k=='tender'?'':'<div class="step"><b>'+stock[k][0]+'</b><div>'+n+' / '+stock[k][2]+' '+stock[k][5]+'<button class="tool" data-out9="'+i+'">Empty</button><button class="tool" data-in9="'+i+'">'+(stock[k][3]==75?'Board':'Load')+'</button></div></div>').join('')+'<p>'+(r.train.length?'':'Attach a trailer or coach in the workshop with L to take on cargo or passengers.')+'</p><div class="row"><button id="service9" class="tool">Refill water and fuel</button><button class="gold" id="go9">Depart</button></div>')
 function update(i,incoming){
 let o=r.train[i],spec=stock[o.k];o.n=incoming?min(o.n+(spec[3]==75?5:8),spec[2]):0
 r.payload=r.train.reduce((a,o)=>a+loaded(o),0)
 let fires=helpers.map(h=>h.fire);couple();helpers.forEach((h,i)=>h.fire=fires[i])
 if(metrics.rail)tow(0);else roadTow(0)
 sound(495,.6,.08,'sine',493);stop9()
 }
 $$('[data-out9]').forEach(b=>b.onclick=()=>update(+b.dataset.out9,false))
 $$('[data-in9]').forEach(b=>b.onclick=()=>update(+b.dataset.in9,true))
 $('#service9').onclick=e=>{r.waterUsed=r.fuelUsed=0;r.empty=false;r.plant.coal=!has('gas')||!!has('grate');hiss(.75,1050,.22);e.target.textContent='Tanks full'}
 $('#go9').onclick=()=>{
 close()
 if(metrics.rail){
 if(r.next==2)r.dir=-1;else if(r.next==0)r.dir=1
 r.next+=r.dir;r.timeToBrake=1000;r.dwell=0;r.calls++;r.held=false;r.assist=false;r.dwell=0
 toast('Cleared · '+next10()[1]+(r.dir>0?' · W forward':' · S reverse'))
 sound(820,.65,.046,'sine',814)
 }
 }
}
function cameraPanel(){
 if(!run||!overlay.hidden)return
 dialog('Camera controls','<p>Drag to look around. Scroll to zoom. In the cab, hold Q to lean out of the window.</p><div class="stock">'+['Chase','Broadside','Front','Hood','Driver / cab','Overhead','Rear tracking','Drone orbit','Live cutaway'].map((t,i)=>'<button class="tool" data-view9="'+i+'">'+(i+1)+' · '+t+'</button>').join('')+'</div>')
 $$('[data-view9]').forEach(b=>b.onclick=()=>{close();camera9(+b.dataset.view9)})
}
function camera9(i){
 let r=run
 r.view=i;r.a=[0,1.42,pi,0,0,0,.65,0,0][i];r.e=[.29,.22,.25,.08,metrics.rail?.73:.165,1.42,.25,.27,0][i];r.zoom=1;r.aerial=now
 if(i==8){$('#toast').hidden=true;return}
 toast(['Chase','Broadside','Front','Hood',has('cab')?'Inside cab · drag to look · Q to lean':has('seat')?'Driver seat · drag to look':'Driver view · fit a cab for an interior','Overhead','Rear tracking','Drone orbit','Live cutaway'][i]+'  ·  1–9')
}
function cab9(r,look){
 let a=by('cab')[0]||by('seat')[0],x=a?a.i*.84-(metrics.rail?.36:.064):2.5,y=base+1.586,z=down('KeyQ')?1.105:metrics.rail?0:.399
 let fov=clamp((metrics.rail?91:82)*r.zoom,48,110)
 cam.fov=fov;cam.near=.027;cam.updateProjectionMatrix()
 let eye=V(x,y,z)
 cam.position.copy(vehicle.localToWorld(eye.clone()))
 look.copy(vehicle.localToWorld(eye.add(V(cos(r.a)*cos(r.e),-sin(r.e),sin(r.a)*cos(r.e)))))
 cam.up.set(0,1,0).applyQuaternion(vehicle.quaternion)
}
function cabPanel9(p){
 box(p,wood,.671,1.02,-.213,.12,.314,.824,.035)
 for(let d of sides){
 let q=group(p,.61,1.056,-.27+d*.176);q.rotation.y=-pi/2
 gauge(q,0,0,0,.122);sign(q,d<0?'BAR':'KM/H',0,-.044,.077,.072,.027,'','#1d2626')
 let dial=group(q,0,0,.095);dial.name=d<0?'steamNeedle':'speedNeedle';dial.userData.dynamic=true
 box(dial,black,0,.044,0,.012,.105,.01)
 }
 for(let d of sides)cyl(p,brass,.622,.905,-.206+d*.362,.022,.405)
}
const wagons=group(scene), rollingCache=new Map()
function clearStock(){
 for(let h of helpers)clear(h.vehicle);helpers=[]
 wagons.clear()
 while(rollingCache.size>20){
 let key=rollingCache.keys().next().value
 clear(rollingCache.get(key));rollingCache.delete(key)
 }
}
function couple(list=run.train){
 clearStock();buildHelpers()
 for(let [index,{k,n,brake}] of list.entries()){
 let key=[index,k,n,!!brake,!!has('rail')].join('|')
 let saved=rollingCache.get(key)
 if(saved){
 rollingCache.delete(key);rollingCache.set(key,saved)
 saved.position.set(0,0,0);saved.rotation.set(0,0,0)
 for(let w of saved.userData.rot)w.rotation.z=0
 for(let m of saved.children)if(m.userData.ground)m.visible=!run
 wagons.add(saved);continue
 }
 let g=group(wagons),rot=[];rollingDetail(g,k,n)
 box(g,iron,0,1.05,0,5.56,.29,2.22)
 box(g,wood,0,1.25,0,5.62,.13,2.31)
 for(let d of sides){
 box(g,red,0,1.04,1.13*d,5.55,.18,.08)
 for(let i=-8;i<=8;i++)cyl(g,brass,i*.32,1.04,1.18*d,.033,.038,'z',6)
 for(let s of sides){
 cyl(g,steel,2.87*d,1,s*.77,.111,.29,'x')
 cyl(g,black,3*d,1,s*.77,.173,.09,'x')
 }
 cyl(g,iron,1.78*d,.49,0,.09,2.26,'z')
 for(let s of sides){
 let w=group(g,1.78*d,.49,1.09*s);rot.push(w);if(brake){cyl(w,steel,0,0,-.08*s,.26,.063,'z');box(g,red,1.78*d+.18,.47,1.02*s,.127,.267,.129)}
 if(!has('rail'))ring(w,rubber,0,0,0,.394,.112);ring(w,steel,0,0,0,.43,.065);ring(w,iron,0,0,0,.37,.053)
 cyl(w,brass,0,0,0,.11,.24,'z')
 for(let i=0;i<6;i++)box(w,iron,0,0,0,.05,.78,.068).rotation.z=i*pi/6
 batch(w);w.userData.dynamic=true
 }}
 if(['coach','coachroad','diner','caboose'].includes(k)){
 let finish=k=='caboose'?red:k=='diner'?paint:wood
 box(g,finish,0,1.673,0,5.28,.764,2.08)
 for(let d of sides)box(g,finish,d*2.58,2.5,0,.105,.94,2.08)
 for(let i=0;i<n;i++){
 let q=group(g,((i%8)-3.5)*.61,1.328,i<8?.589:-.589)
 q.rotation.y=i<8?.64:pi+.55;passenger9(q,i,true)
 }
 if(k=='caboose'){
 box(g,red,0,3.43,0,1.55,.78,1.86)
 box(g,iron,0,3.89,0,1.78,.14,2.08)
 for(let d of sides)box(g,black,0,3.55,d*.938,1.28,.38,.034)
 cyl(g,iron,-1.73,3.536,.36,.131,.96)
 }
 if(k=='diner')for(let j=-2;j<=2;j++){box(g,milk,j,2.1,0,.68,.049,1.26);cyl(g,brass,j,1.66,0,.054,.75)}

 for(let d of sides){
 for(let i=-4;i<=4;i++)box(g,finish,i*.647,2.51,1.017*d,.103,.96,.081)
 box(g,finish,0,2.922,1.022*d,5.28,.206,.1)
 sign(g,k=='diner'?'DINING CAR':k=='caboose'?'GUARD':'PASSENGERS',0,1.71,d*1.058,1.92,.303,'#402c22','#edcf95',d<0?pi:0)
 for(let y of [1.45,1.91,2.91])box(g,gold,0,y,d*1.06,5.29,.034,.037)
 }
 box(g,iron,0,3.07,0,5.6,.24,2.28,.11)
 for(let i=-2;i<=2;i++)cyl(g,brass,i,3.24,0,.118,.13)
 }else if(['hopper','tender'].includes(k)){
 let m=k=='hopper'?red:paint
 for(let d of sides){
 box(g,m,0,1.71,d*.998,5.21,.83,.088)
 box(g,m,d*2.56,1.71,0,.08,.83,2.08)
 }
 for(let d of sides)for(let i=-3;i<=3;i++)box(g,steel,i*.83,1.74,d*1.065,.09,.91,.08)
 for(let i=0;i<(k=='tender'?85:n*4);i++)mesh(g,geo('ore7',()=>new T.DodecahedronGeometry(.24)),i%4?black:iron,rnd()*(k=='tender'?2.4:4.6)+(k=='tender'?1:0),(k=='tender'?2.01:1.47+.021*n)+rnd()*.22,rnd()*1.55-.775)
 if(k=='tender'){cyl(g,brass,-1.45,2.16,0,.42,.14);cyl(g,iron,-1.45,2.25,0,.35,.05)}
 }else if(!['tankcar','van','steelcoil'].includes(k))cargo9(g,k,n)
 cyl(g,iron,3.11,1,0,.071,1.3,'x')
 batch(g);g.userData.rot=rot
 let before=g.children.length
 blob(g,0,.004,0,8,3.95,.87)
 for(let a of sides)for(let d of sides)blob(g,1.78*a,.005,1.09*d,.97,.56,.87)
 for(let m of g.children.slice(before)){m.userData.ground=true;m.visible=!run}
 rollingCache.set(key,g)
 }
}
function tow(dt){
 let x=run.x
 for(let [i,g] of wagons.children.entries()){
 let step=i?6.14:6.38
 let sample=x-step*.5,dz=(road(sample+1)-road(sample-1))/2,dy=(height(sample+1,road(sample)-7.7)-height(sample-1,road(sample)-7.7))/2
 x-=step/sqrt(1+dz*dz+dy*dy)
 let z=road(x)-7.7
 g.position.set(x,height(x,z)+.245,z)
 g.rotation.set(0,-Math.atan(dz),Math.atan(dy/sqrt(1+dz*dz)),'YXZ')
 for(let w of g.userData.rot)w.rotation.z-=dt*run.speed/.49
 }
}

function fasten(j,m,a){
 let end=m.position.clone(),s=slot(a),wheel=s=='axle',hoisted=!!j.hoist
 let split=wheel?m.children.filter(q=>q.userData.dynamic).map(q=>[q,q.position.z]):[]
 let side=end.z<0?-1:1
 let lift=['top','deck','wing','flag'].includes(s)
 let start=lift?V(0,1.7,.55):V(.28,.22,side*1.85)
 let y=wheel?end.y:clamp(end.y+.04,.43,base+1.5)
 let z=wheel?1.295:s=='side'?1.19:s=='top'?.37:.868
 let local=group(tackle,end.x,y,z*side)
 let wrench=group(local)
 ring(wrench,steel,0,0,0,.084,.021)
 box(wrench,steel,0,.208,0,.053,.309,.038,.012)
 box(wrench,wood,0,.36,0,.078,.21,.063,.018)
 let bolts=[]
 for(let d of sides){
 let q=group(local,d*(wheel?.105:.19),.038,0)
 cyl(q,steel,0,0,-side*.097,.026,.21,'z')
 cyl(q,bright,0,0,0,.062,.055,'z',6)
 box(q,iron,0,0,side*.032,.079,.014,.01)
 ring(q,brass,0,0,-side*.04,.062,.01)
 bolts.push(q)
 }
 let line=vehicle.getObjectByName('serviceLines')
 let connect=['side','pump','water','feed','deck','heater'].includes(s)
 j.hit=V(end.x,y,z*side)
 j.fit=t=>{
 let smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)}
 let k=1-smooth((t-.19)/1.08)
 m.visible=hoisted||t>=.19
 if(wheel){for(let [q,z] of split){q.position.z=z*(1+k*1.41);q.children[0].rotation.z=k*2.5*Math.sign(z)}}
 else if(!hoisted){m.position.copy(end).addScaledVector(start,k);m.rotation.y=.25*k}
 local.visible=t>1.01&&t<2.33
 let stage=t<1.5?0:1,turn=clamp((t-1.04-stage*.46)/.46,0,1)
 wrench.position.set(bolts[stage].position.x,.038,side*(.111+.54*(1-smooth(turn))))
 wrench.rotation.z=side*(.95-turn*2.84)
 wrench.visible=turn>0&&turn<1
 for(let [i,q] of bolts.entries()){
 let u=1-smooth((t-1.04-i*.46)/.46)
 q.position.z=side*(.54*u+.045);q.rotation.z=side*u*10
 }
 if(line&&connect)for(let o of line.children){
 let n=o.geometry.attributes.position.count
 o.geometry.setDrawRange(0,3*Math.floor(n*smooth((t-1.13)/.79)/3))
 }
 if(t>=1.24&&!j.seated){j.seated=true;hiss(.32,2600,.15);sound(141,.27,.114,'triangle',52)}
 if(t>=1.83&&!j.locked){j.locked=true;sound(733,.18,.055,'sine',604);hiss(.16,860,.24)}
 }
 j.fit(0)
}
let whistleBuffer,loadingHorn=false,hornSource
function primeHorn(){
 if(!audio||loadingHorn)return
 loadingHorn=true
 audio.decodeAudioData(Uint8Array.from(atob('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'),ch=>ch.charCodeAt(0)).buffer).then(b=>whistleBuffer=b).catch(()=>{})
}
function horn(){
 if(!audio||muted)return
 if(!whistleBuffer){hiss(.75,1260,.19);for(let f of [523,659,784])sound(f,.83,.055,'sine',f*1.03);return}
 hornSource?.stop()
 let s=hornSource=audio.createBufferSource(),g=audio.createGain()
 s.buffer=whistleBuffer;s.playbackRate.value=.88+.12*run.pressure;g.gain.value=.63
 s.connect(g);g.connect(audio.destination);s.start()
}
function rhythm(r,dt,rail=false){
 let rate=r.rpm*4/60
 r.beat=(r.beat||0)+dt*rate
 if(r.beat>=1){
 r.beat%=1
 let amp=(.028+.12*min(1,r.kW/75))*(has('muffler')?.38:1),t=clamp(.77/rate,.055,.32)
 hiss(t,690+r.kW*2,amp*1.7);hiss(t*.6,1920,amp*.53)
 sound(97,t*1.3,amp*.57,'sine',49)
 sound(314,t*.63,.019,'triangle',182)
 }
 if(rail){
 r.joint=(r.joint||0)+dt*abs(r.speed)
 if(r.joint>=9){r.joint%=9;hiss(.13,1900,.13)
 for(let delay of [0,min(.35,2.6/max(1,abs(r.speed)))]){sound(207,.15,.063,'triangle',73,delay);sound(970,.26,.018,'sine',930,delay)}}
 if(down('Space')&&abs(r.speed)>1&&Math.floor(now*6)!=Math.floor((now-dt)*6)){hiss(.27,3490,.09);sound(1480,.29,.017,'sine',1420)}
 }
}

let section=null
const notes7=[
 ['Feedwater','The pump raises water above boiler pressure. The check valve keeps steam from pushing it back into the tank.'],
 ['Firebox','Fuel heats the furnace and tubes. Coal responds slowly. Increase firing before increasing load to maintain boiler pressure.'],
 ['Steam drum','Boiling stores energy in pressurized steam. When the engine draws steam faster than the fire can replace it, pressure falls.'],
 ['Regulator','The valve meters steam into the chest. Closing it cuts power while the fire continues heating the boiler.'],
 ['Slide valve','Steam enters one end of the cylinder while the other vents. Cutoff closes the inlet early so trapped steam expands through the rest of the stroke.'],
 ['Piston','Steam pushes the piston. The indicator plots estimated absolute pressure against chamber volume. The dot follows the working stroke.'],
 ['Crankshaft','The crosshead keeps the rod straight. The connecting rod turns the crank. A flywheel stores rotational energy between strokes.'],
 ['Exhaust','Spent steam escapes to atmosphere. Fit a condenser to cool it and recover 81% of the water for the next cycle.']
]
function openSection(){
 panels();$('#toast').hidden=true
 let bench=!run,r=run||{pressure:.81,beat:0}
 if(bench)initPlant(r,true)
 section={r,bench,focus:2,clock:0,slow:true,pause:false,angle:0,history:[],timer:0}
 dialog('Engine room','<div id="lab"><div class="labrow"><span class="eyebrow">'+(bench?(metrics.hp?'Bench test · fitted plant':'Reference engine · unfinished build'):'Live · '+(metrics.rail?'rail':metrics.air?'flight':'road')+' · W / S drive · Space brake')+'</span><div class="spacer"></div><button id="slow7" class="tool">Motion ×0.12</button><button id="hold7" class="tool">Pause</button><button id="reset7" class="tool">Reset</button></div><canvas id="section7" width="2240" height="880"></canvas><div class="labrow sliders"></div><div class="labrow"><select id="sectionPart"></select><span id="meaning"></span></div><div class="fine">Simplified double-acting cycle · Flow paths are schematic · Click a component to inspect it</div></div>')
 let list=$('#sectionPart')
 notes7.forEach(([t],i)=>list.add(new Option('0'+(i+1)+'    '+t,''+i)))
 for(let id of new Set([design.frame,...design.items.map(a=>a.id)].filter(Boolean)))list.add(new Option('Fitted  /  '+parts[id].title,id))
 list.onchange=()=>{let k=list.value;section.focus=+k;
 if(parts[k])section.focus=({water:0,pump:0,feed:0,heater:0,lag:2,burner:1,draft:1,control:3,reg:4,side:5,fly:6,drive:6,shaft:6,axle:6,exhaust:7,meter:2})[parts[k].slot]??(k=='condenser'?7:k=='gas'||k=='coal'?1:2);
 $('#meaning').textContent=notes7[k]?.[1]||parts[k].desc+'  ·  '+parts[k].mass+' kg each.'}
 list.value='2';list.onchange()
 let controls=bench?[['reg','Throttle',55],['fire','Firing',66],['load','Shaft load',42],['timing','Cutoff',57]]:[['reg','Throttle limit',Math.round((r.limit??1)*100)],['fire','Firing limit',Math.round((r.fireLimit??1)*100)]]
 for(let [id,label,val] of controls){
 let l=document.createElement('label');l.innerHTML=label+' <b></b><input type="range" min="'+(id=='timing'?15:0)+'" max="'+(id=='timing'?85:100)+'" value="'+val+'">'
 $('.sliders').append(l)
 let el=l.querySelector('input')
 el.oninput=()=>{let v=+el.value/100;l.querySelector('b').textContent=el.value+'%';section[id]=v;if(!bench){if(id=='reg')r.limit=v;else r.fireLimit=v}}
 el.oninput()
 }
 $('#slow7').onclick=e=>{section.slow=!section.slow;e.currentTarget.textContent=section.slow?'Motion ×0.12':'Motion ×1'}
 $('#hold7').onclick=e=>{section.pause=!section.pause;keys.clear();e.currentTarget.textContent=section.pause?'Resume':'Pause'}
 $('#reset7').onclick=()=>{if(!bench)resetRun();openSection()}
 $('#section7').onclick=e=>{
 let b=e.target.getBoundingClientRect(),x=(e.clientX-b.left)*1120/b.width,y=(e.clientY-b.top)*440/b.height
 let i=section.hits.map(([u,v])=>(x-u)**2+(y-v)**2).reduce((a,n,i,l)=>n<l[a]?i:a,0)
 list.value=''+i;list.onchange()
 }
 drawSection(0)
}
function sectionTick(dt){
 let s=section,r=s.r
 if(!s.pause){
 if(s.bench){
 let goal=440*sqrt(max(0,s.reg*r.pressure))*(1-.74*s.load)
 r.rpm=mix(r.rpm,r.empty?0:goal,1-exp(-dt*(r.plant.fly?1.15:2.6)))
 r.manual=s
 plant(dt,s.reg,0,r)
 rhythm(r,dt)
 }else drive(dt)
 s.clock+=dt
 s.angle=(s.angle+dt*r.rpm*tau/60*(s.slow?.12:1))%tau
 s.timer+=dt
 while(s.timer>=.115){s.timer-=.115;s.history.push(r.pressure);if(s.history.length>104)s.history.shift()}
 }
 drawSection(dt)
}
function drawSection(dt){
 let s=section,r=s.r,p=r.plant,c=$('#section7').getContext('2d'),a=s.angle,t=s.clock,steam='#f6c578',water='#6ad2ed',gas='#fe8454',spent='#aabbae',ink='#101a1e',line='#82918c',paper='#f0e9d9'
 c.setTransform(2,0,0,2,0,0);c.fillStyle=ink;c.fillRect(0,0,1120,440)
 function path(pts,col,w=2){c.beginPath();for(let [x,y] of pts)c.lineTo(x,y);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 function rect(x,y,w,h,col,stroke,rad=0){c.beginPath();c.roundRect(x,y,w,h,rad);c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.7;c.stroke()}}
 function dot(x,y,d,col,edge){c.beginPath();c.arc(x,y,d,0,tau);c.fillStyle=col;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=2;c.stroke()}}
 function label(x,y,str,col=paper,size=13,align='center'){c.fillStyle=col;c.font='500 '+size+'px monospace';c.textAlign=align;c.fillText(str,x,y)}
 function flow(pts,col,speed){
 path(pts,'#627374',12);path(pts,ink,9);path(pts,col+'62',6)
 if(speed>.001){c.setLineDash([4,18]);c.lineDashOffset=-t*speed;path(pts,col,4);c.setLineDash([])}
 }
 for(let i=0;i<1120;i+=20)path([[i,0],[i,440]],'#19282d',1)
 for(let i=0;i<440;i+=20)path([[0,i],[1120,i]],'#19282d',1)
 let v=r.empty||!r.admission?0:r.flow*420,lit=r.empty?0:r.firing,gauge=11.6*r.pressure
 let pct=clamp(1-r.waterUsed/p.water,0,1)
 let readings=[['BOILER',gauge.toFixed(2)+' bar(g)'],['SATURATION',r.temp.toFixed(0)+' °C'],['STEAM FLOW',r.flow.toFixed(3)+' kg/s'],['OUTPUT',r.kW.toFixed(1)+' kW'],['CRANK',Math.round(r.rpm)+' rpm'],['WATER',(pct*p.water).toFixed(1)+' kg'],['FUEL',max(0,p.fuel-r.fuelUsed).toFixed(1)+' kg']]
 readings.forEach(([n,val],i)=>{let x=i*160+16;label(x,22,n,line,12,'left');label(x,46,val,i>4?water:paper,19,'left')})
 path([[0,61],[1120,61]],'#485253',1)
 let right=sin(a)<0,stroke=(57+57*cos(a)+160-sqrt(160**2-(57*sin(a))**2))/114,progress=right?stroke:1-stroke,admit=progress<r.cutoff&&v>0
 let back=p.recov?.81:1.19,chest=back+(gauge+1.013-back)*(r.admission||0)
 let cylinder=u=>max(back,chest*min(1,((.06+r.cutoff)/(.06+u))**1.13))
 let pin=956+57*cos(a),py=238+57*sin(a),cross=pin-sqrt(160**2-(py-238)**2),px=cross-157
 flow([[105,245],[105,281],[206,281],[206,228]],water,v*.76)
 rect(34,151,113,106,'#213238',line,9);rect(40,251-92*pct,101,92*pct,'#255873')
 for(let i=0;i<6;i++)path([[41,164+i*16],[53,164+i*16]],water)
 label(90,212,Math.round(pct*100)+'%',paper,19)
 dot(157,281,21,ink,water)
 for(let i=0;i<4;i++){let b=t*min(8,v*.045)+i*pi/2;path([[157,281],[157+16*cos(b),281+16*sin(b)]],water,4)}
 dot(157,281,4,paper)
 rect(185,145,302,161,'#283739',steam,25)
 rect(194,154,284,111,'#52452e',line,18)
 rect(195,197,282,65,'#205471')
 for(let i=0;i<27;i++){let u=(i*.287+t*lit*.83)%1;dot(209+i*9.76,251-u*53,1+u*2,'#5196a5')}
 for(let i=0;i<3;i++)flow([[221,215+15*i],[454,215+15*i]],gas,lit*76)
 rect(207,267,257,32,'#311f19','#875f46',4)
 for(let i=0;i<26;i++){let h=lit*(14+9*sin(t*14+i*7));rect(214+i*9.5,294-h,7,h+1,i%2?gas:steam,null,3)}
 label(335,183,gauge.toFixed(2)+' bar(g)',steam,17)
 flow([[324,146],[324,104],[636,104],[636,145]],steam,v)
 dot(484,104,16,ink,steam)
 let turn=(r.admission||0)*pi/2
 path([[484-13*sin(turn),104-13*cos(turn)],[484+13*sin(turn),104+13*cos(turn)]],steam,5)
 rect(537,145,205,38,'#54442b',steam,5)
 flow(right?[[556,180],[556,215]]:[[556,215],[556,180]],right?steam:spent,!right||admit?v:0)
 flow(right?[[718,215],[718,180]]:[[718,180],[718,215]],right?spent:steam,right||admit?v:0)
 flow([[634,182],[634,191],[514,191],[514,375],[212,375]],spent,v*.87)
 if(p.recov)flow([[212,375],[91,375],[91,255]],water,v*p.recov)
 else{for(let i=0;i<9;i++)dot(199-i*5,375-25*((i*.2+t)%1),2+i*.6,'#c3d5d33d')}
 rect(599+33*sin(a),154,75,24,ink,line,4)
 path([[637+33*sin(a),162],[811,162],[946+15*sin(a),238-15*cos(a)]],line,4)
 rect(540,203,198,70,'#283033',line,6)
 rect(548,210,px-548,56,right?'#955e28':'#465557')
 rect(px,210,729-px,56,right?'#465557':'#955e28')
 rect(px-8,207,16,62,'#bec6ba',ink,2)
 rect(px+5,233,153,10,'#c9c7b8',ink)
 for(let y of [216,260])path([[747,y],[856,y]],line,5)
 rect(cross-13,221,26,34,'#72674f',steam,3)
 for(let rad of [85,77])dot(956,238,rad,ink,steam)
 for(let i=0;i<10;i++){let u=a+i*tau/10;path([[956,238],[956+76*cos(u),238+76*sin(u)]],'#928265',7)}
 dot(956,238,20,ink,line);path([[956,238],[pin,py]],steam,17)
 path([[cross,238],[pin,py]],'#c0ccca',12);path([[cross,238],[pin,py]],'#455455',5)
 for(let [x,y] of [[pin,py],[cross,238],[956,238]])dot(x,y,8,ink,steam)
 label(639,309,r.rpm<.1?'STOPPED':!v?'COASTING':(admit?'ADMISSION':'EXPANSION')+'  '+(right?'→':'←'),steam,14)
 label(640,334,'Cutoff '+Math.round(r.cutoff*100)+'%  ·  '+Math.round(a*180/pi)+'°',line,13)
 label(635,361,'Chamber ≈ '+cylinder(progress).toFixed(2)+' bar(a)',steam,13)
 if(r.relief>0){flow([[282,145],[282,106],[213,106]],spent,r.relief*240);label(224,94,'RELIEF  '+r.relief.toFixed(2)+' kg/s',spent,12)}
 label(399,399,p.recov?'CONDENSATE RETURN':'VENT TO AIR',p.recov?water:spent)
 rect(733,353,365,65,'#152328',line,3)
 if(s.focus===4||s.focus===5||s.focus===6){
 label(745,376,'INDICATOR',steam,13,'left')
 label(745,400,'P / V',line,12,'left')
 let curve=Array.from({length:61},(_,i)=>[870+i*3.5,412-cylinder(i/60)*4])
 path([...curve,[1080,412-back*4],[870,412-back*4],curve[0]],steam,1.7)
 dot(870+210*progress,412-cylinder(progress)*4,4,paper)
 }else{
 label(745,374,'BOILER   /   12 s',steam,12,'left')
 path(s.history.map((q,i)=>[1087-(s.history.length-i)*3.24,410-48*q]),steam,2)}
 s.hits=[]
 ;[[89,132],[333,328],[237,125],[484,81],[636,132],[643,291],[957,132],[263,361]].forEach(([x,y],i)=>{
 s.hits.push([x,y]);let active=s.focus===i,col=active?ink:paper
 let name='0'+(i+1)+' '+notes7[i][0],w=name.length*8+16
 rect(x-w/2,y-14,w,21,active?steam:ink,null,3);label(x,y+1,name,col,13)
 })
 for(let [i,n,col] of [[0,'Water',water],[1,'Heat',gas],[2,'Steam',steam],[3,'Exhaust',spent]]){dot(31+i*130,422,4,col);label(44+i*130,426,n,col,13,'left')}
}

$('#fuel10').onclick=shovel;$('#fix10').onclick=service10;$('#dest10').onclick=stop9
 $('#prev10').onclick=()=>shedView(max(0,focus10-1));$('#next10').onclick=()=>shedView(focus10+1)
 $('#unit10').onclick=()=>shedView(0);$('#wide10').onclick=()=>shedView(-1)
 wireCab();$('#views9').onclick=cameraPanel
$('#room7').onclick=openSection
$('#yard7').onclick=consist
addEventListener('resize',resize);status();panels('tray');tick()
