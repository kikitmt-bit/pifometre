// Marionnettes d'objets à visage humain. Chaque scène renvoie [glsl, matières, caméra].
const f = (x) => typeof x === "string" ? x : (+x).toFixed(4), v3 = (a) => `vec3(${a.map(f).join(",")})`;
const COMMUN = `
float e2(vec2 p,vec2 r){float a=length(p/r),b=length(p/(r*r));return a<.001?-min(r.x,r.y):a*(a-1.)/b;}
float b2(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
const vec3 OE=vec3(.34,.10,.32);const float OR=.228;
float paup(vec3 q,float sg,float ouv,float bas){vec3 e=q-vec3(sg*OE.x,OE.yz);float L=length(e),c=abs(L-(OR+.016))-.024;
  float h=smax(c,ouv*OR-dot(e,normalize(vec3(sg*.10,1.,.12))),.025);
  float b=smax(c,dot(e,normalize(vec3(sg*.06,1.,-.10)))+bas*OR,.025);return min(h,b);}
float cils(vec3 q,float sg,float ouv){vec3 e=q-vec3(sg*OE.x,OE.yz);return max(max(abs(dot(e,normalize(vec3(sg*.10,1.,.12)))-ouv*OR+.004)-.010,abs(length(e)-OR-.026)-.020),-e.z);}
float peau0(vec3 q){vec3 s=vec3(sqrt(q.x*q.x+.0016),q.yz);
  float f=ell(q,vec3(0,0,-.10),vec3(.78,1.0,.66));
  f=smin(f,ell(s,vec3(.42,-.34,.27),vec3(.32,.33,.27)),.22);
  f=smin(f,ell(q,vec3(0,-.80,.30),vec3(.25,.18,.24)),.16);
  f=smin(f,ell(q,vec3(0,-.50,.34),vec3(.32,.22,.22)),.14);
  f=smin(f,ell(s,vec3(.30,.37,.38),vec3(.25,.10,.15)),.16);
  f=smax(f,-ell(s,vec3(.34,.10,.80),vec3(.28,.215,.36)),.12);
  float n=cone(q,vec3(0,.26,.50),vec3(0,-.13,.84),.072,.122);
  n=smin(n,sph(q,vec3(0,-.18,.87),.146),.08);n=smin(n,ell(s,vec3(.132,-.215,.72),vec3(.088,.076,.11)),.05);
  f=smin(f,n,.09);
  f=smax(f,-ell(s,vec3(.068,-.305,.80),vec3(.040,.040,.062)),.025);
  f=smax(f,-cap(s,vec3(.205,-.19,.70),vec3(.375,-.55,.57),.012),.075);
  f=smax(f,-cap(s,vec3(.16,-.055,.67),vec3(.43,-.145,.62),.004),.050);
  f=smax(f,-cap(q,vec3(0,-.315,.70),vec3(0,-.40,.68),.012),.045);
  f=smax(f,-cap(s,vec3(.045,.30,.62),vec3(.035,.44,.58),.004),.045);
  f=smax(f,-cap(q+vec3(0,.10*q.x*q.x,0),vec3(-.34,.60,.50),vec3(.34,.60,.50),.004),.055);
  f=smax(f,-cap(q+vec3(0,.10*q.x*q.x,0),vec3(-.26,.72,.42),vec3(.26,.72,.42),.004),.050);
  return f;}
float trou(vec3 q){return ell(q,vec3(0,0,-.10),vec3(.775,.995,1.2));}
vec3 iris(vec3 q,vec2 rg,vec3 ci,float lo){float sg=sign(q.x);rg.x-=sg*lo;vec3 n=normalize(q-vec3(sg*OE.x,OE.yz)),g=normalize(vec3(rg,1.));float a=acos(clamp(dot(n,g),-1.,1.));
  vec3 u=normalize(cross(vec3(0,1,0),g)),w=cross(g,u);float th=atan(dot(n,w),dot(n,u));
  vec3 c=mix(vec3(.90,.87,.82),vec3(.80,.52,.46),smoothstep(.62,1.35,a));
  float ve=abs(bruit(vec3(th*5.+3.*bruit(n*7.),a*3.,sg*4.))-.5);c=mix(c,vec3(.62,.12,.10),.55*smoothstep(.035,.0,ve)*smoothstep(.62,1.0,a));
  float fi=bruit(vec3(cos(th)*9.,sin(th)*9.,a*2.))*.6+bruit(vec3(cos(th)*24.,sin(th)*24.,a*3.))*.4;
  vec3 ir=ci*mix(.45,1.7,fi);ir=mix(ir,ci*vec3(1.5,1.2,.7)*1.2,smoothstep(.34,.18,a)*.5);ir*=mix(1.,.18,smoothstep(.40,.50,a));
  c=mix(ir,c,smoothstep(.485,.53,a));return mix(vec3(.006,.004,.006),c,smoothstep(.185,.21,a));}
vec3 teint(vec3 q,vec3 c,vec3 fard,float ouvG,float ouvD){vec3 s=vec3(abs(q.x),q.yz);
  c*=mix(.88,1.10,bruit(q*6.));c*=mix(.93,1.05,bruit(q*42.));
  c=mix(c,c*vec3(1.18,.52,.46),.55*smoothstep(.30,.04,length((s-vec3(.46,-.24,.52))*vec3(1.,1.25,.6))));
  c=mix(c,c*vec3(1.15,.55,.48),.55*smoothstep(.19,.05,length(q-vec3(0,-.20,.98))));
  c=mix(c,c*vec3(.74,.58,.70),.55*smoothstep(.20,.05,length((s-vec3(.32,-.085,.60))*vec3(.75,1.7,.5))));
  float hh=q.x<0.?ouvG:ouvD;vec3 e=s-OE;float up=smoothstep(hh*OR-.01,hh*OR+.03,e.y)*smoothstep(.33,.23,length(e.xy*vec2(.88,1.)));
  c=mix(c,fard*mix(.85,1.1,bruit(q*30.)),.80*up*step(0.,e.z));
  return c;}
`;
export class Scene {
  constructor() { this.mats = []; this.glob = COMMUN; this.map = ""; this.paint = ""; this.n = 0; this.vis = []; }
  mat(c, b = 0.15, m = 0) { return this.mats.push([c, b, m]) - 1; }
  U(e, m) { this.map += `U(${e},${m}.)\n`; }
  visage({ c, s = 1, inc = 0, tour = 0, ouv = [0.3, 0.3], bas = 0.62, regard = [0, 0], bouche = "pincee", courbe = 0, sourcil = [0.44, 0.50, 0.44, 0.50], peau = "#E0A988", fard = "#8FB9C4", levre = "#B5283C", poil = "#4A2E1E", oeil = "#3F7F9C", cils = 1, louche = 0, nez = 0, beance = 0 }) {
    this.vis.push([c, s]); const k = ++this.n, P = this.mat(peau, 0.32), L = this.mat(levre, 0.8), O = this.mat("#FFFFFF", 0.95), B = this.mat(poil, 0.12), N = this.mat("#120A0C", 0.5), D = this.mat("#EFE3C8", 0.8), T = this.mat("#2A070A", 0.4);
    const lin = (h) => { const n = parseInt(h.slice(1), 16); return v3([n >> 16, (n >> 8) & 255, n & 255].map((v) => (v / 255) ** 2.2)); };
    this.glob += `vec3 vq${k}(vec3 p){vec3 q=(p-${v3(c)})/${f(s)};q.xy=rot(${f(inc)})*q.xy;q.xz=rot(${f(tour)})*q.xz;return q;}\n`;
    let m = `{vec3 q=vq${k}(p);float lo=ell(q,vec3(0,0,.05),vec3(.92,1.12,1.10));${nez ? `lo=min(lo,cap(q,vec3(0,0,.95),vec3(0,${f(nez)},1.0),.20));` : ""}if(lo<.10){vec3 s=vec3(abs(q.x),q.yz);float d0=d;d/=${f(s)};float f=peau0(q);vec3 b=vec3(q.x,q.y-(${f(courbe)})*q.x*q.x,q.z);\n`;
    if (bouche === "dents") {
      m += `float bo=e2(b.xy-vec2(0,-.475),vec2(.225,.070));f=smax(f,-max(bo,.30-q.z),.03);
        U(max(max(f-.02,ell(q,vec3(0,-.45,.33),vec3(.36,.24,.225))),bo-.03),${D}.)
        U(max(f+.12,bo-.03),${T}.)
        {float r=abs(bo-.026)-.034;float z=abs(ell(q,vec3(0,-.50,.34),vec3(.36,.26,.265)))-.028;U(smax(max(r,.3-q.z),z,.03),${L}.)}\n`;
    } else {
      const e = bouche === "o" ? 0.03 : 0, H = (x) => beance ? `(${f(x)}+${beance})` : f(x + e), Bs = (x) => beance ? `(${f(x)}-${beance})` : f(x - e);
      m += `f=smax(f,-cap(b,vec3(-.29,-.478,.58),vec3(.29,-.478,.58),.004),.05);
        {vec3 g=vec3(abs(b.x),b.yz);float lh=smin(ell(g,vec3(.080,${H(-0.448)},.555),vec3(.135,.046,.075)),cone(g,vec3(.06,${H(-0.452)},.550),vec3(.300,-.476,.468),.036,.012),.03);
        float lb=ell(b,vec3(0,${Bs(-0.522)},.548),vec3(.205,.052,.078));lb=smin(lb,cone(g,vec3(.10,${Bs(-0.512)},.545),vec3(.285,-.480,.470),.034,.012),.03);
        float l=min(lh,lb);l+=.0012*sin(b.x*120.);U(l*.9,${L}.)${beance ? `if(${beance}>.004)U(ell(b,vec3(0,-.482,.535),vec3(.12+${beance}*1.5,.006+${beance}*1.25,.090)),${T}.)` : bouche === "o" ? `U(ell(b,vec3(0,-.482,.50),vec3(.12,.035,.07)),${T}.)` : ""}}\n`;
    }
    m += `float pp=min(paup(q,-1.,${f(ouv[0])},${f(bas)}),paup(q,1.,${f(ouv[1])},${f(bas)}));f=smin(f,pp,.035);${nez ? `f=smin(f,cone(q,vec3(0,-.14,.90),vec3(0,${f(nez)},1.0),.150,.050),.07);` : ""}U(f,${P}.)
      U(length(s-OE)-OR,${O}.)
      ${cils ? `U(min(cils(q,-1.,${f(ouv[0])}),cils(q,1.,${f(ouv[1])})),${N}.)` : ""}
      {float so=min(min(cone(q,vec3(-.13,${f(sourcil[0])},.545),vec3(-.36,${f(sourcil[1])},.535),.040,.034),cone(q,vec3(-.36,${f(sourcil[1])},.535),vec3(-.56,${f(sourcil[1] - 0.10)},.38),.034,.010)),min(cone(q,vec3(.13,${f(sourcil[2])},.545),vec3(.36,${f(sourcil[3])},.535),.040,.034),cone(q,vec3(.36,${f(sourcil[3])},.535),vec3(.56,${f(sourcil[3] - 0.10)},.38),.034,.010)));
      so+=.004*sin(q.x*230.-q.y*150.*sign(q.x))+.026*(bruit(q*vec3(75.,24.,24.))-.5);U(so*.6,${B}.)}
      d=min(d0,d*${f(s)});}else d=min(d,lo*.9*${f(s)});}\n`;
    this.map += m;
    this.paint += `if(m==${O}){c=iris(vq${k}(p),vec2(${f(regard[0])},${f(regard[1])}),${lin(oeil)},${f(louche)});}
      if(m==${P}){c=teint(vq${k}(p),c,${lin(fard)},${f(ouv[0])},${f(ouv[1])});}
      ${nez ? `if(m==${P}){vec3 q=vq${k}(p);float l=smoothstep(.10,.75,q.y)*smoothstep(.72,.80,q.z);c=mix(c,vec3(.62,.030,.018),l);bri=mix(bri,.95,l);}` : ""}
      if(m==${D}){vec3 q=vq${k}(p);float g=abs(fract(q.x*13.5)-.5);c=mix(vec3(.25,.12,.07),c,smoothstep(.0,.09,.5-g));c*=mix(.80,1.05,hash(vec3(floor(q.x*13.5),2.,3.)));c=mix(c,vec3(.60,.20,.18),smoothstep(-.425,-.40,q.y));}\n`;
    return k;
  }
  fin(cam) {
    return [`${this.glob}
float map(vec3 p){float d=1e5;gm=0.;
${this.map}return d;}
void peinture(int m,vec3 p,vec3 n,inout vec3 c,inout float bri,inout float met){
${this.paint}}
void verres(vec3 ro,vec3 rd,float t,inout vec3 k){}`, this.mats, cam, this.vis];
  }
}
// ---------- les objets (base posée en y = by, centre x, z)
export function rape(S, x, by, z, e, v = {}) { // e : échelle ; hauteur 4.0 e
  const A = S.mat("#B9C2C6", 0.55, 0.62), R = S.mat("#C9301F", 0.85), k = S.n + 1, cy = by + 1.95 * e;
  S.glob += `vec3 rp${k}(vec3 p){return (p-${v3([x, by, z])})/${f(e)};}\n`;
  S.map += `{vec3 g=rp${k}(p);if(length(g-vec3(0,2.3,0))<3.3){float h=clamp(g.y/3.9,0.,1.),w=mix(1.42,.98,h),pr=mix(.95,.62,h);
    float o=max(b2(g.xz,vec2(w,pr),.16),abs(g.y-1.95)-1.95);o=smax(o,abs(g.y-1.95)-1.93,.08);
    vec3 q=vq${k}(p);float ho=e2(q.xy+vec2(0,.03),vec2(.79,1.0));
    vec2 ce=vec2(g.x/(w/1.42)/.40,g.y/.36);ce.x+=.5*mod(floor(ce.y),2.);vec2 id=floor(ce),l=(fract(ce)-.5)*vec2(.40,.36);
    vec3 qc=vq${k}(p-vec3(l,0.)*${f(e)});float zone=max(abs(g.x-l.x)/w-.86,max(abs(g.y-l.y-1.95)-1.62,.27-e2(qc.xy+vec2(0,.03),vec2(.79,1.0))));
    if(g.z>0.&&zone<0.){vec3 bq=vec3(l,g.z-pr);float bu=ell(bq,vec3(0,0,-.005),vec3(.115,.085,.085));bu=max(bu,-(ell(bq,vec3(0,-.055,.03),vec3(.085,.060,.085))));o=min(smin(o,bu,.03),bu);o=max(o,-ell(bq,vec3(0,-.045,0.),vec3(.085,.040,.08)));}
    float bord=max(abs(ho)-.050,abs(g.z-pr-.02)-.10)-.02;o=smax(o,-max(ho,-(g.z)),.03);o=smin(o,bord,.05);
    o=min(o,max(abs(b2(g.xz,vec2(w+.03,pr+.03),.18))-.03,abs(g.y-.10)-.10)-.01);
    U(o*.62*${f(e)},${A}.)
    vec3 m=vec3(abs(g.x),g.yz);float an=min(cap(m,vec3(.52,3.8,0),vec3(.52,4.35,0),.13),max(torz(g,vec3(0,4.35,0),.52,.13),4.35-g.y));U(an*${f(e)},${R}.)
    U(min(boite(m,vec3(.52,3.93,0),vec3(.20,.06,.24),.04),9.)*${f(e)},${A}.)
  }else d=min(d,(length(g-vec3(0,2.3,0))-3.0)*${f(e)});}\n`;
  S.paint += `if(m==${A}){vec3 g=rp${k}(p);c*=mix(.80,1.08,bruit(vec3(g.x*3.,g.y*40.,g.z*3.)));c=mix(c,vec3(.32,.20,.12),.35*smoothstep(.62,.9,bruit(g*2.6)));bri*=.8;}\n`;
  S.visage({ c: [x, cy + 0.18 * e, z + 0.50 * e], s: 0.94 * e, peau: "#DDA585", fard: "#5E93A8", levre: "#A81F38", poil: "#5B3A24", oeil: "#3E8FB4", ouv: [0.20, 0.20], sourcil: [0.40, 0.53, 0.40, 0.53], courbe: -0.55, ...v });
}
export function biscotte(S, x, by, z, e, v = {}) {
  const A = S.mat("#D99A4E", 0.06), k = S.n + 1;
  S.glob += `vec3 bi${k}(vec3 p){vec3 g=(p-${v3([x, by, z])})/${f(e)};g.xy=rot(${f(v.penche || 0)})*g.xy;return g;}
float mie${k}(vec2 u){float a=b2(u-vec2(0,1.35),vec2(1.22,1.36),.34);a=smin(a,length((vec2(abs(u.x),u.y)-vec2(.66,2.30))*vec2(.92,1.))-.86,.22);return a;}\n`;
  S.map += `{vec3 g=bi${k}(p);if(length(g-vec3(0,1.6,0))<2.6){float a=mie${k}(g.xy);vec2 w=vec2(a+.10,abs(g.z)-.36+.10);float o=length(max(w,0.))+min(max(w.x,w.y),0.)-.10;
    float cr=smoothstep(-.02,-.22,a);if(o<.2)o+=cr*(.085*smoothstep(.62,.80,bruit(g*4.3))*smoothstep(.3,.6,bruit(g*9.+2.))+.045*smoothstep(.60,.80,bruit(g*11.+4.))+.018*bruit(g*24.)+.008*bruit(g*50.));o+=(1.-cr)*.02*bruit(g*9.);
    o=smax(o,-(trou(vq${k}(p))-.015),.06);U(o*.66*${f(e)},${A}.)}else d=min(d,(length(g-vec3(0,1.6,0))-2.35)*${f(e)});}\n`;
  S.paint += `if(m==${A}){vec3 g=bi${k}(p);float a=mie${k}(g.xy);vec3 mi=vec3(.80,.50,.20)*mix(.72,1.12,bruit(g*4.));mi=mix(mi,vec3(.50,.23,.06),smoothstep(.5,.85,bruit(g*2.1+3.))*.6);mi=mix(mi,vec3(.36,.15,.04),.60*smoothstep(.62,.80,bruit(g*4.3)));c=mix(vec3(.27,.095,.022)*mix(.8,1.2,bruit(g*7.)),mi,smoothstep(-.03,-.20,a)*smoothstep(.10,.20,g.z));}\n`;
  S.visage({ c: [x, by + 1.62 * e, z - 0.02], s: 0.92 * e, peau: "#E6B184", fard: "#B06A35", levre: "#B8493A", poil: "#7A4A1E", oeil: "#6A4A1C", bouche: "dents", courbe: 0.5, ouv: [0.62, 0.62], bas: 0.70, sourcil: [0.58, 0.52, 0.58, 0.52], ...v });
}
export function ail(S, x, by, z, e, v = {}) {
  const A = S.mat("#E9DCD6", 0.4), k = S.n + 1;
  S.glob += `vec3 ai${k}(vec3 p){vec3 g=(p-${v3([x, by, z])})/${f(e)};return g;}\n`;
  S.map += `{vec3 g=ai${k}(p);if(length(g-vec3(0,1.9,0))<3.1){float th=atan(g.x,g.z),h=smoothstep(3.0,1.2,g.y);float cot=pow(abs(sin(th*4.5+.785)),.55);
    float o=ell(g,vec3(0,1.38,0),vec3(1.62,1.42,1.36))+(.17*(1.-cot))*h;
    vec3 t=g-vec3(.10*smoothstep(2.2,3.9,g.y),0,0);float ti=cone(t,vec3(0,2.2,0),vec3(.06,3.75,0),.46,.17)+.03*sin(th*9.+g.y*2.);ti=smax(ti,g.y-3.72,.04);
    o=smin(o,ti,.75);o+=.008*sin(th*60.+bruit(g*3.)*8.);
    o=smax(o,-(trou(vq${k}(p))-.015),.09);U(o*.62*${f(e)},${A}.)}else d=min(d,(length(g-vec3(0,1.9,0))-2.8)*${f(e)});}\n`;
  S.paint += `if(m==${A}){vec3 g=ai${k}(p);float th=atan(g.x,g.z);float st=bruit(vec3(th*13.,g.y*.7,1.))*.6+bruit(vec3(th*32.,g.y*1.3,5.))*.4;c=mix(c,vec3(.36,.10,.30),.80*smoothstep(.50,.78,st)*smoothstep(-.2,1.4,g.y)*smoothstep(3.6,2.1,g.y));c=mix(c,vec3(.62,.47,.26),smoothstep(2.6,3.5,g.y));c*=mix(.86,1.06,bruit(g*8.));if(g.y>3.70)c=vec3(.42,.28,.12);}\n`;
  S.visage({ c: [x, by + 1.42 * e, z + 0.86 * e], s: 0.96 * e, peau: "#E2B49C", fard: "#8A5A94", levre: "#6E1F48", poil: "#6B5560", oeil: "#6D4A86", ouv: [0.28, 0.28], sourcil: [0.47, 0.50, 0.47, 0.50], ...v });
}
export function oeuf(S, x, by, z, e, v = {}) {
  const A = S.mat("#E9C6A2", 0.35), C = S.mat("#2C5F8C", 0.85), k = S.n + 1;
  S.glob += `vec3 oe${k}(vec3 p){return (p-${v3([x, by, z])})/${f(e)};}\n`;
  S.map += `{vec3 g=oe${k}(p);if(length(g-vec3(0,1.9,0))<2.9){float o=ell(g,vec3(0,2.15,0),vec3(1.24,mix(1.35,1.72,step(2.15,g.y)),1.20));
    float zi=g.y-3.12-.13*abs(fract(atan(g.x,g.z)*1.75)-.5)*4.+.13;o=smax(o,-(abs(zi)-.012),.03);
    o=smax(o,-(trou(vq${k}(p))-.015),.07);U(o*.8*${f(e)},${A}.)
    float y=g.y;float r=y>.75?mix(.98,1.30,(y-.75)/.55):mix(1.0,.42,smoothstep(0.,.5,y))+.5*smoothstep(.45,.75,y);float cu=max(length(g.xz)-r,abs(y-.65)-.65);cu=max(cu,-(length(g.xz)-1.12+(y<1.05?9.:0.)));U(cu*.55*${f(e)},${C}.)
  }else d=min(d,(length(g-vec3(0,1.9,0))-2.6)*${f(e)});}\n`;
  S.paint += `if(m==${A}){vec3 g=oe${k}(p);c*=mix(.9,1.06,bruit(g*5.));c=mix(c,vec3(.42,.20,.09),.7*smoothstep(.74,.80,bruit(g*11.)));}
    if(m==${C}){vec3 g=oe${k}(p);if(g.y>.86&&g.y<1.10)c=vec3(.86,.82,.72);}\n`;
  S.visage({ c: [x, by + 2.02 * e, z + 0.70 * e], s: 0.80 * e, peau: "#E9BD98", fard: "#C08A72", levre: "#B84A58", poil: "#9A6233", oeil: "#6B4523", bouche: "o", ouv: [0.86, 0.86], bas: 0.80, sourcil: [0.60, 0.58, 0.60, 0.58], ...v });
}
export function glacon(S, x, by, z, e, v = {}) {
  const A = S.mat("#BFE0EA", 1.0, 0.18), G = S.mat("#D8F2FA", 1.0, 0.1), k = S.n + 1;
  S.glob += `vec3 gl${k}(vec3 p){vec3 g=(p-${v3([x, by, z])})/${f(e)};g.xz=rot(.22)*g.xz;return g;}\n`;
  S.map += `{vec3 g=gl${k}(p);if(length(g-vec3(0,1.3,0))<3.){float o=boite(g,vec3(0,1.3,-.35),vec3(1.32,1.32,1.10),.30)+.06*(bruit(g*1.6)-.5);o=smax(o,-(trou(vq${k}(p))-.015),.08);U(o*.8*${f(e)},${A}.)
    U(ell(vec3(abs(g.x-.1),g.yz),vec3(1.30,.02,.2),vec3(.55,.05,.6))*${f(e)}*.7,${G}.) }else d=min(d,(length(g-vec3(0,1.3,0))-2.6)*${f(e)});}\n`;
  S.paint += `if(m==${A}){vec3 g=gl${k}(p);float b=bruit(g*3.)*.6+bruit(g*9.)*.4;c=mix(c,vec3(.95,.98,1.),smoothstep(.45,.75,b));c=mix(c,vec3(.25,.50,.62),.5*smoothstep(.5,.2,b));}\n`;
  S.visage({ c: [x, by + 1.34 * e, z + 0.52 * e], s: 0.86 * e, peau: "#B9C6D2", fard: "#5C86A8", levre: "#5E6F9A", poil: "#4C6478", oeil: "#5B8FA8", ouv: [0.5, 0.5], sourcil: [0.62, 0.50, 0.62, 0.50], courbe: -0.8, ...v });
}

