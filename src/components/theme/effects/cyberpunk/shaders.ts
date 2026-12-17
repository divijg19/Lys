import { bridge, lampX, surface } from "./city";

// These unlit shaders author screen colours directly. All positions, including
// light footprints and rain, are in the same metre grid as the architecture.
const signals = `
  uniform vec4 signals;
  #define clockTime signals.x
  #define project signals.y
  #define circuit signals.z
  #define message signals.w
`;
const common = `${signals}
  uniform vec3 accent;
  uniform vec2 district;
  float hash(vec2 p) {
    vec3 q = fract(p.xyx * vec3(.1031,.1030,.0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float noise(vec2 p) {
    vec2 i=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
               mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
  }
  vec3 lightColor(float hue, float station) {
    vec3 c=hue<.5 ? vec3(.08,.84,.98) :
           hue<1.5 ? vec3(1.,.12,.55) : vec3(1.,.58,.28);
    if(station>65. && station<102.)
      c=mix(c,accent,project*(.22+.72*(1.-smoothstep(.5,7.,abs(district.y-station)))));
    return c;
  }
  vec3 mist(vec3 p,vec3 color) {
    float d=length(p-cameraPosition);
    float haze=1.-exp(-d*.009);
    vec3 air=mix(vec3(.12,.21,.31),vec3(.34,.24,.43),
                 smoothstep(0.,42.,p.y));
    return mix(color,air,haze);
  }
`;

export const skyVertex = `
  varying vec3 ray;
  void main() {
    ray=vec3(position.xy/vec2(projectionMatrix[0][0],projectionMatrix[1][1]),-1.)*mat3(viewMatrix);
    gl_Position=vec4(position.xy,1.,1.);
  }
`;
export const skyFragment = `${common}
  varying vec3 ray;
  void main() {
    vec3 dir=normalize(ray);
    vec2 uv=dir.xy*vec2(4.,9.)+vec2(clockTime*.009,0.);
    float vapor=.45*noise(uv)+.28*noise(uv*2.4)+.17*noise(uv*5.5);
    vapor+=district.x>=2. ? .1*noise(uv*12.) : .05;
    float low=1.-smoothstep(.06,.62,dir.y+vapor*.12);
    vec3 air=mix(vec3(.12,.43,.62),vec3(.56,.18,.48),smoothstep(-.48,.6,dir.x));
    float glow=exp(-length((dir.xy-vec2(-.085,.27))*vec2(4.,6.)));
    vec3 sky=mix(vec3(.025,.035,.095),air,low*(.55+.55*vapor));
    sky+=vec3(.65,.33,.18)*glow*(1.15-vapor*.5);
    float cloud=smoothstep(.37,.69,vapor+.065*sin(dir.y*42.+vapor*9.));
    sky=mix(sky,vec3(.065,.085,.18),cloud*smoothstep(.06,.5,dir.y)*.72);
    sky+=vec3(.075,.07,.15)*vapor+vec3(.08,.058,.1)*(1.-cloud)*low;
    if(district.x>=2.)sky+=vec3(.065,.055,.075)*noise(vec2(dir.x*130.,dir.y*2.5))*low;
    gl_FragColor=vec4(sky,1.);
  }
`;

export const facadeVertex = `
  attribute vec3 style;
  varying vec3 world;
  flat varying vec3 face, detail;
  varying vec2 panel;
  ${signals}
  void main(){
    vec4 p=instanceMatrix*vec4(position,1.);
    if(style.x==${surface.cable}.)p.y+=style.y*position.x;
    if(style.x==${surface.train}.) p.x+=p.z < -120. ? mod(clockTime*6.+135.,300.)-150. : mod(clockTime*2.1+12.,62.)-31.;
    if(style.x==${surface.traffic}.) p.x+=mod(clockTime*(style.y>.5?-4.:4.5)+style.z*160.,160.)-80.;
    world=p.xyz;
    face=normal;
    panel=uv;
    detail=style;
    gl_Position=projectionMatrix*viewMatrix*p;
  }
`;

