import {
  WebGLRenderer, Scene, OrthographicCamera, HemisphereLight, DirectionalLight,
  Vector3, CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace,
  ACESFilmicToneMapping, PCFShadowMap, ShadowMaterial, GLTFLoader
} from './vendor/cat-engine.js';
import { TabbyMotion } from './tabby-motion.js';
import { assetUrl } from './art.js';

function addShadows(scene) {
  const ground = new Mesh(new PlaneGeometry(2,2),new ShadowMaterial({opacity:.22,depthWrite:false}));
  ground.rotation.x = -Math.PI/2;
  ground.receiveShadow = true;
  ground.position.y = -.0015;
  scene.add(ground);
  const tex = Object.assign(document.createElement('canvas'),{width:128,height:128});
  const ctx=tex.getContext('2d'), shade=ctx.createRadialGradient(64,64,0,64,64,63);
  shade.addColorStop(0,'rgba(49,34,19,.37)');shade.addColorStop(.47,'rgba(53,39,21,.19)');shade.addColorStop(1,'rgba(57,43,24,0)');
  ctx.fillStyle=shade;ctx.fillRect(0,0,128,128);
  const mat=new MeshBasicMaterial({map:new CanvasTexture(tex),transparent:true,depthWrite:false});
  const patch=new Mesh(new PlaneGeometry(.23,.52),mat);patch.rotation.x=-Math.PI/2;patch.position.set(0,0,-.028);
  scene.add(patch);
}

function shadeLids(material, uniform) {
  const mat=material.clone();
  mat.onBeforeCompile = shader => {
    shader.uniforms.lidClosure=uniform;
    shader.vertexShader='uniform float lidClosure; varying vec2 lidCoords;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n lidCoords=vec2((abs(position.x)-0.0203)/0.0108,(position.y-0.2519)/0.0216);\n transformed.y=0.2627+(position.y-0.2627)*(0.84-0.52*lidClosure);\n transformed.z-=0.0008+0.0016*lidClosure;');
    shader.fragmentShader='uniform float lidClosure; varying vec2 lidCoords;\n'+shader.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>
       float arc=0.09*lidCoords.x*lidCoords.x;
       float edge=1.12-0.99*lidClosure-arc*lidClosure;
       float upper=smoothstep(edge-.028,edge+.024,lidCoords.y);
       float lower=(1.-smoothstep(.11*lidClosure-.03,.11*lidClosure+.02,lidCoords.y))*lidClosure;
       float seam=exp(-38.*abs(lidCoords.y-edge));
       vec3 lid=mix(vec3(.34,.145,.044),vec3(.085,.043,.025),seam);
       diffuseColor.rgb=mix(diffuseColor.rgb,lid,max(upper,lower));`);
  };
  return mat;
}

export class TabbyRoom {
  constructor(stage) {
    this.stage=stage;
    this.markers=[...stage.querySelectorAll('[data-joint]')];
    this.canvas=stage.querySelector('canvas');
    this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  async show() {
    this.stage.hidden=false;
    if(!this.loading) this.loading=this.load().catch(error=>{this.loading=null;throw error;});
    await this.loading;
    if(this.stage.hidden)return false;
    this.motion.reset();this.resize();this.draw(0);
    return true;
  }
  async load() {
    // Decode the GLB before allocating the GPU resources, allowing network retries.
    const gltf=await new GLTFLoader().loadAsync(assetUrl('taro.glb'));
    const renderer=new WebGLRenderer({canvas:this.canvas,alpha:true,antialias:true,powerPreference:'low-power'});
    this.renderer=renderer;
    renderer.setClearColor(0x000000,0);renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.8));
    renderer.outputColorSpace=SRGBColorSpace;renderer.toneMapping=ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFShadowMap;
    this.scene=new Scene();this.scene.add(gltf.scene);
    this.motion=new TabbyMotion(gltf.scene,this.reduced);
    gltf.scene.traverse(obj=>{
      if(!obj.isMesh)return;
      obj.frustumCulled=false;obj.castShadow=true;
      if(obj.material.name==='Eye_Gold')obj.material=shadeLids(obj.material,this.motion.eyeClose);
    });
    this.scene.add(new HemisphereLight(0xfff1d6,0xb4a48b,1.65));
    const sun=new DirectionalLight(0xffe8c4,2.1);
    sun.position.set(-.48,.85,.34);
    sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-.44,right:.44,top:.44,bottom:-.44,near:.05,far:2});
    sun.shadow.radius=2.8;sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0003;sun.shadow.normalBias=.0008;
    this.scene.add(sun);
    const fill=new DirectionalLight(0xf2f6ff,.66);fill.position.set(.55,.34,.56);this.scene.add(fill);
    addShadows(this.scene);
    this.camera=new OrthographicCamera(-1,1,1,-1,.01,3);
    this.camera.position.set(.36,.298,.82);this.camera.lookAt(0,.153,.018);
    this.camera.updateMatrixWorld();
    this.sizeObserver=new ResizeObserver(()=>{if(!this.stage.hidden)this.resize();});
    this.sizeObserver.observe(this.stage);
  }
  resize() {
    const w=this.stage.clientWidth,h=this.stage.clientHeight;
    if(!w||!h||!this.renderer)return;
    const height=Math.max(.425,.35*h/w);
    Object.assign(this.camera,{left:-height*w/h/2,right:height*w/h/2,top:height/2,bottom:-height/2});
    this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false);
  }
  hide() {
    this.stage.hidden=true;this.motion?.reset();
  }
  draw(dt) {
    if(!this.motion||this.stage.hidden)return;
    this.motion.update(dt);
    this.stage.classList.toggle('reacting',!!this.motion.paw||this.motion.chin>.18);
    this.points=this.markers.map(mark=>{
      const part=mark.dataset.joint,side=mark.dataset.side||'L';
      const p=this.motion.anchor(part,side).project(this.camera);
      const x=(1+p.x)*.5*this.stage.clientWidth,y=(1-p.y)*.5*this.stage.clientHeight;
      mark.style.left=x+'px';mark.style.top=y+'px';
      return {part,side:side==='L'?0:1,x,y};
    });
    this.renderer.render(this.scene,this.camera);
  }
  hit(x,y) {
    const radius=Math.max(16,Math.min(35,this.stage.clientHeight*.066));
    let nearest=null,best=1;
    for(const p of this.points||[]){
      const dx=x-p.x,dy=y-p.y,r=p.part==='chin'?radius*1.16:radius;
      const d=(dx*dx+dy*dy)/(r*r);
      if(d<best){nearest=p;best=d;}
    }
    return nearest;
  }
  orient(x) {
    const chin=this.points?.find(p=>p.part==='chin');
    if(!chin)return 0;
    return Math.max(-1,Math.min(1,(x-chin.x)/(this.stage.clientHeight*.12)));
  }
}