export function eponge(S, x, by, z, e, v = {}) {
  const A = S.mat("#E9BB3C", 0.08), G = S.mat("#2E6A40", 0.05), k = S.n + 1;
  S.glob += `vec3 ep${k}(vec3 p){vec3 g=(p-${v3([x, by, z])})/${f(e)};g.xz=rot(-.10)*g.xz;return g;}\n`;
  S.map += `{vec3 g=ep${k}(p);if(length(g-vec3(0,1.7,0))<2.9){float w=1.34-.13*smoothstep(1.2,0.,abs(g.y-1.35))+.05*sin(g.y*1.7);
    float o=boite(g,vec3(0,1.45,0),vec3(w,1.45,.80),.24)+.05*(bruit(g*1.3)-.5);if(o<.2){o+=.13*smoothstep(.64,.80,bruit(g*5.2))+.07*smoothstep(.62,.78,bruit(g*11.+3.))+.03*smoothstep(.55,.75,bruit(g*24.));}
    o=smax(o,-(trou(vq${k}(p))-.015),.07);U(o*.60*${f(e)},${A}.)
    float pa=boite(g,vec3(0,3.06,0),vec3(1.33,.23,.80),.10);if(pa<.2)pa+=.07*(bruit(g*17.)-.5)+.05*(bruit(g*vec3(60.,20.,60.))-.5);U(pa*.55*${f(e)},${G}.)}else d=min(d,(length(g-vec3(0,1.7,0))-2.55)*${f(e)});}\n`;
  S.paint += `if(m==${A}){vec3 g=ep${k}(p);c*=mix(.72,1.10,bruit(g*3.));c=mix(c,vec3(.42,.20,.03),.75*smoothstep(.66,.82,bruit(g*5.2)));c=mix(c,vec3(.45,.24,.05),.5*smoothstep(.62,.78,bruit(g*11.+3.)));}
    if(m==${G}){vec3 g=ep${k}(p);c*=mix(.5,1.6,bruit(g*vec3(50.,18.,50.)));}\n`;
  S.visage({ c: [x, by + 1.50 * e, z + 0.46 * e], s: 0.90 * e, peau: "#E3B07E", fard: "#7E8F3C", levre: "#A8463C", poil: "#6A5120", oeil: "#5E7A34", ouv: [0.34, 0.34], bas: 0.55, sourcil: [0.46, 0.47, 0.46, 0.47], courbe: -0.45, ...v });
}
// un rouleau de papier : le visage est dans le tube, une feuille pend sur le côté
export function rouleau(S, x, by, z, e, v = {}) {
  const A = S.mat("#F1EADF", 0.08), K = S.mat("#9A7448", 0.10), k = S.n + 1;
  S.glob += `vec3 ro${k}(vec3 p){vec3 g=(p-${v3([x, by, z])})/${f(e)};g.xz=rot(.34)*(g.xz);g.y-=1.72;return g;}\n`;
  S.map += `{vec3 g=ro${k}(p);if(length(g)<3.){float r=length(g.xy),o=max(r-1.72-.012*sin(atan(g.x,g.y)*3.),abs(g.z)-.80);o=smax(o,abs(g.z)-.79,.10);
    float t=max(abs(r-1.02)-.055,abs(g.z-.02)-.83);o=smax(o,-(max(r-1.06,-g.z-.5)),.03);U(o*.8*${f(e)},${A}.)U(t*.8*${f(e)},${K}.)
    float bx=1.735+.10*smoothstep(0.,-1.7,g.y)-.05*sin(g.y*3.2)*smoothstep(0.,-1.,g.y);vec2 u=vec2(abs(g.x-bx)-.014,max(g.y,-1.74-g.y));float fe=max(max(u.x,u.y),abs(g.z)-.78);U(fe*.6*${f(e)},${A}.)}else d=min(d,(length(g)-2.45)*${f(e)});}\n`;
  S.paint += `if(m==${A}){vec3 g=ro${k}(p);float r=length(g.xy);if(g.z>.60&&r<1.70)c*=mix(.72,1.03,smoothstep(.12,.34,abs(fract(r*11.+.06*sin(atan(g.x,g.y)*2.))-.5)));c*=mix(.94,1.03,bruit(g*34.));if(g.x>1.66&&g.y<.05){c*=mix(.70,1.,smoothstep(.0,.03,abs(g.y+.95)));}}
    if(m==${K})c*=mix(.8,1.1,bruit(p*30.));\n`;
  S.visage({ c: [x - 0.17 * e, by + 1.70 * e, z + 0.40 * e], s: 1.02 * e, tour: -0.10, peau: "#E8BFA6", fard: "#A9A0B8", levre: "#C0606A", poil: "#8A7466", oeil: "#5C7C93", ouv: [0.76, 0.76], bas: 0.72, sourcil: [0.62, 0.50, 0.62, 0.50], courbe: -0.7, ...v });
}
export function patate(S, x, by, z, e, v = {}) {
  const A = S.mat("#B98A4C", 0.12), G = S.mat("#CDB7C4", 0.35), k = S.n + 1;
  S.glob += `vec3 pa${k}(vec3 p){vec3 g=(p-${v3([x, by, z])})/${f(e)};g.xy=rot(.05)*g.xy;return g;}\n`;
  S.map += `{vec3 g=pa${k}(p);if(length(g-vec3(0,1.9,0))<2.9){vec3 q=g;q.x+=.13*sin(g.y*1.5+.4);float o=ell(q,vec3(0,1.62,0),vec3(1.42,1.70,1.16));o=smin(o,ell(q,vec3(.42,2.55,-.05),vec3(.86,.80,.80)),.6);
    if(o<.4){o+=.13*(bruit(g*1.7+2.)-.5)+.012*bruit(g*26.);for(int i=0;i<6;i++){float a=float(i)*2.4+.7;vec3 h=vec3(sin(a)*1.18,1.55+1.25*cos(a*1.3),.62+.25*sin(a*3.));o=smax(o,-(length((g-h)*vec3(1.,1.8,1.))-.11),.09);}}
    o=smax(o,-(trou(vq${k}(p))-.015),.09);U(o*.72*${f(e)},${A}.)
    float ge=cone(g,vec3(.30,3.12,.10),vec3(.22,3.62,.16),.10,.075);ge=min(ge,cone(g,vec3(.22,3.62,.16),vec3(.40,3.98,.20),.075,.10));ge=min(ge,cone(g,vec3(.75,3.00,.10),vec3(1.05,3.42,.18),.085,.10));ge=min(ge,cone(g,vec3(-.42,3.02,.15),vec3(-.66,3.40,.20),.080,.060));ge=min(ge,cone(g,vec3(-.66,3.40,.20),vec3(-.58,3.66,.24),.060,.085));ge=min(ge,cone(g,vec3(1.35,1.75,.35),vec3(1.72,1.98,.42),.075,.09));
    U(smin(ge,o,.05)>=o?9.:ge*.8*${f(e)},${G}.)}else d=min(d,(length(g-vec3(0,1.9,0))-2.35)*${f(e)});}\n`;
  S.paint += `if(m==${A}){vec3 g=pa${k}(p);c*=mix(.66,1.12,bruit(g*3.2));c=mix(c,vec3(.20,.10,.035),.65*smoothstep(.60,.80,bruit(g*7.5+4.)));c=mix(c,vec3(.72,.52,.26),.4*smoothstep(.62,.85,bruit(g*2.1+9.)));c*=mix(.85,1.05,bruit(g*40.));}
    if(m==${G}){vec3 g=pa${k}(p);c=mix(c,vec3(.36,.14,.34),smoothstep(3.3,3.9,g.y+.25*bruit(g*8.)));}\n`;
  S.visage({ c: [x, by + 1.52 * e, z + 0.68 * e], s: 0.92 * e, peau: "#D9A676", fard: "#8E6A58", levre: "#9C4038", poil: "#4F3520", oeil: "#7A5A2C", ouv: [0.44, 0.44], bas: 0.60, sourcil: [0.54, 0.46, 0.54, 0.46], courbe: -0.3, ...v });
}
export function tirebouchon(S, x, by, z, e, v = {}) { // les bras en l'air
  const A = S.mat("#BFC6CA", 0.6, 0.62), R = S.mat("#B3261C", 0.85), k = S.n + 1;
  S.glob += `vec3 ti${k}(vec3 p){return (p-${v3([x, by, z])})/${f(e)};}\n`;
  S.map += `{vec3 g=ti${k}(p);if(length(g-vec3(0,2.1,0))<3.3){float y=g.y,R0=length(g.xz);float ra=1.06+.20*smoothstep(.55,.0,y)-.34*smoothstep(1.9,2.75,y);
    float o=max(R0-ra,abs(y-1.36)-1.36);o=smax(o,abs(y-1.36)-1.34,.10);o=min(o,max(abs(R0-1.27)-.05,abs(y-.10)-.10)-.02);o=min(o,max(R0-.80+.0*y,abs(y-2.72)-.09)-.03);
    o=smax(o,-(trou(vq${k}(p))-.015),.06);U(o*.72*${f(e)},${A}.)
    float ti=max(R0-.20-.035*sin(y*46.),abs(y-3.05)-.42);U(ti*.6*${f(e)},${A}.)
    vec3 m=vec3(abs(g.x),g.yz);float br=length(vec2(length(m.xy-vec2(1.00,2.36)),m.z))-.26;br=max(length(m.xy-vec2(1.00,2.36))-.29-.035*sin(atan(m.x-1.,m.y-2.36)*13.),abs(m.z)-.13)-.02;
    float ma=cone(m*vec3(1.,1.,1.35),vec3(1.08,2.44,0),vec3(1.70,3.42,0),.135,.12);ma=smin(ma,ell(m,vec3(1.84,3.66,0),vec3(.24,.34,.13)),.12);br=min(br,ma*.8);U(br*.85*${f(e)},${A}.)
    U((length(vec2(length(m.xy-vec2(1.00,2.36)),m.z-.17))-.10)*${f(e)},${R}.)
    float po=min(cap(m,vec3(0,3.62,0),vec3(.56,3.72,0),.15),sph(m,vec3(.62,3.73,0),.19));U(po*${f(e)},${R}.)}else d=min(d,(length(g-vec3(0,2.1,0))-2.95)*${f(e)});}\n`;
  S.paint += `if(m==${A}){vec3 g=ti${k}(p);c*=mix(.80,1.08,bruit(vec3(g.x*3.,g.y*34.,g.z*3.)));c=mix(c,vec3(.30,.20,.13),.30*smoothstep(.62,.9,bruit(g*2.6)));bri*=.85;}\n`;
  S.visage({ c: [x, by + 1.36 * e, z + 0.52 * e], s: 0.90 * e, peau: "#E0A78C", fard: "#7D6AA0", levre: "#B02A48", poil: "#3A2A26", oeil: "#4E8C86", ouv: [0.95, 0.95], bas: 0.85, sourcil: [0.64, 0.66, 0.64, 0.66], courbe: 0.0, bouche: "o", ...v });
}

