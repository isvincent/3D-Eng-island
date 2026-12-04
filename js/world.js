import * as THREE from '../vendor/three.module.js';
import {islands} from './content.js';

// All toy-making helpers stay inside this scope in the single-file edition too.
const IslandToy = (()=>{
 const palette={cream:0xfff3db,white:0xfffbef,ink:0x293e38,pink:0xeaa6a2,wood:0xb08459,woodDark:0x87664d,leaf:0x70ad77};
 const materialCache=new Map(),geometryCache=new Map();
 const sphereGeometry=new THREE.SphereGeometry(1,24,18);
 function material(color,options={}){const key=String(color)+JSON.stringify(options);if(!materialCache.has(key))materialCache.set(key,new THREE.MeshPhysicalMaterial({color,roughness:.73,metalness:0,clearcoat:.08,clearcoatRoughness:.55,...options}));return materialCache.get(key);}
 function add(parent,geometry,color,x=0,y=0,z=0,options={}){const object=new THREE.Mesh(geometry,color?.isMaterial?color:material(color,options));object.position.set(x,y,z);object.castShadow=true;object.receiveShadow=true;parent.add(object);return object;}
 function sphere(parent,color,x,y,z,sx=1,sy=sx,sz=sx,options={}){const object=add(parent,sphereGeometry,color,x,y,z,options);object.scale.set(sx,sy,sz);return object;}
 function roundGeometry(w,h,d,r=.12){
  const key=[w,h,d,r].join(',');if(geometryCache.has(key))return geometryCache.get(key);
  const radius=Math.min(r,w/2,h/2,d/2),geometry=new THREE.BoxGeometry(w,h,d,6,6,6),positions=geometry.attributes.position,normals=geometry.attributes.normal;
  const point=new THREE.Vector3(),inner=new THREE.Vector3(),normal=new THREE.Vector3();
  for(let i=0;i<positions.count;i++){point.fromBufferAttribute(positions,i);inner.set(THREE.MathUtils.clamp(point.x,-w/2+radius,w/2-radius),THREE.MathUtils.clamp(point.y,-h/2+radius,h/2-radius),THREE.MathUtils.clamp(point.z,-d/2+radius,d/2-radius));normal.copy(point).sub(inner).normalize();point.copy(inner).addScaledVector(normal,radius);positions.setXYZ(i,point.x,point.y,point.z);normals.setXYZ(i,normal.x,normal.y,normal.z);}
  geometryCache.set(key,geometry);return geometry;
 }
 function box(parent,color,x,y,z,w,h,d,r=.09,options={}){return add(parent,roundGeometry(w,h,d,r),color,x,y,z,options);}
 function cylinder(parent,color,x,y,z,top,bottom,height,segments=20,options={}){const key=['c',top,bottom,height,segments].join(',');if(!geometryCache.has(key))geometryCache.set(key,new THREE.CylinderGeometry(top,bottom,height,segments));return add(parent,geometryCache.get(key),color,x,y,z,options);}
 function cone(parent,color,x,y,z,radius,height,segments=24){return add(parent,new THREE.ConeGeometry(radius,height,segments),color,x,y,z);}
 function tube(parent,points,radius,color,segments=20){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));return add(parent,new THREE.TubeGeometry(curve,segments,radius,7,false),color);}
 function torus(parent,color,x,y,z,radius,tubeRadius=.045){return add(parent,new THREE.TorusGeometry(radius,tubeRadius,8,40),color,x,y,z);}
 function triangleGeometry(width,height,depth=.12){const shape=new THREE.Shape();shape.moveTo(-width/2,0);shape.quadraticCurveTo(-width*.4,height*.55,0,height);shape.quadraticCurveTo(width*.4,height*.55,width/2,0);shape.quadraticCurveTo(0,-.05,-width/2,0);return new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:.045,bevelThickness:.045,bevelSegments:3,steps:1});}
 function cheek(parent,x,y,z){return sphere(parent,palette.pink,x,y,z,.135,.073,.032,{roughness:.95});}
 function face(parent,{y=0,z=.51,spread=.25,cheekY=-.16,cheekSpread=.44,noseY=-.12}={}){
  const eyes=[];
  for(const side of [-1,1]){const eye=new THREE.Group();eye.position.set(side*spread,y,z);parent.add(eye);sphere(eye,palette.white,0,0,0,.127,.155,.075,{roughness:.35,clearcoat:.4});sphere(eye,palette.ink,.012,.004,.059,.079,.111,.045,{roughness:.16,clearcoat:.75});sphere(eye,0xffffff,-.018,.05,.1,.027,.033,.015,{roughness:.12});sphere(eye,0xffffff,.035,-.028,.1,.012,.014,.009);eyes.push(eye);cheek(parent,side*cheekSpread,y+cheekY,z-.015);}
  sphere(parent,0xa98070,0,y+noseY,z+.13,.065,.043,.045,{roughness:.5});tube(parent,[[-.09,y-.24,z+.1],[0,y-.275,z+.12],[.09,y-.24,z+.1]],.012,0x8e7561,12);return eyes;
 }
 function scarf(parent,color,y,radius=.37){const collar=torus(parent,color,0,y,.04,radius,.095);collar.rotation.x=Math.PI/2;const tail=box(parent,color,.2,y-.27,.31,.2,.49,.095,.06);tail.rotation.z=.13;box(parent,color,.35,y-.22,.29,.16,.34,.08,.05).rotation.z=-.2;return collar;}
 function backpack(parent,color,x=-.62,y=1.05,z=-.08){box(parent,color,x,y,z,.3,.65,.54,.13);box(parent,0xe7bd83,x-.16,y+.08,z,.045,.29,.34,.025);sphere(parent,0xeccf83,x-.19,y-.05,z,.045,.045,.045);}
 function createAnimal(type,accent=0x76aaa0){
  const root=new THREE.Group(),eyes=[],moving=[];let body,head,tail;
  const soft={roughness:.55,clearcoat:.16,clearcoatRoughness:.65};
  if(type==='alpaca'){
   for(const x of[-.34,.34])for(const z of[-.29,.3]){sphere(root,palette.cream,x,.31,z,.18,.34,.18,soft);sphere(root,0xcfb898,x,.1,z+.025,.19,.11,.2);}
   body=sphere(root,palette.cream,0,1.04,0,.67,.83,.55,soft);
   sphere(root,palette.cream,0,1.89,.08,.34,.79,.33,soft);
   head=new THREE.Group();head.position.set(0,2.65,.12);root.add(head);sphere(head,palette.cream,0,0,0,.64,.57,.53,soft);
   for(const side of[-1,1]){const ear=new THREE.Group();ear.position.set(side*.3,.48,-.015);ear.rotation.z=-side*.13;head.add(ear);sphere(ear,palette.cream,0,.23,0,.16,.45,.145,soft);sphere(ear,palette.pink,0,.25,.12,.068,.29,.03);moving.push(ear);}
   sphere(head,0xf1dfbd,0,-.19,.43,.41,.26,.18,soft);eyes.push(...face(head,{y:.04,z:.48,spread:.265,cheekY:-.17,cheekSpread:.44,noseY:-.15}));
   for(let i=0;i<7;i++){const a=i/6*Math.PI;sphere(head,palette.white,Math.cos(a)*.44,.34+Math.sin(a)*.12,-.035,.2,.2,.2,soft);}
   scarf(root,accent,2.1,.35);backpack(root,0xba9471);sphere(root,palette.white,0,1.1,-.57,.23,.25,.24,soft);
  }else if(type==='rabbit'){
   for(const x of[-.34,.34]){sphere(root,palette.cream,x,.19,.13,.29,.21,.42,soft);sphere(root,0xf1c9be,x,.18,.43,.15,.09,.055);}
   body=sphere(root,accent,0,.93,0,.6,.72,.48,soft);sphere(root,palette.cream,0,.9,.43,.35,.43,.075,soft);
   head=new THREE.Group();head.position.set(0,1.94,.08);root.add(head);sphere(head,palette.cream,0,0,0,.72,.6,.57,soft);
   for(const side of[-1,1]){const ear=new THREE.Group();ear.position.set(side*.32,.48,-.035);ear.rotation.z=-side*.12;head.add(ear);sphere(ear,palette.cream,0,.38,0,.18,.64,.145,soft);sphere(ear,palette.pink,0,.42,.12,.085,.44,.027);moving.push(ear);}
   eyes.push(...face(head,{y:.04,z:.53,spread:.28,cheekSpread:.48}));
   for(const side of[-1,1]){const arm=sphere(root,palette.cream,side*.64,1.02,.04,.17,.42,.19,soft);arm.rotation.z=-side*.23;moving.push(arm);}
   box(root,0xf8d892,0,.93,.49,.3,.32,.08,.07);sphere(root,0xf4d18c,0,1.38,.45,.065);sphere(root,palette.white,0,.83,-.5,.28,.28,.3,soft);
   scarf(root,0xf1c5a2,1.42,.32);
   const bow=new THREE.Group();bow.position.set(-.53,2.5,.25);sphere(bow,accent,-.1,0,0,.15,.09,.08);sphere(bow,accent,.1,0,0,.15,.09,.08);sphere(bow,0xf5d79d,0,0,.035,.065);root.add(bow);
  }else if(type==='fox'){
   const orange=0xde975f;for(const x of[-.31,.31]){sphere(root,0x825641,x,.25,.08,.23,.27,.3,soft);}
   body=sphere(root,orange,0,1.02,0,.6,.76,.48,soft);sphere(root,0xffe8c5,0,.95,.42,.37,.5,.09,soft);
   head=new THREE.Group();head.position.set(0,2,.08);root.add(head);sphere(head,orange,0,0,0,.76,.6,.57,soft);
   for(const side of[-1,1]){const ear=add(head,triangleGeometry(.47,.67,.13),orange,side*.47,.36,-.08,soft);ear.rotation.z=-side*.12;add(ear,triangleGeometry(.27,.44,.035),0xeeb6aa,0,.1,.14);}
   sphere(head,0xffeccc,-.29,-.19,.45,.4,.29,.16,soft);sphere(head,0xffeccc,.29,-.19,.45,.4,.29,.16,soft);
   eyes.push(...face(head,{y:.085,z:.52,spread:.29,cheekY:-.2,cheekSpread:.5,noseY:-.16}));sphere(head,palette.ink,0,-.1,.71,.105,.075,.065,{roughness:.18});sphere(head,orange,0,.48,.1,.2,.22,.19,soft);
   tail=new THREE.Group();tail.position.set(.68,.65,-.34);tail.rotation.z=-.62;root.add(tail);sphere(tail,orange,0,.45,-.12,.34,.86,.35,soft);sphere(tail,palette.cream,0,1.1,-.12,.32,.37,.32,soft);
   for(const side of[-1,1]){const arm=sphere(root,orange,side*.59,1.08,.12,.16,.39,.18,soft);arm.rotation.z=-side*.2;moving.push(arm);}scarf(root,0x6b9f8b,1.48,.34);backpack(root,0x8f9d77,-.59,.9,-.1);
  }else if(type==='bird'){
   body=sphere(root,0xf2cb69,0,1.02,0,.78,.91,.64,soft);sphere(root,0xffe8a3,0,.83,.53,.51,.54,.1,soft);
   head=new THREE.Group();head.position.set(0,1.42,.1);root.add(head);eyes.push(...face(head,{y:0,z:.48,spread:.29,cheekY:-.22,cheekSpread:.52,noseY:-.19}));sphere(head,0xdc9750,0,-.2,.67,.19,.11,.18,soft);sphere(head,0xe8b365,0,-.27,.64,.15,.045,.13);
   for(const side of[-1,1]){const wing=sphere(root,0xdba74d,side*.75,1.05,.01,.19,.52,.42,soft);wing.rotation.z=-side*.16;moving.push(wing);for(let j=0;j<3;j++)sphere(root,0xd3974e,side*.31+(j-1)*.1,.13,.28,.065,.08,.28);}
   for(let i=0;i<3;i++){const feather=sphere(root,0xe6b353,(i-1)*.13,1.97,-.04,.095,.33,.11,soft);feather.rotation.z=(1-i)*.2;}
   scarf(root,0xd89389,1.29,.37);
  }else if(type==='turtle'){
   body=sphere(root,0xb5c88d,0,.45,-.08,.92,.27,1.07,soft);
   const shell=add(root,new THREE.SphereGeometry(1,32,20,0,Math.PI*2,0,Math.PI/2),0x6b9766,0,.48,-.1,soft);shell.scale.set(.98,.83,1.12);
   const rim=torus(root,0xd4cc89,0,.5,-.1,1,.055);rim.rotation.x=Math.PI/2;rim.scale.y=1.12;
   for(let j=0;j<7;j++){const a=j/6*Math.PI*2,r=j===6?0:.56;const patch=cylinder(root,j%2?0x8cb078:0x80a76d,Math.cos(a)*r,1.14+(r===0?.14:0),Math.sin(a)*r-.1,.27,.29,.055,6);patch.rotation.z=-Math.cos(a)*.24;patch.rotation.x=Math.sin(a)*.24;}
   for(const x of[-.78,.78])for(const z of[-.7,.62])sphere(root,0xa5be82,x,.24,z,.3,.2,.39,soft);
   head=new THREE.Group();head.position.set(0,.98,1.04);root.add(head);sphere(head,0xa7c489,0,0,0,.55,.48,.48,soft);eyes.push(...face(head,{y:.07,z:.41,spread:.245,cheekY:-.16,cheekSpread:.4,noseY:-.1}));
   for(const x of[-.245,.245])torus(head,0x94754d,x,.07,.53,.205,.018);box(head,0x94754d,0,.07,.53,.12,.025,.025,.01);sphere(root,0xb3c98e,0,.42,-1.18,.13,.12,.27,soft);scarf(root,0xe2bd6b,.68,.34);
  }else{
   const tan=0xe4bd85;for(const x of[-.33,.33])sphere(root,palette.cream,x,.21,.17,.28,.23,.37,soft);
   body=sphere(root,accent,0,.99,0,.59,.74,.46,soft);sphere(root,palette.cream,0,.96,.42,.33,.4,.08,soft);
   head=new THREE.Group();head.position.set(0,1.99,.06);root.add(head);sphere(head,tan,0,0,0,.73,.62,.56,soft);
   for(const side of[-1,1]){const ear=add(head,triangleGeometry(.43,.57,.12),tan,side*.46,.39,-.06,soft);ear.rotation.z=-side*.15;add(ear,triangleGeometry(.24,.34,.025),0xedb1a6,0,.08,.13);}
   eyes.push(...face(head,{y:.035,z:.52,spread:.28,cheekY:-.17,cheekSpread:.47}));
   for(const side of[-1,1])for(let j=0;j<2;j++)tube(head,[[side*.39,-.18-j*.065,.52],[side*.6,-.16-j*.08,.5],[side*.8,-.18-j*.1,.46]],.008,0x997d63,10);
   for(const x of[-.19,0,.19])sphere(head,0xc99562,x,.47,.29,.065,.17,.045,soft);
   for(const side of[-1,1]){const arm=sphere(root,tan,side*.6,1.08,.05,.17,.4,.18,soft);arm.rotation.z=-side*.2;moving.push(arm);}tail=tube(root,[[.49,.64,-.33],[.84,.92,-.47],[.91,1.45,-.4],[.71,1.63,-.3]],.105,tan,22);scarf(root,0xcba4bd,1.47,.34);box(root,0xf4d694,0,.97,.49,.28,.3,.075,.07);
  }
  root.userData={type,eyes,head,body,bodyScale:body?.scale.clone(),tail,tailBase:tail?.rotation.z||0,moving};return root;
 }
 function organicRadius(radius,angle,seed){return radius*(1+.075*Math.sin(angle*3+seed*.8)+.035*Math.cos(angle*5-seed*.6)+.018*Math.sin(angle*7+.5));}
 function organicLayer(parent,profile,seed,colors,cap=true){
  const segments=72,positions=[],vertexColors=[],indices=[],color=new THREE.Color();
  profile.forEach(([radius,y],row)=>{for(let j=0;j<segments;j++){const a=j/segments*Math.PI*2,r=organicRadius(radius,a,seed);positions.push(Math.cos(a)*r,y+Math.sin(a*3+seed)*.035,Math.sin(a)*r);color.set(colors[Math.min(row,colors.length-1)]);color.multiplyScalar(.94+.055*Math.sin(a*4+seed)+.025*Math.cos(a*11));vertexColors.push(color.r,color.g,color.b);}});
  for(let row=0;row<profile.length-1;row++)for(let j=0;j<segments;j++){const a=row*segments+j,b=row*segments+(j+1)%segments,c=(row+1)*segments+(j+1)%segments,d=(row+1)*segments+j;indices.push(a,d,b,b,d,c);}
  if(cap){const center=positions.length/3,last=(profile.length-1)*segments;positions.push(0,profile.at(-1)[1]+.075,0);color.set(colors.at(-1));vertexColors.push(color.r,color.g,color.b);for(let j=0;j<segments;j++)indices.push(center,last+(j+1)%segments,last+j);}
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(vertexColors,3));geometry.setIndex(indices);geometry.computeVertexNormals();return add(parent,geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}));
 }
 const shadowMaterial=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uOpacity:{value:.24}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'varying vec2 vUv;uniform float uOpacity;void main(){float d=length((vUv-.5)*2.);float a=1.-smoothstep(.08,1.,d);gl_FragColor=vec4(.12,.24,.16,a*a*uOpacity);}',polygonOffset:true,polygonOffsetFactor:-1});
 function contact(parent,x,z,w,d,y=1.29){const object=add(parent,new THREE.PlaneGeometry(w*2,d*2),shadowMaterial,x,y,z);object.rotation.x=-Math.PI/2;object.castShadow=false;object.receiveShadow=false;object.renderOrder=2;return object;}
 function instances(parent,geometry,color,entries){const object=new THREE.InstancedMesh(geometry,material(color),entries.length),dummy=new THREE.Object3D();entries.forEach((e,i)=>{dummy.position.set(...e.position);dummy.scale.set(...(e.scale||[1,1,1]));dummy.rotation.set(...(e.rotation||[0,0,0]));dummy.updateMatrix();object.setMatrixAt(i,dummy.matrix);if(e.color)object.setColorAt(i,new THREE.Color(e.color));});object.castShadow=true;object.receiveShadow=true;parent.add(object);return object;}
 function seed(n){const x=Math.sin(n*123.432)*43758.5453;return x-Math.floor(x);}
 return {palette,material,add,sphere,box,cylinder,cone,tube,torus,triangleGeometry,createAnimal,organicLayer,organicRadius,contact,instances,seed,sphereGeometry,roundGeometry};
})();

