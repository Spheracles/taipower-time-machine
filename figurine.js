/* Jonathan chrono-expedition machine, figurine edition.
   Real-time SDF ray-marched model (WebGL1). createFigurine(canvas, opts) -> api | null */
function createFigurine(canvas, opts) {
  opts = opts || {};
  var gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false });
  if (!gl) return null;

  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = [
'precision highp float;',
'uniform vec2 uRes;uniform float uTime;uniform vec3 uCam;uniform float uWarp;uniform float uBg;uniform sampler2D uTex;uniform vec3 uHolo;uniform float uLamp;uniform float uOff;',
'#define PI 3.14159265',
'mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}',
'float sdBox(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}',
'float sdRBox(vec3 p,vec3 b,float r){return sdBox(p,b-r)-r;}',
'float sdBox2(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}',
'float sdCyl(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}',
'float sdCylZ(vec3 p,float r,float h){return sdCyl(p.xzy,r,h);}',
'float sdCap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}',
'float sdEll(vec3 p,vec3 r){float k0=length(p/r);float k1=length(p/(r*r));return k0*(k0-1.)/max(k1,1e-4);}',
'float sdTorZ(vec3 p,float R,float r){vec2 q=vec2(length(p.xy)-R,p.z);return length(q)-r;}',
'float sdTorY(vec3 p,float R,float r){vec2 q=vec2(length(p.xz)-R,p.y);return length(q)-r;}',
'float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}',
'vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}',
'vec2 map(vec3 p){',
'  vec2 r=vec2(sdCyl(p-vec3(0.,.07,0.),1.76,.05)-.02,7.);',
'  r=U(r,vec2(sdCyl(p-vec3(0.,.17,0.),1.62,.02)-.015,7.));',
'  r=U(r,vec2(sdTorY(p-vec3(0.,.145,0.),1.7,.022),1.));',
'  r=U(r,vec2(sdRBox(p-vec3(0.,.075,1.775),vec3(.5,.055,.02),.01),20.));',
'  float bd=sdBox(p-vec3(-.15,1.3,0.),vec3(1.6,1.15,.75));',
'  if(bd>.3)return U(r,vec2(bd,0.));',
'  vec3 q=p-vec3(0.,.02,0.);',
'  r=U(r,vec2(sdRBox(q-vec3(0.,.62,0.),vec3(1.15,.12,.42),.07),1.));',
'  r=U(r,vec2(sdRBox(q-vec3(0.,.47,0.),vec3(1.02,.05,.36),.035),2.));',
'  vec3 w=vec3(abs(q.x),q.y,abs(q.z))-vec3(.78,.43,.48);',
'  float wr=length(w.xy),wa=atan(w.y,w.x)+uTime*.6;',
'  float spk=max(max(wr*abs(sin(wa*4.))*.25-.018,wr-.2),abs(w.z)-.022);',
'  r=U(r,vec2(min(min(sdTorZ(w,.2,.052),spk),sdCylZ(w,.055,.05)),1.));',
'  vec3 rp=q-vec3(0.,1.46,0.);',
'  vec2 rq=vec2(length(rp.xy)-.74,rp.z);',
'  r=U(r,vec2(sdBox2(rq,vec2(.055,.12))-.04,1.));',
'  float la=atan(rp.y,rp.x)+uLamp;float sc=6.2831853/18.;float aa=la-floor(la/sc+.5)*sc;',
'  vec2 lp=vec2(cos(aa),sin(aa))*length(rp.xy);',
'  r=U(r,vec2(length(vec3(lp.x-.74,lp.y,abs(rp.z)-.155))-.034,12.));',
'  vec3 cp=q-vec3(.22,2.34,.04);',
'  r=U(r,vec2(sdCylZ(cp,.2,.06)-.03,1.));',
'  r=U(r,vec2(sdCylZ(cp-vec3(0.,0.,.09),.175,.01),8.));',
'  r=U(r,vec2(sdCylZ(q-vec3(-.38,2.15,.06),.08,.04)-.015,1.));',
'  r=U(r,vec2(sdCylZ(q-vec3(-.38,2.15,.115),.064,.008),8.));',
'  r=U(r,vec2(sdCylZ(q-vec3(.68,2.0,.06),.07,.04)-.015,1.));',
'  r=U(r,vec2(sdCylZ(q-vec3(.68,2.0,.115),.055,.008),8.));',
'  r=U(r,vec2(sdRBox(q-vec3(.06,.88,0.),vec3(.34,.09,.3),.08),3.));',
'  vec3 bp=q-vec3(.38,1.2,0.);bp.xy=rot(-.12)*bp.xy;',
'  r=U(r,vec2(sdRBox(bp,vec3(.08,.34,.3),.075),3.));',
'  r=U(r,vec2(sdRBox(vec3(q.x-.02,q.y-1.02,abs(q.z)-.33),vec3(.3,.045,.06),.04),3.));',
'  r=U(r,vec2(sdEll(q-vec3(.2,1.3,0.),vec3(.3,.4,.34)),4.));',
'  float body=sdEll(q-vec3(-.02,1.14,0.),vec3(.25,.3,.25));',
'  float armR=sdCap(q,vec3(-.06,1.32,.18),vec3(-.42,1.52,.33),.075);',
'  float armL=sdCap(q,vec3(-.02,1.28,-.2),vec3(-.22,1.08,-.25),.07);',
'  r=U(r,vec2(smin(body,min(armR,armL),.07),6.));',
'  float hd=length(q-vec3(-.47,1.55,.35))-.062;',
'  hd=smin(hd,sdCap(q,vec3(-.5,1.57,.36),vec3(-.6,1.67,.4),.022),.02);',
'  hd=min(hd,length(q-vec3(-.25,1.05,-.26))-.056);',
'  float nk=sdCap(q,vec3(-.08,1.36,0.),vec3(-.26,1.64,0.),.1);',
'  float he=sdEll(q-vec3(-.37,1.78,0.),vec3(.25,.205,.2));',
'  float sn=sdEll(q-vec3(-.54,1.74,0.),vec3(.125,.1,.12));',
'  float hh=smin(smin(nk,he,.06),sn,.04);',
'  vec3 lq=vec3(q.x,q.y,abs(q.z));',
'  float th=sdCap(lq,vec3(-.06,.99,.12),vec3(-.3,.97,.13),.088);',
'  float shn=sdCap(lq,vec3(-.3,.97,.13),vec3(-.33,.78,.14),.082);',
'  float ft=sdEll(lq-vec3(-.36,.77,.14),vec3(.105,.05,.09));',
'  r=U(r,vec2(min(min(hh,hd),smin(smin(th,shn,.04),ft,.03)),5.));',
'  vec3 ep=vec3(q.x,q.y,abs(q.z))-vec3(-.47,1.84,0.);',
'  r=U(r,vec2(length(ep-vec3(0.,0.,.148))-.036,14.));',
'  float gls=sdTorZ(ep-vec3(0.,0.,.178),.066,.011);',
'  gls=min(gls,sdCap(ep,vec3(-.04,.045,.165),vec3(-.07,.115,0.),.009));gls=min(gls,sdCap(ep,vec3(.06,.01,.17),vec3(.2,.0,.12),.007));',
'  r=U(r,vec2(gls,16.));',
'  r=U(r,vec2(sdRBox(q-vec3(-.88,.94,.08),vec3(.2,.2,.24),.06),1.));',
'  vec3 sp=q-vec3(-.88,1.17,.08);sp.xy=rot(.35)*sp.xy;',
'  r=U(r,vec2(sdRBox(sp,vec3(.16,.02,.18),.015),13.));',
'  r=U(r,vec2(sdCap(q,vec3(-.74,1.12,.27),vec3(-.7,1.34,.27),.018),18.));',
'  r=U(r,vec2(length(q-vec3(-.7,1.36,.27))-.045,17.));',
'  r=U(r,vec2(sdCap(q,vec3(-.8,1.12,.31),vec3(-.78,1.3,.34),.016),18.));',
'  r=U(r,vec2(length(q-vec3(-.78,1.32,.34))-.038,1.));',
'  r=U(r,vec2(sdCap(q,vec3(-.95,1.12,.2),vec3(-1.01,1.18,.22),.06),1.));',
'  r=U(r,vec2(length(q-vec3(-1.04,1.2,.23))-.05,10.));',
'  vec3 op=q-vec3(-1.12,.87,-.14);',
'  r=U(r,vec2(length(op)-.13,11.));',
'  r=U(r,vec2(min(sdTorZ(op,.17,.018),sdTorZ(op.zyx,.17,.018)),1.));',
'  r=U(r,vec2(sdCyl(op-vec3(0.,-.2,0.),.12,.06)-.01,1.));',
'  vec3 tp=q-vec3(.86,1.04,.1);',
'  r=U(r,vec2(sdCyl(tp,.16,.28)-.01,9.));',
'  r=U(r,vec2(sdCyl(vec3(tp.x,abs(tp.y)-.28,tp.z),.19,.035)-.012,1.));',
'  vec3 cy=q-vec3(.56,.92,.33);',
'  r=U(r,vec2(sdCyl(cy,.1,.16)-.008,10.));',
'  r=U(r,vec2(sdCyl(vec3(cy.x,abs(cy.y)-.16,cy.z),.125,.028)-.01,1.));',
'  r=U(r,vec2(sdCyl(q-vec3(1.03,1.32,-.22),.065,.56),1.));',
'  r=U(r,vec2(sdCyl(q-vec3(1.03,1.9,-.22),.09,.03)-.012,1.));',
'  r=U(r,vec2(sdCap(q,vec3(.8,1.62,-.26),vec3(.84,2.06,-.2),.024),1.));',
'  vec3 dp=q-vec3(.88,2.15,-.18);dp.xy=rot(.6)*dp.xy;dp.yz=rot(-.3)*dp.yz;',
'  vec3 dq=dp-vec3(0.,.24,0.);',
'  float dish=max(abs(length(dq)-.26)-.012,dq.y+.12);',
'  dish=min(dish,sdCap(dp,vec3(0.),vec3(0.,.22,0.),.01));',
'  r=U(r,vec2(dish,1.));',
'  vec3 g1=q-vec3(-.3,.62,.5);float ga=atan(g1.y,g1.x)+uTime*.5;float gr=length(g1.xy);',
'  float gear=max(gr-(.24+.028*smoothstep(-.3,.3,sin(ga*16.))),abs(g1.z)-.035)*.7;',
'  gear=min(gear,sdCylZ(g1-vec3(0.,0.,.03),.06,.03));',
'  vec3 g2=q-vec3(.06,.56,.5);float gb=atan(g2.y,g2.x)-uTime*.9;float gr2=length(g2.xy);',
'  gear=min(gear,max(gr2-(.13+.022*smoothstep(-.3,.3,sin(gb*10.))),abs(g2.z)-.03)*.7);',
'  r=U(r,vec2(gear,2.));',
'  r=U(r,vec2(sdCap(q,vec3(.24,.47,.41),vec3(.66,.47,.41),.035),10.));',
'  return r;',
'}',
'vec3 nrm(vec3 p){vec2 e=vec2(1.,-1.)*.0015;return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}',
'float shd(vec3 ro,vec3 rd){float res=1.,t=.02;for(int i=0;i<26;i++){float h=map(ro+rd*t).x;res=min(res,9.*h/t);t+=clamp(h,.02,.3);if(res<.004||t>5.)break;}return clamp(res,0.,1.);}',
'float occl(vec3 p,vec3 n){float o=0.,s=1.;for(int i=0;i<5;i++){float h=.02+.08*float(i);o+=(h-map(p+n*h).x)*s;s*=.72;}return clamp(1.-2.4*o,0.,1.);}',
'vec3 envc(vec3 d,vec3 L){vec3 c=mix(vec3(.07,.06,.06),vec3(.9,.82,.7),smoothstep(-.3,.9,d.y));c+=vec3(1.,.9,.75)*pow(max(dot(d,L),0.),24.)*2.;c+=vec3(.35,.6,1.)*pow(max(dot(d,normalize(vec3(.8,.2,-.5))),0.),10.)*.6;return c;}',
'vec2 holoUV(vec3 ro,vec3 rd,out float tp){vec3 C=vec3(-1.36,2.0,.4);vec3 N=normalize(vec3(-.36,0.,1.));vec3 Ux=vec3(N.z,0.,-N.x);float dn=dot(rd,N);tp=-1.;if(abs(dn)<1e-3)return vec2(-1.);tp=dot(C-ro,N)/dn;vec3 h=ro+rd*tp-C;return vec2(dot(h,Ux)/.88+.5,h.y/.56+.5);}',
'void main(){',
'  vec2 fc=gl_FragCoord.xy;vec2 uv=(2.*fc-uRes)/uRes.y;uv.x-=uOff;',
'  vec3 ta=vec3(-.12,1.12,0.);',
'  vec3 ro=ta+uCam.z*vec3(cos(uCam.y)*sin(uCam.x),sin(uCam.y),cos(uCam.y)*cos(uCam.x));',
'  ro+=vec3(sin(uTime*71.),cos(uTime*57.),sin(uTime*63.))*.03*uWarp;',
'  vec3 ww=normalize(ta-ro),uu=normalize(cross(ww,vec3(0.,1.,0.))),vv=cross(uu,ww);',
'  vec3 rd=normalize(uv.x*uu+uv.y*vv+2.4*ww);',
'  vec3 L=normalize(vec3(-.45,.85,.65));',
'  vec3 bg=mix(vec3(.13,.15,.2),vec3(.03,.035,.05),clamp(length(uv*vec2(.7,1.))*.9,0.,1.));',
'  vec3 col=bg*uBg;float al=uBg;float tS=1e9;',
'  vec3 oc=ro-vec3(0.,1.2,0.);float bb=dot(oc,rd);float cc=dot(oc,oc)-2.45*2.45;float disc=bb*bb-cc;',
'  if(disc>0.){',
'    float t=max(-bb-sqrt(disc),0.);float tmax=-bb+sqrt(disc);vec2 h=vec2(1.,0.);bool hit=false;',
'    for(int i=0;i<120;i++){h=map(ro+rd*t);if(h.x<.0009*t){hit=true;break;}t+=h.x*.92;if(t>tmax)break;}',
'    if(hit){',
'      tS=t;vec3 p=ro+rd*t;vec3 n=nrm(p);float m=h.y;vec3 q=p-vec3(0.,.02,0.);',
'      vec3 c=vec3(.5);float metal=0.,shin=40.,spec=.4,emis=0.;vec3 ec=vec3(0.);',
'      if(m<1.5){c=vec3(.8,.56,.24);metal=1.;shin=70.;}',
'      else if(m<2.5){c=vec3(.66,.33,.18);metal=.85;shin=50.;}',
'      else if(m<3.5){c=vec3(.42,.1,.08);vec2 tg=fract(vec2(q.x+q.y,q.z+q.y)*11.)-.5;c*=.75+.25*smoothstep(.0,.18,length(tg));shin=28.;spec=.35;}',
'      else if(m<4.5){vec3 sd=q-vec3(.2,1.3,0.);vec2 hp=vec2(atan(sd.z,sd.x)*.36,sd.y)*6.2;vec2 hs=vec2(1.,1.732);vec2 ha=mod(hp,hs)-hs*.5,hb=mod(hp-hs*.5,hs)-hs*.5;vec2 hg=dot(ha,ha)<dot(hb,hb)?ha:hb;vec2 hq=abs(hg);float hx=max(dot(hq,vec2(.5,.866)),hq.x);c=mix(vec3(.5,.32,.15),vec3(.3,.18,.08),smoothstep(.1,.42,hx));c=mix(c,vec3(.12,.07,.03),smoothstep(.43,.48,hx));shin=50.;spec=.6;}',
'      else if(m<5.5){c=vec3(.6,.57,.47);vec2 s=fract(q.xy*40.+q.z*20.)-.5;c*=.88+.12*smoothstep(.1,.45,length(s));if(q.x<-.56&&abs(q.y-1.7)<.009)c*=.35;shin=30.;spec=.35;}',
'      else if(m<6.5){c=vec3(.12,.33,.2);',
'        if(q.x<-.16&&abs(q.z)<.1&&q.y>.92&&q.y<1.34)c=vec3(.42,.2,.1);',
'        if(q.x<-.16&&abs(q.z)<.03&&q.y>1.27)c=vec3(.6,.12,.1);',
'        if(q.x<-.18&&abs(abs(q.z)-.105)<.012&&q.y<1.36)c=vec3(.85,.65,.28);',
'        if(q.x<-.24&&abs(q.z)<.02&&abs(fract(q.y*10.)-.5)<.12&&q.y<1.25)c=vec3(.95,.78,.35);',
'        shin=22.;spec=.3;}',
'      else if(m<7.5){c=vec3(.025,.028,.035);shin=110.;spec=1.2;}',
'      else if(m<8.5){c=vec3(.97,.93,.82);vec2 cq=q.xy-vec2(.22,2.34);if(length(cq)>.09)cq=q.xy-vec2(-.38,2.15);if(length(q.xy-vec2(.68,2.))<.06)cq=q.xy-vec2(.68,2.);',
'        float ra=length(cq);float an=atan(cq.y,cq.x);float tk=abs(fract(an/(PI/6.))-.5);if(ra>.12&&ra<.16&&tk>.44)c=vec3(.2,.14,.08);',
'        vec2 hd=vec2(cos(uTime*.2),sin(uTime*.2));float d1=length(cq-hd*clamp(dot(cq,hd),0.,.13));vec2 hm=vec2(cos(uTime*2.4+1.),sin(uTime*2.4+1.));float d2=length(cq-hm*clamp(dot(cq,hm),0.,.16));',
'        if(min(d1,d2)<.008)c=vec3(.15,.1,.05);if(ra<.015)c=vec3(.6,.2,.1);shin=60.;spec=.5;}',
'      else if(m<9.5){ec=vec3(1.,.6,.18)*(.85+.25*sin(q.y*38.-uTime*3.));emis=1.;c=vec3(.3,.18,.05);}',
'      else if(m<10.5){ec=vec3(.35,.9,1.)*(.85+.2*sin(q.y*40.-uTime*4.));emis=1.;c=vec3(.05,.2,.25);}',
'      else if(m<11.5){ec=vec3(.75,.6,1.)*(1.+.3*sin(uTime*3.));emis=1.3;c=vec3(.2);}',
'      else if(m<12.5){ec=vec3(1.,.7,.3)*(1.+uWarp*2.5);emis=1.4;c=vec3(.3);}',
'      else if(m<13.5){ec=vec3(.45,.9,1.);emis=1.1;c=vec3(.1);}',
'      else if(m<14.5){c=vec3(.02);shin=120.;spec=1.4;}',
'      else if(m<16.5){c=vec3(.95,.75,.3);metal=1.;shin=90.;}',
'      else if(m<17.5){c=vec3(.75,.08,.06);shin=80.;spec=.9;}',
'      else if(m<18.5){c=vec3(.35,.35,.38);metal=.7;shin=60.;}',
'      else{c=vec3(.75,.55,.22);metal=.9;shin=60.;float u=p.x/1.+.5;float v=(p.y-.02)/.11;if(abs(p.x)<.47&&v>.05&&v<.95){vec4 tx=texture2D(uTex,vec2(u,.164+v*.25));c=mix(c,vec3(.08,.05,.02),tx.a*.9);} }',
'      float occ=occl(p,n);float dif=clamp(dot(n,L),0.,1.);if(dif>0.)dif*=shd(p+n*.004,L);',
'      vec3 hv=normalize(L-rd);float sp2=pow(clamp(dot(n,hv),0.,1.),shin);',
'      float fr=pow(1.-clamp(dot(n,-rd),0.,1.),4.);',
'      vec3 lin=vec3(1.,.93,.82)*dif*1.3+vec3(.38,.44,.62)*(.55+.45*n.y)*.5*occ+vec3(.5,.55,.75)*clamp(dot(n,normalize(vec3(.3,.3,.9))),0.,1.)*.22*occ;',
'      vec3 rim=vec3(.55,.72,1.)*pow(clamp(dot(n,normalize(vec3(.6,.35,-.7))),0.,1.),2.)*.55*occ;',
'      vec3 env=envc(reflect(rd,n),L);',
'      vec3 o=c*lin*(1.-metal*.7)+metal*c*env*occ*.95+mix(vec3(1.),c,metal)*sp2*spec*(dif*2.+.15)+rim*(1.-metal*.4)+vec3(.8,.88,1.)*fr*.18*occ*(1.-metal*.5);',
'      o+=ec*emis;',
'      col=o;al=1.;',
'    }',
'  }',
'  if(tS>1e8){float tf=-(ro.y-.0)/rd.y;if(rd.y<0.){vec3 fp=ro+rd*tf;float rr=length(fp.xz);float sh=(1.-smoothstep(1.5,2.5,rr))*.55;col=mix(col,vec3(0.),sh*uBg);if(uBg<.5){al=max(al,sh);} } }',
'  float tp;vec2 hu=holoUV(ro,rd,tp);',
'  vec3 E=vec3(-1.04,1.22,.23);vec3 B=vec3(-1.36,1.72,.4);',
'  vec3 ba=B-E;vec3 w0=ro-E;float a=dot(rd,rd),b=dot(rd,ba),c2=dot(ba,ba),d=dot(rd,w0),e=dot(ba,w0);float den=a*c2-b*b;',
'  float sc2=clamp((a*e-b*d)/max(den,1e-4),0.,1.);float tc=(b*sc2*1.-d)/a;tc=(dot(E+ba*sc2-ro,rd));',
'  if(tc>0.&&tc<tS){float dd=length(ro+rd*tc-(E+ba*sc2));float gw=exp(-dd*(26.-sc2*14.))*.5*(.4+.6*sc2);col+=uHolo*gw;al=max(al,min(1.,gw*1.2));}',
'  if(tp>0.&&tp<tS&&hu.x>0.&&hu.x<1.&&hu.y>0.&&hu.y<1.){',
'    vec2 eg=min(hu,1.-hu);float edge=1.-smoothstep(0.,.025,min(eg.x*1.6,eg.y));',
'    vec4 tx=texture2D(uTex,vec2(hu.x,.5+hu.y*.5));',
'    float scan=.75+.25*sin(hu.y*140.-uTime*6.);float fl=.9+.1*sin(uTime*23.);',
'    vec3 hc=uHolo*(.16*scan+edge*.9)+vec3(.85,1.,1.)*tx.a*1.15*fl;',
'    col=col*.62+hc;al=max(al,min(1.,.22+edge+tx.a));',
'  }',
'  col=col/(1.+col*.18);col=pow(max(col,0.),vec3(.4545));',
'  gl_FragColor=vec4(col*(uBg>.5?1.:1.),al);',
'}'].join('\n');

  function sh(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    return s;
  }
  var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return null;
  var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(pr)); return null; }
  gl.useProgram(pr);
  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var aLoc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(aLoc); gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
  var u = {}; ['uRes', 'uTime', 'uCam', 'uWarp', 'uBg', 'uTex', 'uHolo', 'uLamp', 'uOff'].forEach(function (n) { u[n] = gl.getUniformLocation(pr, n); });

  var tc = document.createElement('canvas'); tc.width = 512; tc.height = 256;
  var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  var holoBig = opts.holoBig || '1888', holoSmall = opts.holoSmall || '臺灣電業萌芽';
  function fit(x, txt, max, size, weight, fam) {
    var s = size; x.font = weight + ' ' + s + 'px ' + fam;
    while (x.measureText(txt).width > max && s > 12) { s -= 2; x.font = weight + ' ' + s + 'px ' + fam; }
  }
  function drawTex() {
    var x = tc.getContext('2d'); x.clearRect(0, 0, 512, 256);
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    fit(x, holoBig, 460, 72, '700', 'Oxanium, "Noto Sans TC", sans-serif'); x.fillText(holoBig, 256, 50);
    fit(x, holoSmall, 440, 32, '700', '"Noto Sans TC", "PingFang TC", sans-serif'); x.fillText(holoSmall, 256, 104);
    fit(x, 'JONATHAN ・ 時空考察機 No.01', 470, 38, '700', 'Oxanium, "Noto Sans TC", sans-serif'); x.fillText('JONATHAN ・ 時空考察機 No.01', 256, 182);
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tc);
  }
  drawTex();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawTex);

  var st = { yaw: opts.yaw != null ? opts.yaw : -0.55, pitch: opts.pitch != null ? opts.pitch : 0.2, dist: opts.dist || 6.0,
    spin: opts.spin || 0, sway: opts.sway || 0, warp: 0, warpT: 0, bg: opts.background ? 1 : 0,
    holo: [0.37, 0.89, 1.0], off: opts.offset || 0, scale: opts.scale || 0.8, maxScale: opts.maxScale || 1.0, running: true, drag: null, t0: performance.now(), yawOff: 0 };
  function resize() {
    var r = canvas.getBoundingClientRect(); var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(2, Math.round(r.width * dpr * st.scale)), h = Math.max(2, Math.round(r.height * dpr * st.scale));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  }
  var last = 0, slow = 0, fast = 0, raf = 0, lastSize = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!st.running || document.hidden) return;
    var dt = last ? now - last : 16; last = now;
    if (dt > 34) { slow++; fast = 0; if (slow > 20 && st.scale > 0.4) { st.scale *= 0.85; slow = 0; resize(); } }
    else if (dt < 20) { fast++; slow = 0; if (fast > 90 && st.scale < st.maxScale) { st.scale = Math.min(st.maxScale, st.scale * 1.1); fast = 0; resize(); } }
    if (now - lastSize > 400) { lastSize = now; resize(); }
    var t = (now - st.t0) / 1000;
    if (!st.drag) st.yawOff += st.spin * dt / 1000;
    st.warp += (st.warpT - st.warp) * Math.min(1, dt / 160);
    var yaw = st.yaw + st.yawOff + (st.drag ? 0 : Math.sin(t * 0.35) * st.sway);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.uRes, canvas.width, canvas.height);
    gl.uniform1f(u.uTime, t);
    gl.uniform3f(u.uCam, yaw, st.pitch, st.dist);
    gl.uniform1f(u.uWarp, st.warp);
    gl.uniform1f(u.uBg, st.bg);
    gl.uniform1f(u.uOff, st.off);
    st.lamp = (st.lamp || 0) + dt / 1000 * (0.25 + st.warp * 5.0);
    gl.uniform1f(u.uLamp, st.lamp);
    gl.uniform3f(u.uHolo, st.holo[0], st.holo[1], st.holo[2]);
    gl.uniform1i(u.uTex, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    st.curYaw = yaw;
  }
  resize(); raf = requestAnimationFrame(frame);

  function down(e) { st.drag = { x: e.clientX, y: e.clientY, yaw: st.yaw + st.yawOff, pitch: st.pitch }; st.yawOff = 0; st.yaw = st.drag.yaw; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} canvas.style.cursor = 'grabbing'; }
  function move(e) { if (!st.drag) return; st.yaw = st.drag.yaw - (e.clientX - st.drag.x) * 0.008; st.pitch = Math.max(-0.05, Math.min(1.1, st.drag.pitch + (e.clientY - st.drag.y) * 0.006)); }
  function up() { st.drag = null; canvas.style.cursor = ''; }
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.style.touchAction = 'none'; canvas.style.cursor = 'grab';

  function project(P) {
    var yaw = st.curYaw != null ? st.curYaw : st.yaw, pitch = st.pitch, d = st.dist;
    var ta = [-0.12, 1.12, 0];
    var ro = [ta[0] + d * Math.cos(pitch) * Math.sin(yaw), ta[1] + d * Math.sin(pitch), ta[2] + d * Math.cos(pitch) * Math.cos(yaw)];
    var ww = norm([ta[0] - ro[0], ta[1] - ro[1], ta[2] - ro[2]]);
    var uu = norm(cross(ww, [0, 1, 0])), vv = cross(uu, ww);
    var v = [P[0] - ro[0], P[1] - ro[1], P[2] - ro[2]];
    var z = dot(v, ww); if (z <= 0) return null;
    var x = dot(v, uu) / z * 2.4, y = dot(v, vv) / z * 2.4;
    var r = canvas.getBoundingClientRect();
    return { x: r.left + r.width / 2 + (x + st.off) * r.height / 2, y: r.top + r.height / 2 - y * r.height / 2 };
  }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; }

  return {
    setHolo: function (big, small) { holoBig = big; holoSmall = small; drawTex(); },
    setHoloColor: function (hex) { var n = parseInt(hex.replace('#', ''), 16); st.holo = [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; },
    setWarp: function (v) { st.warpT = v; },
    setView: function (yaw, pitch) { st.yaw = yaw; st.pitch = pitch; st.yawOff = 0; },
    setSpin: function (v) { st.spin = v; },
    emitter: function () { return project([-1.04, 1.24, 0.23]); },
    destroy: function () { cancelAnimationFrame(raf); st.running = false; }
  };
}
