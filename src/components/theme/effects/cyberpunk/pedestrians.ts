// One instanced batch: the odd quad under each walker lies on the street
// and carries a short, broken reflection. No rig, skinning or shadow map.
export const walkVertex = `
uniform vec4 signals;
uniform vec2 district;
varying vec2 local;
flat varying vec4 gait;
flat varying vec3 rim;
void main(){
 int index=gl_InstanceID/2;
 bool reflection=gl_InstanceID%2==1;
 float id=float(index);
 float seed=fract(id*.618034+.31);
 float side=mod(id,2.)==0.?-1.:1.;
 // Four interleaved lanes; phase the groups so smaller quality tiers cover the whole street.
 float pace=.77+.56*seed;
 float travel=27.+mod((index<2?60.+id*3.2:id*30.53+11.)+signals.x*pace,84.);
 // Round the corner on a two-metre arc before walking out behind the wall.
 float turn=clamp((travel-104.)*.5,0.,1.570796);
 float station=min(travel,104.)+2.*sin(turn);
 float x=side*(3.35+seed*.58+.075*sin(station*.8+id)+2.*(1.-cos(turn))+max(0.,travel-107.14159));
 float stepPhase=signals.x*pace*5.3+id*14.;
 float depth=station+cameraPosition.z;
 float height=1.56+.32*fract(2.18*seed);
 float alpha=smoothstep(3.8,6.8,depth)*(1.-smoothstep(25.,36.,depth))*smoothstep(27.,32.,station);
 if(district.x<1. && index>=6 || district.x<2. && index>=12)alpha=0.;
 alpha*=1.-smoothstep(7.,8.,abs(x));
 if(alpha<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 local=vec2(position.x*.85,(position.y+.5)*1.18);
 vec3 p=vec3(x,0.,-station);
 // Reverse winding on the horizontal quad so its top is visible.
 p.x+=(reflection?-local.x:local.x)*height;
 if(reflection){p.z+=local.y*2.7;p.y+=.009;}
 else p.y+=local.y*height;
 gait=vec4(stepPhase,seed,alpha,reflection?1.:0.);
 rim=side<0.?vec3(.13,.68,.95):vec3(.94,.11,.56);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
export const walkFragment = `
varying vec2 local;
flat varying vec4 gait;
flat varying vec3 rim;
float limb(vec2 p,vec2 a,vec2 b,float width){
 vec2 axis=b-a;
 return length(p-a-axis*clamp(dot(p-a,axis)/dot(axis,axis),0.,1.))-width;
}
void main(){
 vec2 p=local;
 float phase=gait.x,seed=gait.y;
 float alpha=gait.z;
 float stride=sin(phase);
 if(gait.w>.5){
   float rain=fract(sin(floor(p.y*71.)*37.72)*917.1);
   float shadow=exp(-p.x*p.x*34.-p.y*2.8);
   gl_FragColor=vec4(.004,.008,.022,alpha*shadow*(.65+.35*rain));return;
 }
 float bob=.013*abs(stride);
 p.x-=.016*stride*p.y+.016*sin(phase*.5)*p.y;
 float y=p.y-bob;
 float head=length(vec2(p.x,y-.908)*vec2(1.,.81))-.061;
 float neck=limb(p,vec2(0.,.799),vec2(0.,.896),.042);
 float width=.137+.018*sin(13.*seed)+.006*stride;
 float coat=max(abs(p.x)-width-.13*max(.52-y,0.),y-.78);
 float shoulders=length(vec2(p.x,y-.773)*vec2(.47,1.))-.068;
 float shape=min(min(head,neck),min(coat,shoulders));
 if(seed>.76){
   shape=min(shape,limb(p,vec2(.126,.56),vec2(.126,1.05),.006));
   shape=min(shape,max(length(vec2(p.x-.046,(y-.94)*1.96))-.358,.97-y));
 }
 float mist=1.-smoothstep(.0,.57,p.y);
 float aa=fwidth(shape)+.022+.125*mist;
 float mask=(1.-smoothstep(-aa,aa,shape))*(.91-.74*mist);
 float edge=smoothstep(-.009-aa,.003,shape)*(.58+.42*sin(6.*y));
 vec3 c=vec3(.014,.02,.046)+rim*(.023+.26*edge);
 gl_FragColor=vec4(c,alpha*mask);
}`;