const advertising = `
  uniform sampler2D ads;
  vec3 displayAd(vec2 uv,vec3 tint,float campaign){
    vec2 coord=vec2(.5*uv.x,(3.-campaign+.03+.94*uv.y)*.25);
    if(campaign>=4.)coord=vec2(.5+.25*(mod(campaign,2.)+uv.x),.25*(1.-floor((campaign-4.)*.5)+uv.y));
    float ink=texture2D(ads,coord).r;
    float band=fract(uv.x*.65+uv.y*.12-clockTime*.095+campaign*.23);
    float sweep=smoothstep(.65,1.,band);
    return tint*(.13+.17*sweep+ink*1.22)+vec3(.42*ink*ink);
  }
`;
export const skylineFragment = `${common}${advertising}
  varying vec3 world;
  flat varying vec3 face, detail;
  varying vec2 panel;
  void main(){
    float kind=detail.x;
    float seed=detail.z;
    float d=length(world-cameraPosition);
    vec3 tint=lightColor(detail.y,-world.z);
    vec3 c=vec3(.028,.043,.09)*(.75+seed*.48+face.y*.42+abs(face.x)*.36);
    bool landmark=kind==${surface.crown}.;
    if((kind==${surface.windows}. || landmark) && abs(face.y)<.5){
      vec2 grid=vec2(abs(face.x)>.5 ? world.z:world.x,world.y)*vec2(.96+seed,.94+seed*.47);
      vec2 f=abs(fract(grid)-.5);
      vec2 aa=fwidth(grid);
      vec2 size=landmark ? vec2(.41,.114) : vec2(.24+seed*.135,.115+seed*.074);
      vec2 mask=1.-smoothstep(size-aa*.66,size+aa*.66,f);
      float floorLight=hash(vec2(floor(grid.y),seed));
      float room=hash(floor(grid)+seed*57.);
      vec3 light=mix(tint,vec3(.72,.86,1.),step(.34,floorLight)*.84);
      if(landmark)light=mix(vec3(1.,.52,.28),vec3(.65,.86,1.),step(.44,floorLight));
      float lit=smoothstep(.36,.44,room+.42*(floorLight-.5));
      float occupancy=.83+.17*sin(clockTime*.23+floorLight*52.);
      float farFade=smoothstep(.38,1.,max(aa.x,aa.y));
      c+=light*mix(mask.x*mask.y*lit*occupancy,.056,farFade)*(.28+.47*floorLight);
      c+=tint*.05*(1.-f.x)*step(.86,seed);
      c+=vec3(.02,.035,.06)*smoothstep(.37,.49,f.y);
    }else if(kind==${surface.strip}.){
      c+=tint*.87;
    }else if(kind==${surface.beacon}.){
      c+=tint*(.8+.6*sin(clockTime*1.7+seed*40.));
    }else if(kind==${surface.train}.){
      c+=vec3(.95,.8,.5)*step(.23,fract(panel.x*21.))*step(abs(panel.y-.5),.19);
      c+=vec3(.95,.95,1.)*smoothstep(.975,.995,panel.x);
      // Crop the NIGHT LINE lettering from campaign 07 onto the moving carriage.
      vec2 board=(panel-vec2(.68,.5))/vec2(.22,.78)+.5;
      if(face.z>.5 && all(lessThan(abs(board-.5),vec2(.5)))){
        vec2 label=(vec2(157.,139.)+vec2(188.,35.)*board)/vec2(1024.,512.);
        float ink=texture2D(ads,label).r;
        c=vec3(.012,.054,.11)+vec3(.65,1.42,1.65)*ink;
      }
    }else if(kind==${surface.expressway}.){
      c+=vec3(.29,.41,.57)*step(.87,fract(world.x*.21))*step(.68,panel.y);
    }else if(kind==${surface.traffic}.){
      c+=mix(vec3(.94,.74,.46),vec3(1.,.12,.19),detail.y)*(.35+.65*step(.26,abs(panel.x-.5)));
    }
    if(kind==${surface.advert}. && face.z>.5)c=displayAd(panel,tint,seed);
    float fog=1.-exp(-max(0.,d-26.)*.008);
    float valley=1.-smoothstep(-24.,-2.,world.y);
    vec3 air=mix(vec3(.095,.34,.54),vec3(.42,.15,.41),smoothstep(-60.,62.,world.x));
    float veil=fog*(.24+.71*smoothstep(60.,195.,d))+valley*.31;
    float layer=1.-smoothstep(0.,6.,abs(world.y-22.-3.*sin(world.x*.16+clockTime*.036)));
    if(layer>0. && district.x>=2.){
      float wisp=noise(world.xy*vec2(.067,.25)+vec2(clockTime*.026,0.));
      veil+=layer*wisp*wisp*.48;
    }
    air+=vec3(.048,.06,.14)*layer;
    c=mix(c,air,min(.94,veil));
    c+=vec3(.012,.065,.09)*valley;
    gl_FragColor=vec4(c,1.);
  }
`;