export function animal(type,scarf=0x76aaa0){return IslandToy.createAnimal(type,scarf);}

export class IslandWorld{
 constructor(container,onSelect,onAnimal){
  this.container=container;this.onSelect=onSelect;this.onAnimal=onAnimal;this.yaw=.4;this.pitch=.87;this.zoom=1;this.focused=null;this.target=new THREE.Vector3(0,1,3);this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;this.paused=false;this.groups=[];this.hitMeshes=[];this.decor=new Map();this.ripples=[];this.windowMeshes=[];this.elapsed=0;this.lastTime=0;this.night=false;this.walking=true;
  this.scene=new THREE.Scene();this.scene.background=new THREE.Color(0xa4dadd);this.scene.fog=new THREE.FogExp2(0xa4dadd,.0065);
  this.camera=new THREE.PerspectiveCamera(42,1,.1,350);
  this.quality=IslandWorld.detectQuality();this.maxPixelRatio=this.quality.maxPixelRatio;this.pixelRatio=Math.min(devicePixelRatio,this.maxPixelRatio);this.frameSamples=[];this.needsRender=true;
  this.renderer=new THREE.WebGLRenderer({antialias:this.quality.antialias,alpha:false,powerPreference:this.quality.tier==='low'?'default':'high-performance',stencil:false});this.renderer.setPixelRatio(this.pixelRatio);this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=this.quality.tier==='low'?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;this.renderer.shadowMap.autoUpdate=false;this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.08;
  const canvas=this.renderer.domElement;canvas.setAttribute('aria-label','立體海島與動物夥伴。拖曳轉動視角、滾輪縮放，點擊島上的動物開始學習。');canvas.tabIndex=0;container.prepend(canvas);
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();this.contextLost=true;},false);canvas.addEventListener('webglcontextrestored',()=>{this.contextLost=false;this.renderer.shadowMap.needsUpdate=true;this.invalidate();},false);
  this.ambient=new THREE.HemisphereLight(0xeefaff,0x78976b,1.35);this.scene.add(this.ambient);
  this.sun=new THREE.DirectionalLight(0xfff1d6,3.1);this.sun.position.set(-26,38,24);this.sun.target.position.set(0,0,3);this.sun.castShadow=true;this.sun.shadow.mapSize.set(this.quality.shadowMap,this.quality.shadowMap);Object.assign(this.sun.shadow.camera,{left:-39,right:39,top:39,bottom:-39,near:1,far:115});this.sun.shadow.normalBias=.035;this.sun.shadow.bias=-.0001;this.sun.shadow.radius=3;this.sun.shadow.camera.updateProjectionMatrix();this.scene.add(this.sun,this.sun.target);
  this.fillLight=new THREE.DirectionalLight(0xd5f5ee,.65);this.fillLight.position.set(25,14,-18);this.scene.add(this.fillLight);
  this.makeWater();islands.forEach((data,index)=>this.buildIsland(data,index));this.buildRoutes();this.buildBoat();this.buildClouds();
  this.selection=IslandToy.torus(this.scene,0xfff3b8,0,-1.45,0,6.4,.065);this.selection.rotation.x=Math.PI/2;this.selection.material=new THREE.MeshBasicMaterial({color:0xffe5a0,transparent:true,opacity:.75,toneMapped:false});this.selection.castShadow=false;this.selection.receiveShadow=false;
  this.ray=new THREE.Raycaster();this.pointer=new THREE.Vector2();this.drag=null;this.bind();this.resizeObserver=new ResizeObserver(()=>{if(this._resizeQueued)return;this._resizeQueued=true;requestAnimationFrame(()=>{this._resizeQueued=false;this.resize();});});this.watchPixelRatio();this.resizeObserver.observe(container);this.resize();this.select(0);this.renderer.shadowMap.needsUpdate=true;this.render=this.render.bind(this);requestAnimationFrame(this.render);
 }
 makeWater(){
  const locations=islands.map((d,i)=>new THREE.Vector3(d.position[0],d.position[1],6.05+(i%3)*.04));
  this.waterMaterial=new THREE.ShaderMaterial({uniforms:{uTime:{value:0},uIslands:{value:locations},uDeep:{value:new THREE.Color(0x57b7c3)},uShallow:{value:new THREE.Color(0xa1dfd0)},uFoam:{value:new THREE.Color(0xe5fff2)},uHorizon:{value:new THREE.Color(0xa4dadd)},uNight:{value:0}},vertexShader:`varying vec3 vWorld;varying float vWave;uniform float uTime;void main(){vec3 p=position;float a=sin(p.x*.35+uTime*.65)*cos(p.y*.31-uTime*.45);p.z+=a*.055;vWave=a;vec4 world=modelMatrix*vec4(p,1.);vWorld=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}`,fragmentShader:`uniform float uTime;uniform vec3 uIslands[8];uniform vec3 uDeep;uniform vec3 uShallow;uniform vec3 uFoam;uniform vec3 uHorizon;uniform float uNight;varying vec3 vWorld;varying float vWave;void main(){vec2 p=vWorld.xz;float coast=1000.;for(int i=0;i<8;i++){vec2 delta=p-uIslands[i].xy;float a=atan(delta.y,delta.x);float r=uIslands[i].z*(1.+.065*sin(a*3.+float(i)*.8)+.03*cos(a*5.-float(i)*.6));coast=min(coast,length(delta)-r);}float shore=1.-smoothstep(.0,3.8,coast);vec3 color=mix(uDeep,uShallow,shore*.82+vWave*.025);float strands=sin(p.x*1.3+p.y*.7+uTime*.55)*sin(p.y*1.5-p.x*.3-uTime*.37);float glint=smoothstep(.935,.995,strands)*(.10+shore*.06)*(1.-uNight*.55);color+=vec3(.54,.8,.71)*glint;float foamWave=coast-.18-sin(atan(p.y,p.x)*7.+uTime*.8)*.055;float foam=(1.-smoothstep(.035,.1,abs(foamWave)))*step(0.,coast);float second=(1.-smoothstep(.025,.08,abs(coast-1.1-sin(uTime*.7)*.16)))*.28;color=mix(color,uFoam,foam*.67+second*.32);float horizon=smoothstep(68.,135.,distance(cameraPosition,vWorld));color=mix(color,uHorizon,horizon);gl_FragColor=vec4(color,1.);#include <tonemapping_fragment>\n#include <colorspace_fragment>}`});
  // Shader chunks must start on their own preprocessor lines.
  this.waterMaterial.fragmentShader=this.waterMaterial.fragmentShader.replace(';#include',';\n#include');
  this.water=new THREE.Mesh(new THREE.PlaneGeometry(340,340,110,110),this.waterMaterial);this.water.rotation.x=-Math.PI/2;this.water.position.y=-1.7;this.water.receiveShadow=false;this.scene.add(this.water);
 }
 buildIsland(data,index){
  const T=IslandToy,g=new THREE.Group();g.position.set(data.position[0],0,data.position[1]);this.scene.add(g);
  const beach=T.organicLayer(g,[[5.75,-1.65],[6.08,-1.44],[6.03,-1.1],[5.2,-.83]],index,[0xc4bb91,0xe7d2a0,0xf3dfaf,0xf0d8a2]);
  const cliff=T.organicLayer(g,[[4.72,-1.35],[5.15,-.94],[5.03,-.18],[4.98,.64],[4.8,1.02]],index,[0xb79b79,0xc3a781,0xcdb28b,0xd8bf96,0xcdb68c]);
  const grassColor=new THREE.Color(data.color).lerp(new THREE.Color(0x91bd70),.65);const grass=T.organicLayer(g,[[4.92,.8],[4.91,1.04],[4.66,1.22]],index,[0x6fa76a,grassColor.getHex(),grassColor.getHex()]);
  this.addCoastalRocks(g,index);this.addMeadow(g,index);this.addPath(g,index);this.addDock(g,index);
  this.tree(g,-3.25,-.55,index%3,1.04);this.tree(g,2.65,-2.85,(index+1)%3,.94);this.tree(g,-.1,-3.9,2,.8);
  if(index===4)this.lighthouse(g,-1.7,-1.8,1);else if(index===7)this.tent(g,-1.7,-1.55);else this.house(g,-1.6,-1.65,index);
  const pet=animal(data.animal,index===6?0x8aa7b8:index===7?0xdba5b3:0x78a99a);pet.position.set(1.05,1.28,1.25);pet.rotation.y=.28;const petScale=data.animal==='turtle'?1.62:data.animal==='bird'?1.47:1.22;pet.scale.setScalar(petScale);g.add(pet);const petShadow=T.contact(g,1.05,1.35,data.animal==='turtle'?1.48:.96,.82);
  pet.traverse(object=>{if(object.isMesh){object.userData.animal=true;object.userData.island=index;object.castShadow=false;}});
  this.addBench(g,-2.65,1.15,index);this.addMailbox(g,3,2.1,index);this.addFence(g,index);
  const pole=T.cylinder(g,0xc2a578,-3.55,2.07,2.15,.045,.06,1.7,12);const flag=T.box(g,0xe6d8ae,-3.13,2.64,2.15,.8,.43,.055,.035);T.sphere(g,0xe4c58b,-3.55,2.97,2.15,.09);
  if(index===1)this.teaTable(g,-2.7,2.55);if(index===5)this.crates(g,-.8,-3.0);
  const rippleMaterial=new THREE.LineBasicMaterial({color:0xdffff0,transparent:true,opacity:.46});
  for(let ring=0;ring<2;ring++){const points=[];for(let j=0;j<100;j++){const a=j/100*Math.PI*2,r=T.organicRadius(6.35+ring*.55,a,index);points.push(new THREE.Vector3(Math.cos(a)*r,-1.63,Math.sin(a)*r));}const line=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points),rippleMaterial.clone());g.add(line);this.ripples.push({object:line,index:index+ring*1.4});}
  g.traverse(object=>{if(object.isMesh){object.userData.island=index;this.hitMeshes.push(object);}});
  this.groups.push({g,pet,flag,pole,beach,cliff,grass,baseY:pet.position.y,shadow:petShadow,walk:this.createWalker(data,index,pet)});
 }
 addCoastalRocks(g,index){const T=IslandToy,entries=[];for(let j=0;j<15;j++){const a=j/15*Math.PI*2+.25,r=T.organicRadius(5.55,a,index),s=.19+T.seed(index*50+j)*.18;entries.push({position:[Math.cos(a)*r,-.9,Math.sin(a)*r],scale:[s*1.4,s*.8,s],rotation:[T.seed(j)*.5,a,T.seed(j+3)*.3],color:j%3?0xc5b38f:0xe0ceaa});}T.instances(g,T.sphereGeometry,0xffffff,entries);}
 addMeadow(g,index){
  const T=IslandToy,petals=[],centers=[],stems=[],blades=[];for(let j=0;j<26;j++){const a=j*2.4+index,r=3.15+T.seed(j+index*30)*1.0,x=Math.cos(a)*r,z=Math.sin(a)*r;if(z<-.7&&Math.abs(x)<2.5)continue;const height=.17+T.seed(j+8)*.11;stems.push({position:[x,1.28+height/2,z],scale:[1,height,1]});const flowerColor=[0xf3bfad,0xffe59a,0xfff8dd,0xcfb4cf][(j+index)%4];for(let k=0;k<5;k++){const p=k/5*Math.PI*2;petals.push({position:[x+Math.cos(p)*.105,1.28+height,z+Math.sin(p)*.105],scale:[.092,.046,.092],color:flowerColor});}centers.push({position:[x,1.29+height,z],scale:[.06,.04,.06]});}
  T.instances(g,new THREE.CylinderGeometry(.016,.022,1,5),0x6d9f61,stems);T.instances(g,T.sphereGeometry,0xffffff,petals);T.instances(g,T.sphereGeometry,0xe2b85f,centers);
  for(let j=0;j<55;j++){const a=j*2.38+index,r=2.8+T.seed(j+index*5)*1.7,x=Math.cos(a)*r,z=Math.sin(a)*r;if(z<-.6&&Math.abs(x)<2.4)continue;blades.push({position:[x,1.35,z],scale:[1,.7+T.seed(j)*.8,1],rotation:[.2*Math.sin(j),a,.22*Math.cos(j)],color:j%2?0x82b365:0x6da466});}T.instances(g,new THREE.ConeGeometry(.035,.24,4),0xffffff,blades);
 }
 addPath(g,index){const T=IslandToy,entries=[];for(let j=0;j<8;j++){const z=4.4-j*.56,x=.25+Math.sin(j*.7)*.34;entries.push({position:[x,1.285,z],scale:[.35,.055,.27],rotation:[0,j*.31,0],color:j%2?0xe9ddba:0xf5e8c8});}T.instances(g,T.sphereGeometry,0xffffff,entries);}
 addDock(g){
  const T=IslandToy,planks=[];for(let j=0;j<10;j++)planks.push({position:[.55,-.83,5.55+j*.22],scale:[1,1,1],color:j%2?0xc59a67:0xd4ae79});T.instances(g,T.roundGeometry?T.roundGeometry(1.75,.13,.205,.035):new THREE.BoxGeometry(1.75,.13,.205),0xffffff,planks);
  for(const x of[-.24,1.34])for(const z of[5.6,7.4]){T.cylinder(g,0x9f7750,x,-1.1,z,.065,.075,1.25,12);T.sphere(g,0xc8a471,x,-.45,z,.09,.06,.09);}
  for(const x of[-.24,1.34])T.tube(g,[[x,-.47,5.6],[x,-.63,6.5],[x,-.47,7.4]],.025,0xdfcba7,16);
  for(let j=0;j<6;j++)T.box(g,0xcbb48a,.55,1.13-j*.33,4.38+j*.24,1.38,.15,.34,.04);
 }
 tree(g,x,z,type=0,scale=1){
  const T=IslandToy,tree=new THREE.Group();tree.position.set(x,1.24,z);tree.scale.setScalar(scale);g.add(tree);T.contact(g,x,z,.82*scale,.68*scale);
  T.cylinder(tree,0x97714f,0,1.1,0,.17,.27,2.2,16);T.cylinder(tree,0xab845d,0,.25,0,.3,.37,.25,16);
  T.tube(tree,[[0,1.25,0],[-.42,1.69,.02],[-.57,2.1,0]],.09,0x97714f,10);T.tube(tree,[[0,1.5,0],[.36,1.91,.03],[.52,2.16,0]],.08,0x97714f,10);
  if(type===2){for(let j=0;j<3;j++){const foliage=T.cone(tree,[0x6b9c7a,0x78ab84,0x89b88f][j],0,2.03+j*.6,0,1.12-j*.23,1.62,12);foliage.rotation.y=.1+j*.3;}T.sphere(tree,0x91be95,0,3.7,0,.1,.17,.1);}
  else{const colors=type===1?[0xa4c07e,0xb0ca8a,0x9fbc77]:[0x76ac70,0x87b77b,0x6da369];[[0,2.8,0,1.1,1.1,1],[-.65,2.49,0,.77,.82,.78],[.65,2.56,.04,.78,.85,.78],[.08,2.49,.67,.82,.81,.72],[0,3.36,.02,.74,.73,.7]].forEach((p,j)=>T.sphere(tree,colors[j%3],...p));if(type===1)for(let j=0;j<4;j++){const a=j*Math.PI/2;T.sphere(tree,0xe8a378,Math.cos(a)*.84,2.45+(j%2)*.4,Math.sin(a)*.82,.15,.18,.15,{roughness:.44,clearcoat:.2});}}
 }
 house(g,x,z,index){
  const T=IslandToy,house=new THREE.Group();house.position.set(x,1.25,z);g.add(house);T.contact(g,x,z,1.7,1.35);
  const roof=[0x7eaa91,0xd5927a,0xb49abd,0xc7ad6a,0x739eae,0x8aafa4][index%6];T.box(house,0xd8c5a4,0,.1,0,2.55,.26,2.25,.12);T.box(house,0xffedce,0,1.02,0,2.25,1.8,1.98,.17);
  for(const side of[-1,1]){
   const panel=new THREE.Group();panel.position.set(side*.66,2.17,0);panel.rotation.z=-side*.59;house.add(panel);T.box(panel,roof,0,0,0,1.7,.19,2.55,.085);for(let j=0;j<5;j++)T.box(panel,roof,-.67+j*.33,.115,0,.3,.055,2.49,.025);
   T.box(house,0xd3af7a,side*1.04,.98,1.015,.095,1.65,.09,.025);
  }
  T.box(house,roof,0,2.68,0,.2,.17,2.65,.07);T.box(house,0xd7ba8d,0,.28,1.14,.88,.2,.34,.04);T.box(house,0xb48c62,-.39,.78,1.02,.63,1.2,.11,.18);T.box(house,0xcaa574,-.39,.81,1.09,.48,.97,.06,.14);T.sphere(house,0xe8c876,-.22,.77,1.15,.045);
  this.window(house,.55,1.13,1.045);const sideWindow=new THREE.Group();sideWindow.position.set(1.16,1.1,-.2);sideWindow.rotation.y=Math.PI/2;house.add(sideWindow);this.window(sideWindow,0,0,0,.84);
  T.box(house,0xffe3b0,.55,.65,1.19,.91,.2,.3,.065);for(let j=0;j<3;j++)T.sphere(house,[0xd8a4b1,0xeac16f,0xabc28a][j],.29+j*.25,.81,1.21,.12,.15,.1);
  T.box(house,0xc7a17b,.55,2.44,-.45,.35,.84,.36,.055);T.box(house,0xe1cbb0,.55,2.88,-.45,.47,.15,.47,.045);
  if(index===1||index===5){for(let j=0;j<6;j++)T.box(house,j%2?0xf7e8bb:roof,-.95+j*.38,1.69,1.43,.38,.1,.79,.04);for(const side of[-1,1])T.cylinder(house,0xc2a078,side*1.09,.89,1.68,.035,.045,1.6,10);}
 }
 window(g,x,y,z,scale=1){const T=IslandToy;T.box(g,0xead1a8,x,y,z,.72*scale,.75*scale,.105,.12);const glass=T.box(g,0x9cc9c1,x,y,z+.06,.54*scale,.55*scale,.055,.08,{roughness:.22,clearcoat:.4,emissive:0xffd38c,emissiveIntensity:.06});this.windowMeshes.push(glass);T.box(g,0xffedc8,x,y,z+.103,.04,.54*scale,.035,.012);T.box(g,0xffedc8,x,y,z+.103,.53*scale,.04,.035,.012);}
 lighthouse(g,x,z,scale=1,baseY=1.25){
  const T=IslandToy,tower=new THREE.Group();tower.position.set(x,baseY,z);tower.scale.setScalar(scale);g.add(tower);T.contact(g,x,z,.95*scale,.8*scale,baseY+.025);
  T.cylinder(tower,0xd5c8aa,0,.15,0,1.02,1.1,.3,32);for(let j=0;j<4;j++)T.cylinder(tower,j%2?0xe7a08c:0xfff0d2,0,.58+j*.65,0,.64-j*.035,.68-j*.035,.67,32);
  T.box(tower,0x8b9d8a,0,.66,.66,.37,.72,.07,.15);T.torus(tower,0x9d9d7a,0,2.86,0,.77,.05).rotation.x=Math.PI/2;T.cylinder(tower,0xf4dfb9,0,2.72,0,.84,.84,.12,32);T.cylinder(tower,0xb8d9d0,0,3.16,0,.53,.53,.75,24,{roughness:.2,transparent:true,opacity:.72,clearcoat:.5});for(let j=0;j<6;j++){const a=j/6*Math.PI*2;T.cylinder(tower,0x90a394,Math.cos(a)*.54,3.15,Math.sin(a)*.54,.025,.025,.79,8);}T.sphere(tower,0xffdda2,0,3.14,0,.25,.32,.25,{emissive:0xffc56b,emissiveIntensity:.35});T.cone(tower,0x6f9991,0,3.79,0,.89,.6,24);T.sphere(tower,0xe2bc72,0,4.15,0,.085);
 }
 tent(g,x,z){
  const T=IslandToy,tent=new THREE.Group();tent.position.set(x,1.25,z);g.add(tent);T.contact(g,x,z,1.6,1.3);const shape=new THREE.Shape();shape.moveTo(-1.2,0);shape.lineTo(0,1.93);shape.lineTo(1.2,0);shape.closePath();T.add(tent,new THREE.ExtrudeGeometry(shape,{depth:2,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:3}),0xe5b377,0,0,-1);
  const doorway=T.add(tent,T.triangleGeometry(.9,1.25,.04),0x7b7963,0,.04,1.07);T.tube(tent,[[-1.18,.02,1.08],[0,1.97,1.08],[1.18,.02,1.08]],.045,0xf7d69d,12);T.box(tent,0xbe9a6b,0,.05,1.24,.86,.08,.54,.05);
  const fire=new THREE.Group();fire.position.set(x+.25,1.3,z+3.15);g.add(fire);for(let j=0;j<7;j++){const a=j/7*Math.PI*2;T.sphere(fire,0xbeb49a,Math.cos(a)*.48,0,Math.sin(a)*.48,.17,.11,.15);}for(const a of[-.6,.6]){const log=T.cylinder(fire,0x9b7654,0,.12,0,.09,.1,.7,10);log.rotation.z=Math.PI/2;log.rotation.y=a;}T.sphere(fire,0xf3c572,0,.43,0,.21,.35,.19,{emissive:0xf3aa56,emissiveIntensity:.35});T.cone(fire,0xf6d987,.025,.66,0,.15,.48,12);
 }
 addBench(g,x,z,index){const T=IslandToy;for(const side of[-1,1]){T.box(g,0x97754e,x+side*.48,1.49,z,.1,.55,.56,.035);}for(let j=0;j<3;j++)T.box(g,0xd2ac77,x,1.77,z-.22+j*.2,1.28,.09,.18,.035);for(let j=0;j<2;j++)T.box(g,0xd2ac77,x,2+j*.17,z-.24,1.28,.12,.09,.035);const book=T.box(g,[0x81a78a,0xcba0ab,0x8caac0][index%3],x+.16,1.86,z,.42,.09,.32,.025);T.box(g,0xffefce,x+.16,1.89,z+.025,.35,.025,.27,.008);T.contact(g,x,z,.8,.48);}
 addMailbox(g,x,z,index){const T=IslandToy;T.cylinder(g,0xab885d,x,1.85,z,.055,.07,1.1,12);T.box(g,0xffe4b2,x,2.39,z,.71,.52,.44,.14);T.box(g,[0x89aa8b,0xcd9b8c,0xa9a2bf][index%3],x,2.4,z+.245,.56,.34,.035,.08);T.box(g,0x8b9879,x,2.46,z+.268,.33,.035,.015,.008);T.sphere(g,0xe3bd72,x,2.32,z+.27,.035);}
 addFence(g,index){const T=IslandToy;for(let j=0;j<4;j++){const x=-3.9+j*.62,z=-2.2;T.box(g,0xf3dfb4,x,1.7,z,.115,.94,.12,.055);if(j<3)for(const y of[1.55,1.9])T.box(g,0xebd4a5,x+.31,y,z,.62,.085,.08,.025);}}
 teaTable(g,x,z){const T=IslandToy;T.cylinder(g,0xc39b69,x,1.77,z,.08,.18,.9,16);T.cylinder(g,0xe0bc87,x,2.23,z,.61,.63,.12,32);for(const side of[-1,1]){T.cylinder(g,0xffedca,x+side*.23,2.38,z,.115,.09,.2,20);T.torus(g,0xffedca,x+side*.35,2.4,z,.075,.018).rotation.y=Math.PI/2;}T.sphere(g,0x93b6a1,x,2.42,z-.22,.17,.2,.16);T.cone(g,0x93b6a1,x,2.63,z-.22,.13,.07,20);}
 crates(g,x,z){const T=IslandToy;for(let j=0;j<2;j++){T.box(g,0xc9a271,x+j*.63,1.49,z,.57,.46,.56,.04);for(let k=0;k<3;k++)T.sphere(g,j?0xe4b66f:0xa6bd76,x+j*.63+(k-1)*.13,1.77,z,.105,.115,.1);}}
 buildRoutes(){const T=IslandToy,entries=[];for(let i=0;i<islands.length-1;i++){const a=islands[i].position,b=islands[i+1].position,n=Math.floor(Math.hypot(b[0]-a[0],b[1]-a[1])/.7);for(let j=0;j<n;j++){const t=j/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;if(islands.some(d=>Math.hypot(x-d.position[0],z-d.position[1])<6.9))continue;entries.push({position:[x,-1.61,z],scale:[.055,.022,.055]});}}const dots=T.instances(this.scene,T.sphereGeometry,0xd9f6df,entries);dots.castShadow=false;}
 buildBoat(){const T=IslandToy;this.boat=new THREE.Group();this.boat.position.set(-8,-1.45,-2);this.boat.rotation.y=.4;T.sphere(this.boat,0xb18d64,0,0,0,.54,.21,1.05);T.sphere(this.boat,0xf5e8c7,0,.09,0,.47,.12,.92);T.cylinder(this.boat,0xb3946b,0,.84,0,.035,.04,1.7,12);const shape=new THREE.Shape();shape.moveTo(.06,.08);shape.lineTo(.06,1.45);shape.quadraticCurveTo(.7,1.08,.93,.17);shape.closePath();const sail=new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshStandardMaterial({color:0xffefd1,side:THREE.DoubleSide,roughness:.8}));sail.position.y=.23;this.boat.add(sail);T.torus(this.boat,0xdfa18a,-.39,.18,.25,.13,.04).rotation.y=Math.PI/2;this.scene.add(this.boat);}
 buildClouds(){const T=IslandToy;for(let i=0;i<4;i++){const cloud=new THREE.Group();cloud.position.set([-36,32,-35,34][i],11+i%2*3,[-25,-28,22,26][i]);for(let j=0;j<5;j++){const puff=T.sphere(cloud,0xf6fcf0,(j-2)*.85,Math.sin(j)*.3,0,.95,1.0,.85);puff.material=new THREE.MeshBasicMaterial({color:0xf0faf3,transparent:true,opacity:.7,depthWrite:false,toneMapped:false});puff.castShadow=false;puff.receiveShadow=false;}cloud.scale.setScalar(1.4);this.scene.add(cloud);}}
 bind(){
  const canvas=this.renderer.domElement;canvas.style.touchAction='none';canvas.style.cursor='grab';
  this.touches=new Map();
  const pinchDistance=()=>{const [a,b]=[...this.touches.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
  canvas.addEventListener('pointerdown',event=>{if(this.paused)return;this.touches.set(event.pointerId,{x:event.clientX,y:event.clientY});if(this.touches.size===2){this.pinch={distance:pinchDistance(),zoom:this.zoom};this.drag=null;return;}if(this.touches.size>2)return;this.drag={x:event.clientX,y:event.clientY,yaw:this.yaw,pitch:this.pitch,moved:false};canvas.setPointerCapture(event.pointerId);});
  canvas.addEventListener('pointermove',event=>{if(this.touches.has(event.pointerId))this.touches.set(event.pointerId,{x:event.clientX,y:event.clientY});if(this.pinch&&this.touches.size===2&&!this.paused){this.setZoom(this.pinch.zoom*pinchDistance()/Math.max(1,this.pinch.distance));return;}if(!this.drag||this.paused)return;const dx=event.clientX-this.drag.x,dy=event.clientY-this.drag.y;if(Math.hypot(dx,dy)>6)this.drag.moved=true;if(this.drag.moved){canvas.style.cursor='grabbing';this.yaw=this.drag.yaw-dx*.005;this.pitch=THREE.MathUtils.clamp(this.drag.pitch+dy*.003,.28,1.18);this.updateCamera();}});
  canvas.addEventListener('pointerup',event=>{this.touches.delete(event.pointerId);if(this.pinch){if(this.touches.size<2)this.pinch=null;this.drag=null;return;}if(this.paused){this.drag=null;return;}if(this.drag&&!this.drag.moved){const bounds=canvas.getBoundingClientRect();this.pointer.set((event.clientX-bounds.left)/bounds.width*2-1,-(event.clientY-bounds.top)/bounds.height*2+1);this.ray.setFromCamera(this.pointer,this.camera);const hit=this.ray.intersectObjects(this.hitMeshes,false)[0];if(hit){const i=hit.object.userData.island;this.onSelect(i);if(hit.object.userData.animal){this.greet(i);this.onAnimal(i);}}}this.drag=null;canvas.style.cursor='grab';});
  canvas.addEventListener('pointercancel',event=>{this.touches.delete(event.pointerId);this.pinch=null;this.drag=null;canvas.style.cursor='grab';});
  canvas.addEventListener('wheel',event=>{event.preventDefault();if(!this.paused)this.setZoom(this.zoom*(event.deltaY>0?.93:1.07));},{passive:false});
  canvas.addEventListener('keydown',event=>{if(this.paused)return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','Home'].includes(event.key)){event.preventDefault();if(event.key==='ArrowLeft')this.yaw-=.1;if(event.key==='ArrowRight')this.yaw+=.1;if(event.key==='ArrowUp')this.pitch=Math.min(1.18,this.pitch+.07);if(event.key==='ArrowDown')this.pitch=Math.max(.28,this.pitch-.07);if(event.key==='+')this.setZoom(this.zoom*1.1);if(event.key==='-')this.setZoom(this.zoom/1.1);if(event.key==='Home')this.reset();this.updateCamera();}});
 }
 // ---------- Wandering animals ----------
 createWalker(data,index,pet){
  // Things on the meadow an animal must walk around: [x, z, clearance radius] in island-local units.
  const obstacles=[[-3.25,-.55,.95],[2.65,-2.85,.9],[-.1,-3.9,.8],[-1.6,-1.65,1.75],[-2.65,1.15,.85],[3,2.1,.55],[-3.55,2.15,.5],[-3.1,-2.2,.55],[-2.1,-2.2,.55]];
  if(index===1)obstacles.push([-2.7,2.55,.85]);if(index===5)obstacles.push([-.8,-3,.9]);
  const gait={turtle:{speed:.32,hop:.025,step:5},bird:{speed:.85,hop:.16,step:11},rabbit:{speed:.8,hop:.22,step:8},cat:{speed:.7,hop:.05,step:9},fox:{speed:.75,hop:.05,step:9},alpaca:{speed:.55,hop:.06,step:7}}[data.animal]||{speed:.6,hop:.06,step:8};
  return{x:pet.position.x,z:pet.position.z,heading:pet.rotation.y,targetHeading:pet.rotation.y,tx:pet.position.x,tz:pet.position.z,state:'idle',timer:1+Math.random()*3+index*.35,phase:0,obstacles,gait,seed:index};
 }
 walkable(walk,x,z){
  // Inside the grassy top (organic outline) and away from every obstacle.
  const angle=Math.atan2(z,x),radius=IslandToy.organicRadius(3.55,angle,walk.seed);if(Math.hypot(x,z)>radius)return false;
  return walk.obstacles.every(([ox,oz,r])=>Math.hypot(x-ox,z-oz)>r+.35);
 }
 pickTarget(walk){
  for(let attempt=0;attempt<16;attempt++){
   const angle=Math.random()*Math.PI*2,distance=1+Math.random()*2.4,x=walk.x+Math.cos(angle)*distance,z=walk.z+Math.sin(angle)*distance;
   if(!this.walkable(walk,x,z))continue;let clear=true;for(let k=1;k<=8&&clear;k++){const f=k/8;clear=this.walkable(walk,walk.x+(x-walk.x)*f,walk.z+(z-walk.z)*f);}
   if(clear)return[x,z];
  }
  return null;
 }
 greet(index){
  // When tapped, the animal stops and turns to face the camera for a moment.
  const group=this.groups[index];if(!group)return;const walk=group.walk,world=new THREE.Vector3(walk.x,0,walk.z).add(group.g.position);
  walk.state='greet';walk.timer=3.5;walk.targetHeading=Math.atan2(this.camera.position.x-world.x,this.camera.position.z-world.z);
 }
 setWalking(on){this.walking=!!on;this.invalidate();}
 updateWalkers(delta){
  // In reduced-motion mode animals still stroll, but slower and without hopping or swaying.
  const gentle=this.reduced;let changed=false;
  for(const group of this.groups){
   const walk=group.walk,pet=group.pet;if(!walk)continue;let moving=false;
   if(walk.state==='walk'){
    const dx=walk.tx-walk.x,dz=walk.tz-walk.z,distance=Math.hypot(dx,dz);
    if(distance<.08){walk.state='idle';walk.timer=1.5+Math.random()*3.5;}
    else{walk.targetHeading=Math.atan2(dx,dz);const turn=Math.abs(Math.atan2(Math.sin(walk.targetHeading-walk.heading),Math.cos(walk.targetHeading-walk.heading)));
     if(turn<.7){const step=Math.min(distance,walk.gait.speed*(gentle?.7:1)*delta*(1-turn*.6));walk.x+=Math.sin(walk.heading)*step;walk.z+=Math.cos(walk.heading)*step;moving=true;}}
   }else{walk.timer-=delta;if(walk.timer<=0){const target=this.pickTarget(walk);if(target){[walk.tx,walk.tz]=target;walk.state='walk';}else walk.timer=1;}}
   // Smoothly turn toward the desired heading.
   const diff=Math.atan2(Math.sin(walk.targetHeading-walk.heading),Math.cos(walk.targetHeading-walk.heading));walk.heading+=diff*Math.min(1,delta*4.5);if(moving||Math.abs(diff)>.002)changed=true;
   walk.phase=moving?walk.phase+delta*walk.gait.step:walk.phase*.9;const hop=moving&&!gentle?Math.abs(Math.sin(walk.phase))*walk.gait.hop:0;
   pet.position.set(walk.x,group.baseY+hop,walk.z);pet.rotation.y=walk.heading;pet.rotation.z=moving&&!gentle?Math.sin(walk.phase)*.045:pet.rotation.z*.9;
   if(group.shadow){group.shadow.position.x=walk.x;group.shadow.position.z=walk.z+.1;const squash=1-hop*1.4;group.shadow.scale.set(squash,squash,1);}
  }
  return changed;
 }
 static detectQuality(){
  // Pick a starting quality tier from device hints; adaptResolution() fine-tunes it at runtime.
  const coarse=matchMedia('(pointer: coarse)').matches,small=Math.min(screen.width,screen.height)<=820,cores=navigator.hardwareConcurrency||4,memory=navigator.deviceMemory||4,saver=navigator.connection&&navigator.connection.saveData;
  if(saver||(cores<=4&&coarse)||memory<=2)return{tier:'low',maxPixelRatio:1.25,shadowMap:1024,antialias:false};
  if(coarse||small)return{tier:'medium',maxPixelRatio:1.5,shadowMap:1536,antialias:true};
  return{tier:'high',maxPixelRatio:1.75,shadowMap:2048,antialias:true};
 }
 watchPixelRatio(){const query=matchMedia(`(resolution: ${devicePixelRatio}dppx)`);query.addEventListener('change',()=>{this.pixelRatio=Math.min(devicePixelRatio,this.maxPixelRatio);this.renderer.setPixelRatio(this.pixelRatio);this.resize();this.watchPixelRatio();},{once:true});}
 adaptResolution(delta){
  // Dynamic resolution: lower the pixel ratio when frames are slow, raise it again when there is headroom.
  if(!delta)return;this.frameSamples.push(delta);if(this.frameSamples.length<90)return;const average=this.frameSamples.reduce((a,b)=>a+b,0)/this.frameSamples.length;this.frameSamples.length=0;
  const ceiling=Math.min(devicePixelRatio,this.maxPixelRatio);let next=this.pixelRatio;if(average>1/40)next=Math.max(.75,this.pixelRatio-.25);else if(average<1/57)next=Math.min(ceiling,this.pixelRatio+.125);
  if(Math.abs(next-this.pixelRatio)>.01){this.pixelRatio=next;this.renderer.setPixelRatio(next);const {width,height}=this.container.getBoundingClientRect();if(width>0&&height>0)this.renderer.setSize(width,height);this.invalidate();}
 }
 invalidate(){this.needsRender=true;}
 resize(){const {width,height}=this.container.getBoundingClientRect();if(width<=0||height<=0)return;this.renderer.setSize(width,height);this.camera.aspect=width/height;this.updateCamera();}
 fittedDistance(){
  const direction=new THREE.Vector3(Math.sin(this.yaw)*Math.cos(this.pitch),Math.sin(this.pitch),Math.cos(this.yaw)*Math.cos(this.pitch));
  const right=new THREE.Vector3(Math.cos(this.yaw),0,-Math.sin(this.yaw)),up=new THREE.Vector3().crossVectors(direction,right).normalize();const tangent=Math.tan(THREE.MathUtils.degToRad(this.camera.fov/2));let distance=1;
  const selected=this.focused===null?islands:[islands[this.focused]];for(const data of selected)for(const x of[-6.4,6.4])for(const y of[-1.8,7.3])for(const z of[-6.3,7.7]){const point=new THREE.Vector3(data.position[0]+x,y,data.position[1]+z).sub(this.target),depth=point.dot(direction);distance=Math.max(distance,depth+Math.abs(point.dot(right))/(tangent*this.camera.aspect*.9),depth+Math.abs(point.dot(up))/(tangent*.9));}return distance;
 }
 updateCamera(){if(this.sun&&this._shadowFocus!==this.focused){this._shadowFocus=this.focused;const lightTarget=this.focused===null?new THREE.Vector3(0,0,3):new THREE.Vector3(islands[this.focused].position[0],0,islands[this.focused].position[1]);this.sun.target.position.copy(lightTarget);this.sun.position.copy(lightTarget).add(new THREE.Vector3(-26,38,24));const extent=this.focused===null?39:13;Object.assign(this.sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent});this.sun.shadow.camera.updateProjectionMatrix();this.renderer.shadowMap.needsUpdate=true;}const multiplier=this.focused===null?1:3.7,distance=this.fittedDistance()*multiplier/Math.max(.5,this.zoom);this.camera.position.set(this.target.x+Math.sin(this.yaw)*Math.cos(this.pitch)*distance,this.target.y+Math.sin(this.pitch)*distance,this.target.z+Math.cos(this.yaw)*Math.cos(this.pitch)*distance);this.camera.lookAt(this.target);this.camera.updateProjectionMatrix();this.camera.updateMatrixWorld(true);this.updateLabels();this.invalidate();}
 updateLabels(){if(!this.labels)return;const bounds=this.container.getBoundingClientRect(),point=this._labelPoint||(this._labelPoint=new THREE.Vector3());islands.forEach((data,index)=>{const label=this.labels[index];if(!label)return;point.set(data.position[0]+.3,1.15,data.position[1]+5.25).project(this.camera);label.style.transform=`translate3d(${((point.x+1)/2*bounds.width).toFixed(1)}px,${((1-point.y)/2*bounds.height).toFixed(1)}px,0) translate(-50%,-50%)`;const visible=(this.focused===null||this.focused===index)&&Math.abs(point.x)<1.06&&Math.abs(point.y)<1.06&&point.z<1;label.style.visibility=visible?'visible':'hidden';});}
 setLabels(labels){this.labels=labels;this.updateLabels();}
 setZoom(value){this.zoom=THREE.MathUtils.clamp(value,.65,5.7);this.updateCamera();}
 focus(index){if(!islands[index])return;this.focused=index;this.target.set(islands[index].position[0],1.85,islands[index].position[1]+.4);this.yaw=.4;this.pitch=.55;this.zoom=3.7;this.updateCamera();}
 reset(){this.focused=null;this.target.set(0,1,3);this.yaw=.32;this.pitch=.87;this.zoom=1;this.updateCamera();}
 select(index){if(!islands[index])return;this.selected=index;this.selection.position.set(islands[index].position[0],-1.46,islands[index].position[1]);this.invalidate();if(this.focused!==null&&this.focused!==index)this.focus(index);}
 setBadges(ids){this.groups.forEach((group,index)=>group.flag.material=IslandToy.material(ids.includes(islands[index].id)?0xeac66c:0xe6d8ae,{roughness:.78}));this.invalidate();}
 setNight(night){
  this.night=!!night;this.scene.background.set(night?0x376c78:0xa4dadd);this.scene.fog.color.set(night?0x376c78:0xa4dadd);this.ambient.intensity=night?.76:1.35;this.sun.intensity=night?.78:3.1;this.sun.color.set(night?0xc0d9ef:0xfff1d6);this.fillLight.intensity=night?.35:.65;this.renderer.toneMappingExposure=night?.95:1.08;
  this.waterMaterial.uniforms.uDeep.value.set(night?0x285e70:0x57b7c3);this.waterMaterial.uniforms.uShallow.value.set(night?0x6caaa3:0xa1dfd0);this.waterMaterial.uniforms.uFoam.value.set(night?0xb1d9c9:0xe5fff2);this.waterMaterial.uniforms.uHorizon.value.set(night?0x376c78:0xa4dadd);this.waterMaterial.uniforms.uNight.value=night?1:0;
  this.windowMeshes.forEach(mesh=>{mesh.material.emissiveIntensity=night?.65:.06;});this.renderer.shadowMap.needsUpdate=true;this.invalidate();
 }
 setDecorations(ids){
  const T=IslandToy;for(const id of ids){if(this.decor.has(id))continue;const decor=new THREE.Group();
   if(id==='flowers'){decor.position.set(-2.3,1.27,2.35);for(const x of[-.95,.95])T.cylinder(decor,0x83a270,x,.83,0,.055,.07,1.65,14);const arch=T.add(decor,new THREE.TorusGeometry(.95,.065,8,32,Math.PI),0x83a270,0,1.65,0);for(let j=0;j<10;j++){const a=j/9*Math.PI;T.sphere(decor,j%2?0xf9df9e:0xedb8bb,Math.cos(a)*.95,1.65+Math.sin(a)*.95,.015,.15,.13,.14);}this.groups[0].g.add(decor);}
   if(id==='picnic'){decor.position.set(-2.3,1.3,2.1);T.box(decor,0xffedd1,0,0,0,1.8,.04,1.65,.04);for(const x of[-.65,0,.65])T.box(decor,0xd99e9e,x,.03,0,.2,.015,1.6,.006);T.box(decor,0xc39c6b,.25,.24,-.05,.58,.4,.45,.13);T.torus(decor,0xb88f62,.25,.49,-.05,.22,.035);for(const x of[-.5,-.15])T.sphere(decor,0xe3ba7d,x,.12,.3,.13,.08,.11);this.groups[2].g.add(decor);}
   if(id==='beacon'){this.lighthouse(decor,0,0,.55,-.75);decor.position.set(4.75,0,-1.6);this.groups[4].g.add(decor);}
   this.decor.set(id,decor);this.renderer.shadowMap.needsUpdate=true;this.invalidate();
  }
 }
 setIdle(idle){
  // While a full reading panel covers the map, draw the backdrop at ~15fps instead of 60fps.
  this.idle=!!idle;this.frameSamples.length=0;this.invalidate();
 }
 setPaused(paused){this.paused=!!paused;if(!paused){this.lastTime=0;this.invalidate();}}
 render(time){
  requestAnimationFrame(this.render);const raw=this.lastTime?(time-this.lastTime)/1000:0,delta=Math.min(raw,.05);this.lastTime=time;if(document.hidden||this.paused||this.contextLost){this.lastTime=0;return;}
  // Reduced-motion mode renders only when something changed, which saves battery.
  if(this.walking&&this.updateWalkers(delta)&&this.reduced)this.needsRender=true;
  if(this.reduced&&!this.needsRender)return;if(this.idle&&!this.needsRender&&(this._idleFrame=(this._idleFrame||0)+1)%4)return;this.needsRender=false;if(!this.reduced){if(!this.idle)this.adaptResolution(raw<.25?raw:0);this.elapsed+=delta;const t=this.elapsed;this.waterMaterial.uniforms.uTime.value=t;
   this.groups.forEach((group,index)=>{const pet=group.pet,features=pet.userData,phase=t*1.35+index*.73;if(features.body&&features.bodyScale)features.body.scale.y=features.bodyScale.y*(1+Math.sin(phase)*.011);if(features.head)features.head.rotation.x=Math.sin(phase*.65)*.025;const blink=(t+index*.57)%5.3,open=blink<.15?Math.max(.06,Math.abs(blink-.075)/.075):1;features.eyes.forEach(eye=>eye.scale.y=open);if(features.tail)features.tail.rotation.z=features.tailBase+Math.sin(phase*.7)*.04;});
   this.ripples.forEach(({object,index})=>{const ripple=1+Math.sin(t*.5+index)*.009;object.scale.set(ripple,1,ripple);object.material.opacity=.33+Math.sin(t*.55+index)*.12;});this.boat.position.y=-1.45+Math.sin(t*.9)*.055;this.boat.rotation.z=Math.sin(t*.7)*.025;
  }this.renderer.render(this.scene,this.camera);
 }
}
