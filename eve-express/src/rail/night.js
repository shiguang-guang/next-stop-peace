// Flakes and the light-up sequence run in world space, including the ticket camera.
function sprites(count,vertex,fragment,uniforms){
 const a=new T.BufferGeometry(),pts=[];
 for(let i=0;i<count;i++)pts.push(rand(),rand(),rand());
 attribute(a,'position',pts);
 const obj=new T.Points(a,new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms,depthWrite:false,blending:T.AdditiveBlending,transparent:true}));
 obj.frustumCulled=false;obj.renderOrder=6;scene.add(obj);return obj
}
const fall={t:{value:0},dy:{value:0},px:{value:1},density:{value:1}};
sprites(4700,`
uniform float t,dy,px,density;
varying float flux;
void main(){
 vec3 p=position*vec3(34.,15.,34.)-vec3(17.,0.,17.);
 p.y=mod(p.y-(t*.51+dy)*(.69+.71*position.z),15.);
 p.x+=sin(t*.47+position.y*48.)*.69;
 p.z+=cos(t*.27+position.x*66.)*.38;
 vec4 v=modelViewMatrix*vec4(p,1.);
 float seed=fract(position.z*42.);
 gl_Position=projectionMatrix*v;
 gl_PointSize=clamp((1.07+seed*3.4)*px*11./-v.z,1.,19.);
 flux=step(fract(position.y*21.),density)*(.18+seed*.53)*smoothstep(.45,3.,-v.z)*smoothstep(0.,.33,p.y);
}`,`varying float flux;
void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.89,.938,1.,flux*(1.-smoothstep(.13,1.,d)));}`,fall);
const firework=Array.from({length:8},(_,i)=>{
 const uniforms={u:{value:-1},size:{value:1},colour:{value:rgb([0xffd07c,0xff8878,0xffdca8,0xa3dbff][i%4]).convertLinearToSRGB()}};
 const points=sprites(1512,`
 uniform float u,size;
 varying float flux;
 float rnd(float x){return fract(sin(x*87.11)*8965.43);}
 void main(){
  float id=floor(float(gl_VertexID)/12.),stepNo=mod(float(gl_VertexID),12.);
  float time=max(.0,u-stepNo*.014);
  float a=id*2.3999632,b=(id/126.-.5)*2.;
  float speed=.64+.36*rnd(id);
  vec3 dir=vec3(cos(a)*sqrt(1.-b*b),b,sin(a)*sqrt(1.-b*b));
  vec3 p=dir*speed*3.55*(1.-exp(-3.2*time));
  p.y-=time*time*1.7;
  vec4 v=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*v;
  gl_PointSize=(stepNo<1.?4.1:2.1)*size;
  flux=(1.-stepNo/13.)*(1.-smoothstep(.31,.98,time))*(.75+.23*sin(time*42.+id*7.));
 }`,`uniform vec3 colour;varying float flux;
 void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(colour,flux*(1.-smoothstep(.06,1.,d)));}`,uniforms);
 points.visible=false;
 return {points,uniforms}
});
const fairies=group(pine);
for(let i=0;i<51;i++){
 const u=(i+.5)/51;
 const [x,y,z]=spiral(u);
 glow(fairies,x*1.04,y,z*1.04,.3+.25*u,0xffa038,.8)
}
const starFlash=glow(crown,0,0,.052,2.86,0xff9b27,.2);
const softLight=new T.PointLight(0xffb560,0,7,1.6);softLight.position.set(0,2.93,1.8);scene.add(softLight);
function skyShow(t,pixelScale,a,angle,aspect){
 const e=quiet?0:smooth(a/1.15)*(1-smooth((a-5)/2));
 sky.material.uniforms.clockSky.value=t;sky.material.uniforms.litSky.value=e;
 sky.material.uniforms.luna.value=-min(.414,.283*aspect);
 snowPad.material.uniforms.sunset.value=e;
 fall.t.value=t;fall.dy.value=quiet?0:2.43*(7-clamp(a,0,7));fall.px.value=pixelScale;
 tickPine(t,e);tickSilk(t);
 sun.pixels.value=clamp(pixelScale*1.17,1,5);
 sun.glowLevel.value=(1.24+e*2.4)*(rolling?1.25:1);
 softLight.intensity=(rolling?3:1)+e*7;
 if(wishTag)wishTag.rotation.z=.067*sin(2*phase);
 starFlash.material.opacity=.31+e*.7+.08*sin(phase*2);
 crown.rotation.y=angle;crown.scale.setScalar(1+.29*e);
 fairies.children.forEach((s,i)=>{
  const k=smooth((a-(1-i/51)*1.2)*5);
  s.material.opacity=(.56+.24*sin(phase*3.1+i*1.3))*(.7+k*(rolling?.64:.3))+.85*e*k
 });
 for(const [i,{points,uniforms}] of firework.entries()){
  const u=(a-1.12-i*.632)/1.89;
  points.visible=!quiet&&u>0&&u<1;
  if(!points.visible)continue;
  const x=(i%2?1:-1)*(min(9.4,aspect*6.42)+sin(i*3.56)*min(1.12,.87*aspect));
  points.position.set(x*cos(angle)-10*sin(angle),6.58+2.34*(.5+.5*sin(i*5.3)),-10*cos(angle)-x*sin(angle));
  uniforms.u.value=u;uniforms.size.value=pixelScale;
 }
}
