import { BufferAttribute, DoubleSide, ShaderMaterial, WebGLRenderTarget } from './vendor/cat-engine.js';
import { modelParts } from './tabby-parts.js';

const code = (part, side) => 2 + 2*modelParts.indexOf(part) + side;

// All measurements are in this tabby's bind space, so turning the head or lifting a
// leg never changes which part of the surface the player touched.
function markSurface(mesh) {
  const g=mesh.geometry, position=g.attributes.position;
  const indices=g.attributes.skinIndex, weights=g.attributes.skinWeight;
  const groups=mesh.skeleton.bones.map(({name})=>{
    if(name.startsWith('Tail'))return 1;
    if(name.startsWith('Ear_'))return 2;
    if(name.startsWith('Front_'))return name.endsWith('_R')?4:3;
    if(name.startsWith('Hind_'))return name.endsWith('_R')?6:5;
    if(name==='Head'||name==='Jaw'||name==='Neck2')return 7;
    return 0;
  });
  const tags=new Uint8Array(position.count), influence=new Float32Array(8);
  const whiskers=mesh.material.name==='Whisker';
  for(let i=0;i<tags.length;i++){
    influence.fill(0);
    for(let j=0;j<4;j++)influence[groups[indices.getComponent(i,j)]]+=weights.getComponent(i,j);
    const x=position.getX(i), y=position.getY(i), z=position.getZ(i);
    const dx=x-.0517,dz=z-.1762;
    const across=.6294*dx-.7771*dz, forward=.7771*dx+.6294*dz;
    const faceSide=across<0?1:0;
    let part,side=x<-.009?1:0;
    if(whiskers){part='cheek';side=faceSide;}
    else if(influence[1]>.24){part='tail';}
    else if(influence[2]>.17){part='ear';side=faceSide;}
    else if(influence[3]+influence[4]>.48){part='paw';side=Number(influence[4]>influence[3]);}
    else if(influence[5]+influence[6]>.48){part='hind';side=Number(influence[6]>influence[5]);}
    else if(influence[7]>.48){
      side=faceSide;
      if((across/.011)**2+((y-.2614)/.009)**2+(forward/.014)**2<1)part='nose';
      else if(y<.2555&&y>.236&&Math.abs(across)<.028&&forward>-.027)part='chin';
      else if(y>.281||y>.267&&Math.abs(across)<.013)part='head';
      else if(y>.247)part='cheek';
      else part='chest';
    } else if(y>.223)part='back';
    else if(z>.065)part='chest';
    else if(y<.158)part='belly';
    else part='flank';
    tags[i]=code(part,side);
  }
  g.setAttribute('touchZone',new BufferAttribute(tags,1));
  mesh.layers.enable(1);
}

export class TabbyPicker {
  constructor(model, camera) {
    model.traverse(mesh=>{if(mesh.isSkinnedMesh)markSurface(mesh);});
    this.camera=camera.clone();
    this.camera.layers.set(1);
    this.target=new WebGLRenderTarget(1,1,{depthBuffer:true,stencilBuffer:false});
    this.pixel=new Uint8Array(4);
    this.material=new ShaderMaterial({
      side:DoubleSide,toneMapped:false,
      vertexShader:`
        #include <common>
        #include <morphtarget_pars_vertex>
        #include <skinning_pars_vertex>
        attribute float touchZone;
        flat varying float zone;
        void main(){
          zone=touchZone;
          #include <skinbase_vertex>
          #include <begin_vertex>
          #include <morphtarget_vertex>
          #include <skinning_vertex>
          #include <project_vertex>
        }`,
      fragmentShader:`
        flat varying float zone;
        void main(){gl_FragColor=vec4(zone/255.0,0.0,0.0,1.0);}`
    });
  }
  hit(renderer,scene,camera,x,y,w,h){
    if(x<0||y<0||x>=w||y>=h||!w||!h)return null;
    // Zoom the pick camera onto one screen pixel. Depth testing selects the visible
    // triangle, using exactly the same skeleton and eyelid morph as the beauty pass.
    const pick=this.camera;
    Object.assign(pick,{left:camera.left,right:camera.right,top:camera.top,bottom:camera.bottom});
    pick.position.copy(camera.position);pick.quaternion.copy(camera.quaternion);
    pick.setViewOffset(w,h,Math.floor(x),Math.floor(y),1,1);
    const target=renderer.getRenderTarget(), override=scene.overrideMaterial;
    const shadows=renderer.shadowMap.autoUpdate;
    try {
      scene.overrideMaterial=this.material;
      renderer.shadowMap.autoUpdate=false;
      renderer.setRenderTarget(this.target);
      renderer.render(scene,pick);
      renderer.readRenderTargetPixels(this.target,0,0,1,1,this.pixel);
    } finally {
      renderer.setRenderTarget(target);
      renderer.shadowMap.autoUpdate=shadows;
      scene.overrideMaterial=override;
    }
    const value=this.pixel[0]-2;
    return this.pixel[3]&&value>=0&&value<modelParts.length*2
      ? {part:modelParts[value>>1],side:value&1} : null;
  }
}