export const waterFragment = `${common}
  varying vec3 world;
  void main(){
    vec2 p=world.xz;
    float wave=noise(p*vec2(1.,4.)+clockTime*.33);
    float x=p.x+3.*(wave-.5);
    float depth=(cameraPosition.z-p.y)/max(1.,cameraPosition.z+209.);
    vec3 c=vec3(.027,.09,.16);
    c+=vec3(.68,.31,.15)*exp(-abs(x+9.*depth)*.46)*wave;
    c+=vec3(.08,.46,.56)*exp(-abs(x-5.)*.44)*wave;
    c+=vec3(.48,.11,.3)*exp(-abs(x-11.)*.53)*wave;
    gl_FragColor=vec4(c,1.);
  }
`;

export const facadeFragment = `${common}${advertising}
  uniform vec4 sources[4];
  varying vec3 world;
  flat varying vec3 face, detail;
  varying vec2 panel;
  void main(){
    float kind=detail.x, seed=detail.z;
    vec3 lamp=lightColor(detail.y,-world.z);
    vec2 p=vec2(abs(face.x)>.5 ? world.z : world.x,world.y);
    float blocks=.65+.35*min(seed,1.);
    vec3 c=vec3(.045,.068,.112)*blocks*(1.+face.y*.35+abs(face.z)*.38);
    float distanceToEye=length(world-cameraPosition);
    float closeUp=1.-smoothstep(10.,28.,distanceToEye);
    if(kind==${surface.windows}. || kind==${surface.train}.){
      vec2 grid=p*vec2(.69+.24*seed,.46);
      if(kind==${surface.train}.) grid=panel*vec2(12.,1.);
      vec2 f=abs(fract(grid)-.5);
      vec2 aa=max(fwidth(grid),vec2(.002));
      vec2 win=1.-smoothstep(vec2(.32,.245)-aa,vec2(.32,.245)+aa,f);
      float room=hash(floor(grid)+seed*83.);
      vec3 tint=room>.9?vec3(.96,.58,.32):vec3(.26,.64,.84);
      float lit=kind==${surface.train}. ? .65 : step(.73,room)*(.2+.29*hash(floor(grid)));
      if(district.x>=2. && closeUp>0. && kind==${surface.windows}.){
        // Offset the interior layer behind fixed frames as the eye passes.
        vec3 eye=(cameraPosition-world)/max(1.,distanceToEye);
        vec2 inside=fract(grid-vec2(eye.z,eye.y)*.12);
        float shade=step(.5,room)*smoothstep(.46,.56,inside.y);
        float blinds=step(.38,fract(inside.y*14.))*(1.-smoothstep(.012,.046,aa.y));
        lit*=1.-closeUp*(shade*blinds*.52+.47*step(inside.y,.35));
        lit*=mix(1.,smoothstep(.009,.022,f.x),closeUp);
        c+=vec3(.025,.048,.068)*closeUp*step(.35,f.x)*step(f.x,.38);
      }
      if(abs(face.y)<.5) c+=win.x*win.y*(tint*lit+vec3(.018,.028,.045));
      c+=vec3(.02,.035,.055)*smoothstep(.41,.48,f.y);
    }else if(kind==${surface.sign}. && face.z>.5){
      float column=panel.y>.5 ? floor(seed/8.) : mod(seed,8.);
      vec2 coord=vec2(.5+(column+.025+.95*panel.x)/16.,.5+.5*panel.y);
      float glyph=texture2D(ads,coord).r;
      float sweep=fract(panel.y+clockTime*.12+seed*.37);
      c+=lamp*(.09+glyph*(1.12+.28*sweep))+.33*glyph;
    }else if(kind==${surface.mural}. && abs(face.x)>.5){
      c=displayAd(panel,lamp,seed);
    }else if(kind==${surface.glass}.){
      vec2 mullion=abs(fract(p*vec2(.58,.32))-.5);
      float gap=1.-step(.46,max(mullion.x,mullion.y));
      float inside=hash(vec2(floor(p.x*.58),seed));
      float sill=smoothstep(.11,.25,panel.y)*(.55+.45*panel.y);
      float shelf=step(mullion.y,.016)+step(abs(mullion.y-.16),.015);
      c+=lamp*(.09+.28*inside)*gap*sill*(1.-.72*shelf);
      c+=vec3(.044,.07,.085)*gap*(.5+.5*sin(p.x*3.+cameraPosition.z));
    }else if(kind==${surface.grille}.){
      float slots=smoothstep(.48,.6,fract(p.y*9.))*(1.-smoothstep(.015,.06,fwidth(p.y)));
      vec2 rim=abs(panel-.5);
      c+=vec3(.045,.065,.092)*(slots+.55*step(.46,max(rim.x,rim.y)));
      c+=vec3(.1,.14,.2)*step(.487,rim.x);
    }else if(kind==${surface.wall}.){
      vec2 seam=abs(fract(p*vec2(.77,.51))-.5);
      c*=1.-.35*step(.481,max(seam.x,seam.y))*closeUp;
      c+=vec3(.02,.045,.065)*closeUp*step(.452,seam.x);
    }else if(kind==${surface.strip}.){
      float pulse=1.-smoothstep(0.,2.,abs(-world.z-45.-circuit*37.));
      pulse*=1.-step(.999,circuit);
      c+=lamp*(.52+.46*pulse);
    }else if(kind==${surface.rail}.){
      c+=lamp*(.25+.75*(1.-smoothstep(.1,1.6,abs(world.x+9.-message*18.))));
    }else if(kind==${surface.beacon}.){
      c+=lamp*(.52+.42*sin(clockTime*1.8+seed*22.));
    }
    if(kind==${surface.advert}. && face.z>.5)c=displayAd(panel,lamp,seed);
    // Local light spill from the sign on the wall behind it.
    if(abs(face.x)>.5 && abs(world.x)<8. && kind!=${surface.sign}.){
      c+=vec3(.027,.034,.047)*exp(-abs(world.y-3.55)*2.);
      for(int i=0;i<4;i++){
        vec4 s=sources[i];
        vec3 offset=(world-s.xzy)*vec3(.7,.44,.67);
        float spill=max(0.,1.-dot(offset,offset)*.09);
        c+=lightColor(s.w,-s.y)*spill*spill*.17;
      }
    }
    gl_FragColor=vec4(mist(world,c),1.);
  }
`;