function coussin(S, x, y, z, l, c1, c2) {
  const A = S.mat(c1, 0.2), B = S.mat(c2, 0.2), k = ++S.co || (S.co = 1);
  S.map += `{vec3 g=p-${v3([x, y, z])};float w=${f(l)};vec2 u=g.xz/w;float ep=.26*(1.-.55*pow(max(abs(u.x),abs(u.y)),4.));float o=max(b2(g.xz,vec2(w*(1.-.06*(1.-u.y*u.y)),w*.72),.12),abs(g.y)-ep)-.06;U(o*.6,${A}.)
    vec3 m=vec3(abs(g.x),g.y,g.z);U(cone(m,vec3(w,0,w*.70),vec3(w+.14,-.14,w*.70+.22),.05,.10)+.012*sin(atan(m.x-w,m.z-w*.7)*14.),${B}.)}\n`;
  S.paint += `if(m==${A}){vec3 g=p-${v3([x, y, z])};vec2 u=g.xz*2.6;vec2 l=fract(u)-.5;float r=length(l);float t=smoothstep(.04,.0,abs(r-.42))+smoothstep(.04,.0,abs(r-.26))+smoothstep(.10,.07,r);c=mix(c,c*2.0+.03,.45*clamp(t,0.,1.));}\n`;
}
// Les lots, debout sur un coussin
const LOTS = {
  pince(S) { const W = S.mat("#D8AE6C", 0.12), M = S.mat("#A9AEB2", 0.7, 0.75);
    S.map += `{vec3 g=p-vec3(0,.10,0);g.xz=rot(.42)*g.xz;vec3 m=vec3(abs(g.x),g.yz);float t=.115+.13*smoothstep(-.35,1.9,g.y)+.05*smoothstep(-.7,-1.5,g.y)-.05*smoothstep(-1.30,-1.75,g.y);float o=max(boite(vec3(m.x-t-.15,g.y,g.z),vec3(0),vec3(.15,1.80,.30),.05),-(length(vec2(m.x-.0,(g.y+1.02)))-.20));o=max(o,-(length(vec2(m.x-.52,(g.y-.10)))-.11));U(o*.8,${W}.)
      float r=9.;for(int i=0;i<5;i++)r=min(r,length(vec2(length(g.xy-vec2(0,.02))-.21,g.z+.22-float(i)*.11))-.050);r=min(r,cap(m,vec3(.0,.24,.33),vec3(.50,.12,.33),.045));r=min(r,cap(m,vec3(.50,.10,-.33),vec3(.50,.10,.33),.045));U(r,${M}.)}\n`;
    S.paint += `if(m==${W}){c*=mix(.66,1.14,bruit(vec3(p.x*26.,p.y*2.2,p.z*26.)));c=mix(c,vec3(.24,.11,.04),.4*smoothstep(.62,.85,bruit(p*vec3(9.,1.2,9.))));}\n`; },
  concombre(S) { const V = S.mat("#2F6B2C", 0.55), C = S.mat("#DDE6A8", 0.7);
    S.map += `{vec3 g=p-vec3(0,-.30,0);g.xz=rot(-.35)*g.xz;g.yz=rot(.80)*g.yz;float a=atan(g.x,g.z);float r=.92+.03*cos(a*9.)+.10*smoothstep(1.3,-1.2,g.y);float o=max(length(g.xz)-r*sqrt(clamp(1.-pow(max(-g.y,0.)/1.45,2.4),0.02,1.)),max(g.y-1.15,-g.y-1.40));o=smax(o,g.y-1.13,.04);if(o<.2)o-=.05*smoothstep(.80,.95,bruit(vec3(cos(a)*4.,g.y*5.,sin(a)*4.)));U(o*.6,g.y>1.08&&length(g.xz)<.86?${C}.:${V}.)}\n`;
    S.paint += `if(m==${V}){c*=mix(.6,1.5,bruit(vec3(p.x*7.,p.y*.8,p.z*7.)));}
      if(m==${C}){vec3 g=p-vec3(0,-.30,0);g.xz=rot(-.35)*g.xz;g.yz=rot(.80)*g.yz;float r=length(g.xz),a=atan(g.x,g.z);c=mix(c,vec3(.45,.62,.22),smoothstep(.70,.86,r));c=mix(c,vec3(.62,.72,.34),smoothstep(.62,.40,r)*.6);float n=a*3.8197;vec2 l=vec2((fract(n)-.5)*.42,(r-.44)*1.);c=mix(c,vec3(.93,.90,.70),smoothstep(.02,.0,length(l*vec2(1.,.52))-.062));c*=mix(.9,1.06,bruit(g*16.));}\n`; },
  cuillere(S) { const M = S.mat("#C2C7CA", 0.9, 0.85);
    S.map += `{vec3 g=p-vec3(-.25,0,0);float b=ell(g,vec3(0,1.18,0),vec3(.62,.86,.34));b=max(b,-ell(g,vec3(0,1.20,.18),vec3(.55,.78,.34)));b=max(b,g.z-.10);float h=cone(g,vec3(0,.40,-.06),vec3(.02,-.30,0),.13,.085);h=smin(h,cone(g,vec3(.02,-.30,0),vec3(.62,-.62,.10),.085,.095),.10);h=smin(h,cone(g,vec3(.62,-.62,.10),vec3(.50,-1.35,.05),.095,.13),.10);h=smin(h,ell(g,vec3(.44,-1.62,.05),vec3(.20,.34,.09)),.12);U(smin(b,h,.10)*.7,${M}.)}\n`; },
  cle(S) { const M = S.mat("#D9A63C", 0.75, 0.72);
    S.map += `{vec3 g=p;g.xz=rot(.30)*g.xz;float o=length(vec2(e2(g.xy-vec2(0,1.10),vec2(.62,.56)),g.z))-.125;o=min(o,length(vec2(length(g.xy-vec2(0,1.86))-.16,g.z))-.07);o=smin(o,cap(g,vec3(0,.55,0),vec3(0,-1.72,0),.125),.08);o=min(o,torz(g.xzy,vec3(0,0,.36),.15,.07));o=min(o,torz(g.xzy,vec3(0,0,.12),.14,.05));
      float de=boite(g,vec3(.42,-1.36,0),vec3(.40,.30,.075),.03);de=max(de,-boite(g,vec3(.52,-1.36,0),vec3(.16,.075,.3),.01));de=max(de,-boite(g,vec3(.80,-1.20,0),vec3(.10,.09,.3),.01));U(min(o,de),${M}.)}\n`;
    S.paint += `if(m==${M}){c=mix(c,vec3(.16,.10,.05),.55*smoothstep(.50,.85,bruit(p*3.4)));bri*=mix(1.,.5,bruit(p*4.));}\n`; },
  bouton(S) { const M = S.mat("#B8301F", 0.85), F = S.mat("#EFE6D2", 0.2);
    S.map += `{vec3 g=p-vec3(0,.02,0);g.xz=rot(-.38)*g.xz;g.xy=rot(.12)*g.xy;float r=length(g.xy);float o=max(r-1.62,abs(g.z)-.20);o=smax(o,abs(g.z)-.19,.12);o=smax(o,-max(r-1.22,.09-g.z),.08);vec2 q=abs(g.xy)-.36;o=smax(o,-(length(q)-.17),.05);U(o*.8,${M}.)
      U(min(cap(vec3(abs(g.x),g.yz),vec3(.36,-.36,.10),vec3(.36,.36,.12),.055),cap(g,vec3(.36,-.36,-.1),vec3(.62,-1.95,.30),.045))+.008*sin(g.y*60.),${F}.)}\n`; },
};
export const NOMS = { rape, biscotte, oeuf, glacon, eponge, rouleau, patate, tirebouchon };
// taille de chacun, assis (e, z) et filmé de trop près (pied, e)
export const TAILLE = { rape: [0.92, -2.72, 0.93], biscotte: [1.0, -2.45, 1.02], oeuf: [1.02, -2.95, 1.12], glacon: [1.12, -2.35, 1.12], eponge: [1.06, -2.50, 1.05], rouleau: [1.0, -2.75, 1.05], patate: [0.98, -2.55, 1.04], tirebouchon: [0.94, -2.45, 1.05] };
// Le très gros plan est la même sculpture, vue par une caméra plus proche.
export const camGros = (n) => { const [e0, y, e] = TAILLE[n], k = e0 / e; return [0, -1.95 - (y - 0.35) * k, 11, 2.95 * k]; };
export const SCENES = {
  assis(n, v = {}) { const S = new Scene(); NOMS[n](S, 0, -1.95, 0, TAILLE[n][0], v); return S.fin([0, 0.05, 11, 2.85]); },
  coussin(c) { const S = new Scene(); coussin(S, 0, -2.25, 0.1, 1.45, c ? "#24503F" : "#5A2340", "#D8A23A"); return S.fin([0, 0.05, 11, 2.85]); },
  lot(n) { const S = new Scene(); LOTS[n](S); coussin(S, 0, -2.05, 0.1, 1.45, "#7A1F2B", "#D8A23A"); return S.fin([0, -0.2, 11, 2.35]); },
  // La roue : visage au nez de tengu dans un engrenage, éventail pour cadran, socle laqué. Le nez est à `a` radians vers la gauche.
  roue(a = 0.66, part = "tout", vis = {}) {
    const tete = part === "tout" || part === "tete", socle = part === "tout" || part === "socle", cliquet = part === "tout" || part === "cliquet", dos = part === "eventail";
    const S = new Scene(), E = 1.16, L = S.mat("#F6C65E", 0.6, 0.55), V = S.mat("#F2E8D6", 0.10), B = S.mat("#5A3218", 0.4), K = S.mat("#17100F", 0.95), O = S.mat("#E3B04A", 0.7, 0.7), R = S.mat("#C4281C", 0.9), F = S.mat("#B9C2C6", 0.6, 0.65);
    S.glob += `vec3 vro(vec3 p){p.xy=rot(${f(a)})*p.xy;return p;}
float pli(float t){return abs(fract(t)-.5)*2.;}\n`;
    S.map += `{float R0=length(p.xy);vec3 g=vro(p);float th=atan(g.x,g.y);
      float dent=smoothstep(.30,.62,pli(th*40./6.28318))*.115;
      ${tete ? `if(abs(p.z-.05)<.8&&R0<1.75){float o=max(R0-1.40-dent,abs(g.z-.02)-.17);o=smax(o,-(trou(vq1(p))-.012),.04);
        o=min(o,max(abs(R0-1.335)-.030,abs(g.z-.20)-.035)-.014);
        float c=6.28318/24.,i=floor(th/c+.5)*c;o=min(o,length(g-vec3(sin(i)*1.235,cos(i)*1.235,.18))-.032);
        U(o*.7,${L}.)}else d=min(d,max(R0-1.60,abs(p.z-.05)-.45));` : ""}
      ${socle || dos ? `
      float an=atan(p.x,p.y),aa=abs(an),n=an/3.14159*20.;
      float z=p.z+.42-.11*pli(n+.5);float pap=max(max(abs(z)-.010,1.72-R0),R0-2.42);pap=max(pap,(aa-1.5708)*R0);U(pap*.45,${V}.)` : ""}${socle ? `
      float ia=(floor(n)+.5)/20.*3.14159;ia=clamp(ia,-1.4923,1.4923);vec2 u=vec2(sin(ia),cos(ia));float tr=abs(dot(p.xy,vec2(u.y,-u.x)));
      U(max(max(tr-.030,abs(p.z+.44)-.012),max(1.2-R0,R0-1.80))*.7,${B}.)
      vec3 h=vec3(abs(p.x),p.yz);U(boite(h,vec3(1.86,-.045,-.36),vec3(.60,.050,.13),.03),${K}.) U(length(h-vec3(2.37,-.045,-.22))-.040,${O}.)
      float bas=smoothstep(0.,1.,0.);float be=max(abs(R0-1.70)-.095,abs(p.z+.02)-.24);be=smax(be,(3.14159-aa-.86)*1.5,.05);
      U(be-.02,${K}.) U(max(abs(R0-1.70)-.030,max(abs(p.z-.235)-.02,(3.14159-aa-.80)*1.5))-.006,${O}.)
      U(boite(h,vec3(0,-1.98,-.02),vec3(.24,.24,.22),.05),${K}.) U(boite(p,vec3(0,-2.26,-.02),vec3(.98,.09,.46),.05),${K}.) U(boite(h,vec3(.72,-2.40,.02),vec3(.15,.09,.36),.04),${K}.) U(boite(p,vec3(0,-2.26,.445),vec3(.90,.018,.012),.008),${O}.)` : ""}
      ${cliquet ? `      U(cone(p,vec3(0,-1.90,.36),vec3(0,-1.50,.20),.062,.028),${F}.) U(sph(p,vec3(0,-1.93,.42),.135),${R}.)` : ""}}\n`;
    S.paint += `if(m==${L}){vec3 g=vro(p);float R0=length(g.xy);c*=mix(.78,1.12,bruit(vec3(atan(g.x,g.y)*3.,R0*46.,1.)));c=mix(c,vec3(.13,.12,.06),.55*smoothstep(1.43,1.36,R0)*smoothstep(1.27,1.33,R0)*step(g.z,.215)+.18*smoothstep(.55,.85,bruit(g*3.)));}
      if(m==${V}){float R0=length(p.xy),x=clamp(atan(p.x,p.y)/1.5708,-1.,1.);vec3 g=vec3(.150,.42,.68),dd=vec3(.86,.20,.34),mi=vec3(.90,.83,.68);c=x<0.?mix(mi,g,smoothstep(.0,.85,-x)):mix(mi,dd,smoothstep(.0,.85,x));
        c*=mix(.92,1.05,bruit(p*28.));float ta=abs(fract(x*10.)-.5);float gr=step(.5-(abs(fract(x*5.)-.5)>.45?.105:.060),ta);float lg=abs(x)<.03?.42:(abs(fract(x*5.)-.5)>.45?.27:.15);
        if(${dos ? 1 : 0}==1){c=vec3(.88,.84,.76)*mix(.92,1.05,bruit(p*28.));}else c=mix(c,vec3(.020,.012,.012),gr*step(2.36-lg,R0)*step(R0,2.36));if(R0>2.375||R0<1.75)c=vec3(.62,.38,.08)*mix(.8,1.2,bruit(p*30.));}\n`;
    if (tete) S.visage({ c: [0, 0, 0.28], s: E, inc: a, peau: "#DFA17C", fard: "#C77B2E", levre: "#A81F2C", poil: "#2B1A14", oeil: "#6F8F2E", ouv: [0.52, 0.52], bas: 0.70, regard: [0, 0.42], louche: 0.20, sourcil: [0.50, 0.56, 0.50, 0.56], nez: 1.86 / E, ...vis });
    return S.fin([0, 0, 11, 2.62]);
  },
  // Le journal : la tête d'ail en costume derrière son bureau
  journal(v = {}) {
    const S = new Scene(), C = S.mat("#4A4238", 0.12), B = S.mat("#E9E2D2", 0.15), K = S.mat("#7C2A2A", 0.35), W = S.mat("#6E4526", 0.6), P = S.mat("#F1ECDD", 0.1), M = S.mat("#23232A", 0.5, 0.35), G = S.mat("#9AA0A6", 0.7, 0.7);
    ail(S, 0, -1.36, 0, 0.98, { regard: [0, 0], ouv: [0.22, 0.30], ...v });
    S.map += `{float co=ell(p,vec3(0,-3.05,-.25),vec3(2.35,2.0,1.05));co=smin(co,ell(vec3(abs(p.x),p.yz),vec3(1.62,-2.05,-.25),vec3(.80,.62,.72)),.35);
      float w=.52*smoothstep(-2.9,-.9,p.y);float re=max(co-.05,abs(abs(p.x)-w-.20)-.22+.10*(p.y+1.6));
      U(max(co,-(max(abs(p.x)-w,-p.z)))*.8,${C}.) U(co+.03,${B}.)
      U(max(max(co-.06,abs(abs(p.x)-w-.17)-.17-.05*sin(p.y*2.)),-p.z)*.7,${C}.)
      U(max(co-.075,abs(p.x)-(.10+.12*smoothstep(-1.1,-2.4,p.y)))*.7,${K}.) U(ell(p,vec3(0,-1.52,.50),vec3(.20,.16,.16)),${K}.)
      vec3 a=vec3(abs(p.x),p.yz);U(cone(a,vec3(2.10,-2.15,-.15),vec3(2.05,-2.95,1.1),.46,.36)*.9,${C}.)
      U(max(p.y+2.62,max(abs(p.x)-5.,max(-p.z-1.2,p.z-2.2)))-.05,${W}.)
      vec3 h=p-vec3(-.15,-2.55,1.55);h.xz=rot(.12)*h.xz;U(boite(h,vec3(0),vec3(.72,.045,.46),.02),${P}.)
      vec3 h2=p-vec3(.25,-2.50,1.45);h2.xz=rot(-.16)*h2.xz;U(boite(h2,vec3(0),vec3(.70,.03,.46),.02),${P}.)
      U(min(cap(p,vec3(1.25,-2.55,1.5),vec3(1.05,-1.75,1.55),.040),cyl(p,vec3(1.25,-2.58,1.5),vec3(1.25,-2.48,1.5),.26,.03)),${G}.)
      U(cap(p,vec3(1.05,-1.72,1.55),vec3(.94,-1.42,1.52),.135)+.006*sin(p.y*90.)*sin(p.x*90.),${M}.) }\n`;
    S.paint += `if(m==${C}){c*=mix(.82,1.12,bruit(p*vec3(60.,14.,60.)));c=mix(c,c*1.7,.5*smoothstep(.06,.0,abs(fract(p.x*3.2)-.5)));}
      if(m==${K}){float r=fract((p.x+p.y)*3.2);c=mix(c,vec3(.62,.42,.14),smoothstep(.40,.46,abs(r-.5)));}
      if(m==${W}){c*=mix(.62,1.25,bruit(vec3(p.x*1.2,p.y*16.,p.z*12.)));}
      if(m==${P}){c=mix(c,vec3(.08,.08,.12),.55*step(.62,fract(p.z*9.))*step(abs(p.x-.05),.52)*step(.3,bruit(vec3(p.x*22.,floor(p.z*9.),1.))));}\n`;
    return S.fin([0, -0.90, 11, 4.48]);
  },
};