export const streetVertex = `
  varying vec3 world;
  void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    world=p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
  }
`;
export const streetFragment = `${common}
  uniform vec4 sources[4];
  varying vec3 world;
  void main(){
    vec2 p=world.xz;
    vec3 eye=cameraPosition-world;
    float d=length(eye);
    float grit=noise(p*vec2(9.,42.));
    float puddle=smoothstep(.15,.85,noise(p*vec2(1.2,2.6)));
    float ripple=grit-.5+.14*sin(p.y*22.+clockTime*2.);
    float seam=step(.984,fract(p.y*.48));
    float curb=smoothstep(3.9,3.96,abs(p.x));
    vec3 c=vec3(.044,.067,.105)*(.84+.33*grit+.45*curb-.42*seam);
    c+=vec3(.09,.13,.16)*(1.-smoothstep(.02,.055,abs(abs(p.x)-3.75)));
    if(d<18. && district.x>=2.){
      vec2 tile=floor(p*1.4);
      float phase=fract(clockTime*.77+hash(tile));
      vec2 center=.26+.48*vec2(hash(tile+2.),hash(tile+5.));
      float radius=length(fract(p*1.4)-center);
      float ring=1.-smoothstep(.008,.036,abs(radius-.43*phase));
      c+=vec3(.067,.11,.14)*ring*(1.-smoothstep(.1,.6,phase))*puddle*(1.-smoothstep(6.,18.,d));
    }
    float drain=1.-smoothstep(.076,.085,abs(abs(p.x)-3.46));
    c*=1.-drain*(.23+.6*step(.23,fract(p.y*6.)));
    for(int i=0;i<4;i++){
      vec4 source=sources[i];
      // Intersect a mirrored ray with the plane of each projecting sign.
      float k=(cameraPosition.z-source.y)/max(.01,eye.z);
      vec2 hit=vec2(cameraPosition.x-eye.x*k,eye.y*(k-1.));
      vec2 delta=hit-vec2(source.x,source.z);
      delta.x+=ripple*(.65+abs(delta.y)*.16);
      float streak=1./(1.+delta.x*delta.x*2.4+delta.y*delta.y*.24);
      float reach=(1.-smoothstep(11.,26.,abs(cameraPosition.z-source.y)))*smoothstep(.86,1.2,k);
      c+=lightColor(source.w,-source.y)*reach*streak*(.23+.6*puddle+.14*grit);
    }
    c+=smoothstep(98.,109.,-p.y)*mix(vec3(.02,.19,.28),vec3(.24,.07,.18),smoothstep(-5.,5.,p.x))*puddle;
    gl_FragColor=vec4(mist(world,c),1.);
  }
`;

export const glowVertex = `
  attribute vec3 style;
  varying vec2 v;
  flat varying vec3 detail;
  void main(){
    v=uv*2.-1.;
    detail=style;
    gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);
  }
`;
export const glowFragment = `${common}
  varying vec2 v;
  flat varying vec3 detail;
  void main(){
    float halo=max(0.,1.-length(v));
    vec3 color=lightColor(detail.x,detail.y);
    if(detail.z>1.5){
      halo*=.62;
    }else if(detail.z>.5){
      float vapor=noise(vec2(v.x*3.,v.y*2.-clockTime*.48));
      halo*=vapor*.79;
      color=vec3(.38,.55,.74);
    }
    gl_FragColor=vec4(color,halo*halo*.58);
  }
`;

export const rainVertex = `
  attribute vec3 drop;
  ${common}
  uniform vec4 sources[4];
  varying vec3 glint;
  varying float strength;
  void main(){
    vec3 p=drop*vec3(14.,16.,18.);
    p.y-=clockTime*(6.+drop.x*3.);
    p.x+=clockTime*.32;
    p=mod(p-cameraPosition,vec3(14.,16.,18.))-vec3(7.,8.,18.)+cameraPosition;
    float depth=cameraPosition.z-p.z;
    strength=smoothstep(.6,2.,depth)*(1.-smoothstep(11.,18.,depth));
    strength*=smoothstep(2.5,3.5,abs(p.z+${bridge}.));
    strength*=.12+.2*smoothstep(2.5,${lampX},abs(p.x));
    glint=vec3(.5,.72,.9);
    for(int i=0;i<4;i++){
      vec4 s=sources[i];
      vec3 d=p-s.xzy;
      glint=mix(glint,lightColor(s.w,-s.y),.9/(1.+dot(d,d)*.12));
    }
    p.xy+=position.xy*vec2(.009+depth*.001,.11+drop.y*.13);
    p.x-=position.y*.014;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }
`;
export const rainFragment = `
  varying float strength;
  varying vec3 glint;
  void main(){ gl_FragColor=vec4(glint,strength); }
`;
