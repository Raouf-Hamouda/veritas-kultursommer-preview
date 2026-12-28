/* The twelve lights, worked out on the graphics card.
   The formulas are those of V.LAMP and the colours those of V.MIX, both in identity.js. There a light is worked out point by point on a small sheet and laid on;
   here the card asks every point of the picture itself, so nothing has to wait while a page is scrolled or pointed at.
   A light can do two more things here. It goes down into the night along an edge, or up into the white, and passes through all its colours on the way.
   And one light opens out of another. */
(() => {
  const V = window.VAC,
    { clamp, lerp, wrap, TAU } = V,
    sin = Math.sin,
    cos = Math.cos,
    L = V.LAMP,
    K = '#000000',
    W0 = '#ffffff';

  /* ==== what the card has to know about each light: a number for its kind and what is already certain for this moment ==== */
  const shed = V.shed,
    say = (fn, kind, of) => {
      fn.gl = as => [kind, ...of(as)];
      return fn;
    },
    old = { ...L };
  const with1 = (name, kind, of) => {
    L[name] = (t, q = {}) => say(old[name](t, q), kind, as => of(t, q, as));
  };
  with1('horizon', 0, (t, q, as) => [
    (0.5 + 0.05 * sin(t * 0.5)) * as,
    (q.y ?? 0.84) + (q.r || 1.75) + 0.02 * sin(t * 0.7),
    q.r || 1.75,
    1 / (q.up || 0.92),
    q.under ? 1 / q.under : 0
  ]);
  with1('sun', 1, (t, q, as) => [
    ((q.x ?? 0.68) + 0.02 * sin(t * 0.4)) * as,
    (q.y ?? 0.7) + 0.02 * sin(t * 0.55),
    1 / (q.r || 1.02),
    q.p || 0.9
  ]);
  with1('dusk', 2, (t, q, as) => [(q.x ?? 0.68) * as, q.y ?? 0.7, q.r || 0.3, 1 / (q.f || 0.92), 0.012 * sin(t * 0.5)]);
  with1('river', 3, (t, q) => [q.y ?? 0.52, q.x ?? 0.66, 1 / (q.r || 0.84), t * 0.16, t * 0.5]);
  with1('panes', 4, (t, q) => [q.x ?? 0.44, q.y ?? 0.3, q.w || 0.46, q.h || 0.46, (q.sk ?? 0.3) + 0.02 * sin(t * 0.3)]);
  with1('door', 5, (t, q) => {
    const d = V.doorAt(t, q);
    return [d.dx, d.w0, d.y0, d.y1, d.lean, d.wide];
  });
  with1('projector', 6, (t, q, as) => [
    (q.x ?? -0.04) * as,
    q.y ?? 0.55,
    (q.a ?? 0.02) + 0.03 * sin(t * 0.5),
    1 / (q.w || 0.3)
  ]);
  with1('turning', 7, (t, q, as) => [(q.x ?? 0.6) * as, q.y ?? 0.52, (q.a ?? 2.0) + 0.1 * sin(t * 0.4), q.p || 1.25]);
  with1('meet', 8, (t, q, as) => {
    const a = (q.a ?? 0.9) + 0.16 * sin(t * 0.35);
    return [cos(a), sin(a), 1 / (q.f || 1.2), t * 0.5];
  });
  {
    const f = V.LIT12[3].f;
    V.LIT12[3].f = t => say(f(t), 9, () => [0.03 * sin(t * 0.5)]);
  }
  /* a light somebody has changed a little: moved to the side, or kept from growing too wide */
  V.moved = (fn, g, dx, cap) => {
    if (g.gl) {
      fn.gl = as => g.gl(Math.min(as, cap));
      fn.dx = dx;
      fn.cap = cap;
    }
    return fn;
  };
  V.sayLight = say;
  /* q: x, y the middle; z how far it reaches; dir [x, y] towards the second; lean; beat 0..1 how much of the second is over; wave, flow, move; g 0 | 1; y0, len, top: where it goes into the ground of the page */
  const sm3 = x => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  };
  L.beat = q =>
    say(
      (x, y, as) => {
        const X = (x - q.x) * as,
          Y = y - q.y,
          m = Math.hypot(X, Y),
          r = m / q.z,
          w = (X * q.dir[0] + Y * q.dir[1]) / Math.max(m, 1e-4),
          R = r / (1 + q.lean * w * sm3(r / 0.8)),
          e = clamp(1 - R);
        let l = e * e * (3 - 2 * e);
        l += q.move * sin(TAU * (R * 1.3 - q.flow)) * sm3(e / 0.3) * sm3(R / 0.4);
        l += q.wave * Math.exp(-(((R - q.beat * 1.2) / 0.12) ** 2)) * (1 - q.beat) * sm3(e / 0.22);
        return clamp(0.3 * (1 - sm3((y - q.y0) * q.len)) * (1 - sm3(1 - y * q.top)) + q.g * 0.7 * clamp(l));
      },
      13,
      as => [
        q.x * as,
        q.y,
        1 / q.z,
        q.beat,
        q.dir[0],
        q.dir[1],
        q.lean,
        q.wave,
        q.flow,
        q.g,
        0,
        q.move,
        q.y0,
        q.len,
        q.top,
        0
      ]
    );

  /* a soft patch of light whose edge never stands still. q: x, y the middle, rx, ry how large */
  L.patch = (t, q) =>
    say(
      (x, y) => {
        const X = x - q.x,
          Y = y - q.y,
          w = Math.atan2(Y, X);
        return sm3(
          1.02 - Math.hypot(X / q.rx, Y / q.ry) * (1 + 0.045 * sin(w * 2 + t * 0.7) + 0.03 * sin(w * 3 - t * 0.5))
        );
      },
      15,
      () => [q.x, q.y, 1 / q.rx, 1 / q.ry, t * 0.7, t * 0.5]
    );

  /* the hill of the day: brightest where the sun meets the horizon. A strip of light lies along the whole ground, and over the sun it rises to a hill; upwards come all the colours in their order. Under the horizon the same light once more, flat.
   q: x, y where the sun stands; w how wide the hill is, h how high, s how high the strip is, b how far the light goes down; lean: the hill leans over; a the shape of the hill, c how soon the first colours come, k how much the light on the ground fades away from the sun.
   o: [how much, half its width, its height, its depth, how soon it fades]: in the night the hill becomes an oval of light that hangs far behind everything */
  const oval = (q, x, y, as) =>
    clamp(1 - Math.pow(Math.hypot(((x - q.x) * as) / q.o[1], (y - q.y) / (y < q.y ? q.o[2] : q.o[3])), q.o[4]));
  L.hill = q =>
    say(
      (x, y, as) => {
        if (q.o && q.o[0] >= 1) return oval(q, x, y, as);
        const up = y < q.y,
          D = Math.abs(y - q.y),
          g = Math.exp(-Math.pow(Math.abs((x - q.x) * as + (up ? q.lean * D : 0)) / q.w, q.a)),
          Y = D / (up ? q.s + (q.h - q.s) * g : q.b * (0.45 + 0.55 * g));
        const v = clamp((1 - q.k * (1 - g)) * (1 - Math.pow(Y, q.c)));
        return q.o && q.o[0] > 0 ? lerp(v, oval(q, x, y, as), q.o[0]) : v;
      },
      14,
      as => [
        q.x * as,
        q.y,
        1 / q.w,
        q.h,
        q.s,
        q.b,
        q.lean,
        q.a,
        q.c,
        q.k,
        q.o ? q.o[0] : 0,
        q.o ? 1 / q.o[1] : 0,
        q.o ? 1 / q.o[2] : 0,
        q.o ? 1 / q.o[3] : 0,
        q.o ? q.o[4] : 1
      ]
    );

  /* ==== the way of a ramp beyond its darkest colour, down to black, through the purples of the festival ==== */
  const N = V.MIX.signature.length / 3,
    lab = h => {
      const r = V.ramp([
        [0, h],
        [1, h]
      ]);
      return [r[0], r[1], r[2]];
    },
    hexOf = (r, i) => V.sample(r, i),
    PU = '#8e7ffd';
  /* one even fall: no colour on the way is a step where the eye stops */
  const way = from => {
    const A = lab(from),
      P = lab(PU),
      D = lab('#3d3580'),
      out = new Float32Array(N * 3),
      S = [[0, A]];
    if (A[0] > P[0] + 0.05) S.push([0.34, P]);
    if (A[0] > D[0] + 0.12) S.push([A[0] > P[0] + 0.05 ? 0.7 : 0.52, D]);
    S.push([1, [0, 0, 0]]);
    const slope = (i, q) => {
      if (!i || i === S.length - 1) return i ? 0 : (S[1][1][q] - S[0][1][q]) / (S[1][0] - S[0][0]);
      const a = (S[i][1][q] - S[i - 1][1][q]) / (S[i][0] - S[i - 1][0]),
        b = (S[i + 1][1][q] - S[i][1][q]) / (S[i + 1][0] - S[i][0]);
      return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
    };
    for (let i = 0; i < N; i++) {
      const x = i / (N - 1);
      let j = 0;
      while (j < S.length - 2 && x > S[j + 1][0]) j++;
      const d = S[j + 1][0] - S[j][0],
        u = (x - S[j][0]) / d,
        u2 = u * u,
        u3 = u2 * u;
      for (let q = 0; q < 3; q++)
        out[i * 3 + q] =
          (2 * u3 - 3 * u2 + 1) * S[j][1][q] +
          (u3 - 2 * u2 + u) * d * slope(j, q) +
          (3 * u2 - 2 * u3) * S[j + 1][1][q] +
          (u3 - u2) * d * slope(j + 1, q);
    }
    return out;
  };
  const ends = new WeakMap(),
    endsOf = r => {
      let e = ends.get(r);
      if (!e) ends.set(r, (e = [r, way(hexOf(r, 0))]));
      return e;
    };

  /* ==== the card ==== */
  const HEAD = `#version 300 es
precision highp float; precision highp int; uniform sampler2D R; uniform vec4 Q[8],B[2],E,F; uniform vec3 G,C0,C1; uniform ivec3 D; uniform ivec2 T,slot,org; uniform vec2 A,M,DX; uniform float seed,amp,jit,gs; uniform vec4 X; out vec4 o;
const float TAU=6.2831853; float sat(float x){return clamp(x,0.,1.);} float sm(float x){x=sat(x);return x*x*(3.-2.*x);} float edge(float x){x=sat(x);return mix(x,x*x*(3.-2.*x),.6);}
uint hs(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v.x^v.z;}
float w1(ivec2 p,uint s){uint a=hs(uvec3(uint(p.x+40000),uint(p.y+40000),s));return (float(a&0xffffu)+float(a>>16u))/65535.-1.;}
float grain(vec2 p,uint s){ if(gs<1.3) return w1(ivec2(p),s)*1.25; vec2 q=p/gs; ivec2 b=ivec2(floor(q)); float n=0.,e=0.; for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 d=q-(vec2(b+ivec2(x,y))+.5);float w=exp(-dot(d,d)*1.9);n+=w1(b+ivec2(x,y),s)*w;e+=w*w;} return n/sqrt(e)*1.25; }
vec3 rgb(vec3 c){float l=c.x+.3963377774*c.y+.2158037573*c.z,m=c.x-.1055613458*c.y-.0638541728*c.z,s=c.x-.0894841775*c.y-1.291485548*c.z;l*=l*l;m*=m*m;s*=s*s;
 vec3 r=vec3(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s);r=clamp(r,0.,1.);return mix(12.92*r,1.055*pow(r,vec3(1./2.4))-.055,step(.0031308,r));}
float band(vec2 uv,float as,vec4 a,vec4 b,float d,float k){ float off=.10*d*sin(k*2.7+b.x),wide=mix(.75,1.15,.5+.5*sin(k*1.9)); vec2 q=vec2((uv.x-a.y-off)*as/wide,(uv.y-a.x)*.92); return 1.-pow(length(q)*a.z,.86)-(mod(k,2.)>.5?.10:0.)*sqrt(d); }
float via(float q,vec4 b,vec4 c,vec4 d,int n){ vec2 P[6]=vec2[6](b.xy,b.zw,c.xy,c.zw,d.xy,d.zw); for(int i=1;i<n;i++) if(q<=P[i].x||i==n-1) return mix(P[i-1].y,P[i].y,sat((q-P[i-1].x)/(P[i].x-P[i-1].x))); return P[n-1].y; }
/* where on its ramp a light stands at a point: 0 its darkest colour, 1 its brightest */
float place(int j,vec2 g){ int t=T[j]; float as=A[j]; vec4 a=Q[j*4],b=Q[j*4+1],c=Q[j*4+2],d=Q[j*4+3],box=B[j]; vec2 uv=(g-box.xy)/box.zw,one=1./box.zw; uv.x-=DX[j]; float x=uv.x,y=uv.y;
 if(t==0){ float e=length(vec2(x*as-a.x,y-a.y))-a.z; return e<0.?1.-(b.x>0.?sat(-e*b.x):0.):sat(1.-e*a.w); }
 if(t==1) return sat(1.-pow(length(vec2(x*as-a.x,y-a.y))*a.z,a.w));
 if(t==2){ float X=x*as-a.x,e=length(vec2(X,y-a.y-b.x)),up=e<a.z?mix(1.,.84,e*e/(a.z*a.z)):sat(.80-pow((e-a.z)*a.w,.78)*.74); if(y<a.y-.004) return up; float h=sat((y-a.y)/(1.-a.y)),n=exp(-pow(abs(X)/(.30+.5*h),2.)),dn=sat(.16+.42*n*pow(1.-h,1.4)); return mix(up,dn,sm((y-a.y+.004)/.008)); }
 if(t==3){ float up=sat(1.-pow(length(vec2((x-a.y)*as,y-a.x+.02))*a.z,.86)); if(y<a.x-.003) return up; float h=max(0.,(y-a.x)/(1.-a.x)),c0=pow(h,.62)*8.5-a.w,k=floor(c0),f=c0-k,m=sm(min(f,1.-f)/.16),v=band(uv,as,a,b,h,k); float w=.09,e=min(f,1.-f); if(e<w) v=mix(v,band(uv,as,a,b,h,f<.5?k-1.:k+1.),.5*(1.-e/w)); v=sat(v-.11*(1.-m)); return mix(up,v,sm((y-a.x+.003)/.006)); }
 if(t==4){ float v=(y-a.y)/a.w,u=(x-a.x)/a.z-(1.-v)*b.x,s=.10+.13*sat(v),gl=sat(.50-pow(length(vec2(max(0.,max(-u,u-1.))*a.z*as,max(0.,max(-v,v-1.))*a.w))/.62,.7)*.52); if(u<=0.||u>=1.||v<=0.||v>=1.) return gl; float p=fract(u*3.),q=fract(v*4.); return gl+(.98-gl)*sm((min(p,1.-p)-.02)/s)*sm((min(q,1.-q)-.02)/s)*mix(1.,.84,v); }
 if(t==5){ float X=(x-a.x)*as,W=a.y*as,v; if(y<=a.w){ v=sat(.80-pow(length(vec2(max(0.,abs(X)-W),max(0.,a.z-y)))/.50,.55)*.86); return mix(v,1.,sat((a.y-abs(x-a.x))/one.x+.5)*sat((y-a.z)/one.y+.5)); }
  float f=min((y-a.w)/(1.-a.w),1.35),e=abs(X+f*b.x*as)-mix(W,W*b.y,f); v=sat((.80-pow(max(0.,e)/.52,.55)*.86)*mix(1.,.8,f)); float hw=a.y*mix(1.,b.y,f),so=min(.17*pow(f,.8)/(box.z/box.w),hw*1.7)+.6*one.x,c1=a.x-f*b.x,u=sm(min(x-c1+hw+so*.5,c1+hw+so*.5-x)/so); return mix(v,max(v,mix(1.,.70,pow(f,.72))*u),sm((u-.5)/.3)); }
 if(t==6){ vec2 q=vec2(x*as-a.x,y-a.y); float an=atan(q.y,q.x)-a.z; return sat(exp(-pow(abs(an)*a.w,2.4))*mix(1.05,.80,sat(length(q)/1.1))); }
 if(t==7){ vec2 q=vec2(x*as-a.x,y-a.y); float an=fract((atan(q.x,-q.y)-a.z)/TAU),e=clamp(.014/max(length(q),.02),0.,.2); return sat(pow(an,a.w)*sm((1.-an)/max(.008,e))); }
 if(t==8){ float u=(x-.5)*a.x*as+(y-.5)*a.y; return sat(.5+u*a.z+.05*sin((x*as*1.2-y)*2.2+a.w)); }
 if(t==9) return sat(((1.-x)*.80+y*.34+a.x)*1.02-.06);
 if(t==10){ vec2 q=(uv-a.xy)*box.zw; float r=length(q),an=fract((atan(q.y,q.x)-a.z)/TAU),v=via(an,b,c,d,int(a.w)),w=(an>.5?an-1.:an)*TAU*r; vec2 z=int(a.w)>5?d.zw:int(a.w)>4?d.xy:c.zw; if(abs(w)<1.) v=mix(z.y,b.y,w*.5+.5); return v; }
 if(t==11) return mix(a.z,a.w,sat((y-a.x)/(a.y-a.x)));
 if(t==12){ float px=(1.03-x)*as,e=abs(y-a.x-a.y*px)/max(.02,px*a.z+.045); return sat(exp(-pow(e,2.4))*mix(1.05,a.w>0.?a.w:.26,sat(px/1.7))); }
 if(t==13){ vec2 q=vec2(x*as-a.x,y-a.y); float r=length(q)*a.z,w=dot(q/max(length(q),.0001),b.xy),R=r/(1.+b.z*w*sm(r/.8)),e=sat(1.-R),l=e*e*(3.-2.*e); l+=c.w*sin(TAU*(R*1.3-c.x))*sm(e/.3)*sm(R/.4); l+=b.w*exp(-pow((R-a.w*1.2)/.12,2.))*(1.-a.w)*sm(e/.22); float f=sm((y-d.x)*d.y),n=sm(1.-y*d.z); return sat(.30*(1.-f)*(1.-n)+c.y*.70*sat(l)); }
 if(t==14){ float up=step(y,a.y),D=abs(y-a.y),g=exp(-pow(abs(x*as-a.x+up*b.z*D)*a.z,b.w)),Y=D/(up>.5?b.x+(a.w-b.x)*g:b.y*(.45+.55*g)); float v=sat((1.-c.y*(1.-g))*(1.-pow(Y,c.x))); if(c.z<=0.) return v; float O=sat(1.-pow(length(vec2((x*as-a.x)*c.w,(y-a.y)*(up>.5?d.x:d.y))),d.z)); return mix(v,O,c.z); }
 if(t==15){ vec2 q=uv-a.xy; float w=atan(q.y,q.x); return sm(1.02-length(q*a.zw)*(1.+.045*sin(w*2.+b.x)+.03*sin(w*3.-b.y))); }
 return 0.; }
/* the colour of a place. Below 0 the ramp goes on into the night */
vec3 look(float p,int s){ int row=s*2; float u=p; if(p<0.){row+=1;u=-p;} u=sat(u)*${(N - 1).toFixed(1)}; int i=int(min(u,${(N - 2).toFixed(1)})); return mix(texelFetch(R,ivec2(i,row),0).xyz,texelFetch(R,ivec2(i+1,row),0).xyz,u-float(i)); }`,
    FRAG =
      HEAD +
      `
uniform vec4 TC[65]; uniform vec4 TB[99]; uniform vec3 DM;
vec4 soft(int k,float u){ u*=.5; int i=int(min(u,31.)); return mix(TB[k*33+i],TB[k*33+i+1],u-float(i)); }
void main(){ vec2 g=vec2(gl_FragCoord.x,G.y-gl_FragCoord.y)+vec2(org); uint s=uint(seed); vec2 q=floor(g)+.5; float n=grain(q,s),m=grain(q+911.,s+7u),fine=1.;
 float by=G.z*pow((g.x/G.x-.5)*2.,2.),e0=E.y>E.x?edge(1.-(g.y+by-E.x)/(E.y-E.x)):0.,e1=E.w>E.z?edge((g.y-by-E.z)/(E.w-E.z)):0.,ep=0.; vec3 pc=vec3(0.);
 /* what stands above pours into the upper edge: there the ground of the page gives way to it */
 if(F.z>.5&&e0>0.){ float u=sat(g.x/G.x)*64.; int i=int(min(u,63.)); vec4 tc=mix(TC[i],TC[i+1],u-float(i)); float z=3.*pow(sat((g.y+by-E.x)/(E.y-E.x)*1.25),.8); vec4 ta=soft(0,u),tb=soft(1,u); tc=z<1.?mix(tc,ta,z):z<2.?mix(ta,tb,z-1.):mix(tb,soft(2,u),z-2.); ep=e0*tc.w; e0*=1.-tc.w; pc=tc.xyz; }
 float h0=F.x>1.?e0:0.,h1=F.y>1.?e1:0.,wh=max(h0,h1); vec3 to2=h0>h1?C0:C1; if(F.x>1.) e0=0.; if(F.y>1.) e1=0.; fine=1.-wh;
 float dm=DM.z>0.?DM.z*edge((g.y-DM.x)/(DM.y-DM.x)):0.,e2=max(e1,dm); float p=place(0,g); p=mix(p,-1.,e0); p=mix(p,-1.,e2); vec3 c=look(p+n*jit*fine,slot.x);
 if(D.x>0){ float r=length((g-X.xy)/X.w),d=(X.z-r)/M.x,k=sm(d); if(k>0.||D.y>0){ float u=place(1,g); u=mix(u,-1.,e0); u=mix(u,-1.,e2); float ring=D.y>0?exp(-pow((d-.5)*1.9,2.))*abs(M.y)*(1.-e0)*(1.-e2):0.,to=M.y>0.?1.:-1.; c=mix(look(mix(p,to,ring)+n*jit*fine,slot.x),look(mix(u,to,ring)+n*jit*fine,slot.y),k); } }
 vec3 mid=mix(mix(c,to2,.5),vec3(.787,.084,-.2955),(1.-smoothstep(.30,.80,c.x))*step(.9,to2.x)); c=(1.-wh)*(1.-wh)*c+2.*wh*(1.-wh)*mid+wh*wh*to2;
 /* from light to dark the way leads through the purple, from orange to purple through the pale tints, as everywhere in the identity */
 if(ep>0.){ float wp=smoothstep(.35,.70,abs(c.x-pc.x)),wl=smoothstep(.20,.30,length(c.yz-pc.yz))*(1.-wp)*smoothstep(.45,.60,min(c.x,pc.x)); vec3 md=mix(mix(mix(c,pc,.5),vec3(.93,.013,-.005),wl),vec3(.6689,.0494,-.1738),wp); c=(1.-ep)*(1.-ep)*c+2.*ep*(1.-ep)*md+ep*ep*pc; fine=mix(fine,1.,ep); }
 float k=smoothstep(.02,.34,c.x)*(1.-.62*smoothstep(.72,1.,c.x))*(1.-smoothstep(.985,.999,c.x)); c.x+=m*amp*k*fine; o=vec4(rgb(c),1.); }`;
  let card = null,
    pre = null,
    fails = 0,
    lost9 = -1e9;
  /* This card cannot draw the lights of the site. Half with the card and half without it does not look right (grey in the fades, hard edges), so from now on everything is drawn without it, as on a phone that has none */
  const never = why => {
    fails = 9;
    pre = null;
    if (V.soft) return;
    V.goSoft(why);
    setTimeout(() => V.redrawAll(), 0);
  };
  /* nobody looks, or the phone needs the room: the sheet becomes small, the programs stay */
  V.mem.free('card', () => {
    const C = card;
    if (!C || C.gl.isContextLost()) return;
    C.cv.width = C.cv.height = 64;
    C.ft = undefined;
    C.fw = C.fh = 0;
  });
  const SLOTS = 40,
    VERT = '#version 300 es\nlayout(location=0) in vec2 p;void main(){gl_Position=vec4(p*2.-1.,0,1);}';
  /* The card is asked early and answers later: its programs are written while the page stands still, and nobody has to wait for them when the light comes into view */
  const NEED = new Set([FRAG]),
    begin = () => {
      if (card || pre) return card || pre;
      if (V.soft || fails > 4 || performance.now() - lost9 < 150) return null;
      const cv = document.createElement('canvas');
      /* the whole sheet comes back each time, so on a phone it is no wider than what is drawn there */
      cv.width = V.mem.phone ? 512 : 1024;
      cv.height = 512;
      let gl = null;
      try {
        gl = cv.getContext('webgl2', {
          alpha: false,
          antialias: false,
          depth: false,
          stencil: false,
          powerPreference: 'high-performance',
          failIfMajorPerformanceCaveat: true
        });
      } catch (e) {}
      if (!gl) {
        never('no light card');
        return null;
      }
      const got = new Map(),
        write = frag => {
          let p = got.get(frag);
          if (p) return p;
          p = gl.createProgram();
          for (const [t, s] of [
            [gl.VERTEX_SHADER, VERT],
            [gl.FRAGMENT_SHADER, frag]
          ]) {
            const o = gl.createShader(t);
            gl.shaderSource(o, s);
            gl.compileShader(o);
            gl.attachShader(p, o);
          }
          gl.linkProgram(p);
          got.set(frag, p);
          return p;
        };
      cv.addEventListener('webglcontextlost', () => {
        if (pre && pre.cv === cv) pre = null;
        if (card && card.cv === cv) card = null;
        if (++fails > 4) never('card lost');
        lost9 = performance.now();
        V.mem.shock();
      });
      pre = { cv, gl, write, t0: performance.now() };
      for (const f of NEED) V.isWritten(gl, write(f));
      gl.flush();
      return pre;
    };
  const done = b => V.isWritten(b.gl, b.write(FRAG));
  /* everything this page draws with is written */
  V.glowWritten = () => {
    const b = card || begin();
    return !b || [...NEED].every(f => V.isWritten(b.gl, b.write(f)));
  };
  const needs = f => {
    NEED.add(f);
    const b = card || pre;
    if (b) {
      V.isWritten(b.gl, b.write(f));
      b.gl.flush();
    }
  };
  let asked = 0;
  const soon = () => {
    if (asked) return;
    asked = 1;
    const look = () => {
      if (pre && !card && !V.soft && !done(pre)) {
        if (performance.now() - pre.t0 > 40000) {
          never('lights never written');
          asked = 0;
        } else setTimeout(look, 60);
        return;
      }
      asked = 0;
      if (card || open()) V.redrawAll();
      else if (pre) soon();
    };
    setTimeout(look, 60);
  };
  const open = () => {
    if (card) return card;
    if (V.soft || fails > 4) return null;
    const b = begin();
    if (!b) return null;
    if (!done(b)) {
      soon();
      return null;
    }
    pre = null;
    const { cv, gl, write } = b;
    const link = frag => {
        const p = write(frag);
        if (gl.getProgramParameter(p, gl.LINK_STATUS)) return p;
        if (!gl.isContextLost()) for (const o of gl.getAttachedShaders(p) || []) console.log(gl.getShaderInfoLog(o));
        return null;
      },
      p = link(FRAG);
    if (!p) {
      if (!gl.isContextLost()) never('lights refused');
      return null;
    }
    gl.useProgram(p);
    gl.bindVertexArray(gl.createVertexArray());
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, N, SLOTS * 2);
    gl.enable(gl.SCISSOR_TEST);
    const u = Object.fromEntries(
        [
          'Q',
          'B',
          'E',
          'F',
          'G',
          'D',
          'T',
          'slot',
          'org',
          'A',
          'M',
          'DX',
          'seed',
          'amp',
          'jit',
          'gs',
          'X',
          'C0',
          'C1',
          'TC',
          'TB',
          'DM'
        ].map(n => [n, gl.getUniformLocation(p, n)])
      ),
      rows = new Map(),
      buf = new Float32Array(N * 8);
    const slotOf = (r, keep) => {
      let i = rows.get(r);
      if (i !== undefined) {
        rows.delete(r);
        rows.set(r, i);
        return i;
      }
      if (rows.size < SLOTS) i = rows.size;
      else {
        for (const [k, j] of rows)
          if (k !== keep) {
            i = j;
            rows.delete(k);
            break;
          }
      }
      rows.set(r, i);
      endsOf(r).forEach((e, j) => {
        for (let q = 0; q < N; q++) {
          const a = (j * N + q) * 4;
          buf[a] = e[q * 3];
          buf[a + 1] = e[q * 3 + 1];
          buf[a + 2] = e[q * 3 + 2];
        }
      });
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, i * 2, N, 2, gl.RGBA, gl.FLOAT, buf);
      return i;
    };
    card = { cv, gl, u, slotOf, p, link, write };
    /* how strong is it with the light itself? A small sheet and a larger one: what lies between them is the light alone */ if (
      V.CARD === undefined &&
      V.timed
    ) {
      const test = /[?&]card=([\d.]+)/.exec(location.search),
        gauge = () => {
          if (gl.isContextLost()) return 0;
          gl.useProgram(p);
          const px = new Uint8Array(4),
            run = (n, k = 1) => {
              gl.viewport(0, 0, n, n);
              gl.scissor(0, 0, n, n);
              gl.uniform3f(u.G, n, n, 0);
              const t = performance.now();
              for (let i = 0; i < k; i++) {
                gl.drawArrays(gl.TRIANGLES, 0, 3);
                if (k > 1) gl.flush();
              }
              gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
              return performance.now() - t;
            };
          gl.uniform2i(u.T, 14, 0);
          gl.uniform4fv(u.Q, [
            0.4,
            0.7,
            2,
            0.8,
            0.4,
            0.5,
            0,
            1.7,
            0.9,
            0.3,
            0.5,
            1,
            2,
            2,
            1.1,
            0,
            ...new Array(16).fill(0)
          ]);
          gl.uniform4fv(u.B, [0, 0, 512, 512, 0, 0, 512, 512]);
          gl.uniform2f(u.A, 1, 1);
          gl.uniform1f(u.gs, 1);
          run(64);
          const small = run(64);
          /* the clock of Safari only knows whole milliseconds. What goes by too quickly for it is drawn several times, each one sent off by itself, so that none is left out */ let k = 1,
            big = small > 12 ? 0 : Math.min(run(512), run(512)) - small;
          if (big < 3 && small <= 12) {
            k = 6;
            big = Math.min(run(512, k), run(512, k)) - small;
          }
          return Math.max(0, big) / (0.262 * k);
        };
      if (test) V.timed(+test[1]);
      else V.timed(gauge(), gauge);
      if (V.soft) return null;
    }
    return card;
  };
  /* a program is written in the background. As soon as it is done and nobody scrolls, it draws a few points that no one sees: then the first real drawing is as quick as every other */
  const ready = (frag, then) => {
    const b = begin();
    if (!b) return;
    const { gl } = b,
      p = b.write(frag),
      look = () => {
        if (gl.isContextLost()) return;
        if (document.hidden || V.rolls() || !V.isWritten(gl, p)) return setTimeout(look, 80);
        then();
      };
    gl.flush();
    setTimeout(look, 80);
  };
  const taste = (C, p) => {
    const { gl, cv } = C,
      W1 = Math.min(1800, Math.round(innerWidth * Math.min(devicePixelRatio || 1, 2))),
      H1 = Math.round((W1 * innerHeight * 1.4) / innerWidth);
    if (cv.width < W1 || cv.height < H1) {
      cv.width = Math.max(cv.width, W1);
      cv.height = Math.max(cv.height, H1);
    }
    gl.useProgram(p);
    gl.viewport(0, 0, 4, 4);
    gl.scissor(0, 0, 4, 4);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.useProgram(C.p);
    gl.flush();
  };
  V.readyLight = () => {
    if (on && !V.soft)
      ready(FRAG, () => {
        const C = open();
        if (C) taste(C, C.p);
      });
  };

  const fit = V.fitSheet;
  /* a light as the card wants it: its kind, its numbers, the box it stands in */
  const readOne = (l, t, as) => {
    if (l.k) {
      const [a, b, c] = l.k(t),
        P = l.via || [
          [0, 0],
          [1, 1]
        ];
      return P.length > 6 ? null : { n: [10, a, b, c, P.length, ...P.flat()], dx: 0 };
    }
    const f = l.f && l.f(t);
    return f && f.gl ? { n: f.gl(as), dx: f.dx || 0, cap: f.cap } : null;
  };
  const put = (q, j, n) => {
    q.fill(0, j * 16, j * 16 + 16);
    for (let i = 1; i < n.length && i < 17; i++) q[j * 16 + i - 1] = n[i];
  };
  const Q32 = new Float32Array(32);
  let on = true;
  V.glowOff = v => {
    on = !v;
    V.redrawAll();
  };
  V.canGlow = (l, t = 0) => {
    try {
      return !!(on && l && l.r && readOne(l, t, 1) && (V.soft ? V.softGlows : open()));
    } catch (e) {
      return false;
    }
  };
  /* these lights can be laid under what already stands on the sheet (o.under) */
  V.canUnder = list =>
    !V.soft &&
    list.every(g => V.canGlow(g.l, g.t || 0) && (!g.next || V.canGlow(g.next.l, g.next.t || 0))) &&
    !!card;
  /* list: [{ see: [x, y, w, h] what of it is seen, box: [x, y, w, h] where it stands, l, t, next: { l, t, box, at: [x, y], k: 0..1, soft, flare } }]
   o: top / foot = [from, to, 'black' | 'white' | '#…']: along this height the light goes over into the ground of the page; bow = by how much that edge is curved.
   under = the lights are laid under what already stands on the sheet, see V.canUnder.
   dim = [from, to, how much]: below this line the light goes down into the night, so that words can stand there.
   top can carry a fourth value: 65 colours from left to right (Oklab) and how much of each is there. That is what stands above, and it pours into the edge */
  const hexa = c => (c === 'white' ? W0 : c === 'black' ? K : c),
    plain = (s, list, o) => {
      if (V.soft && !V.softGlows && s.mode !== 'svg') {
        /* the second engine is on its way: until it is here, the colours alone */ for (const g of list) {
          const [x, y, w, h] = g.see || g.box,
            b = g.box,
            f = g.l.f && g.l.f(g.t || 0);
          s.raw([x, y, x + w, y + h], c => {
            const m = c.createLinearGradient(0, b[1], 0, b[1] + b[3]);
            for (let i = 0; i <= 8; i++) {
              let p = i / 8;
              try {
                if (f) p = clamp(f(0.5, i / 8, b[2] / b[3]));
              } catch (e) {}
              m.addColorStop(i / 8, V.sample(g.l.r, p));
            }
            c.fillStyle = m;
            c.fillRect(x, y, w, h);
          });
        }
      } else
        for (const g of list) {
          const v = g.see || g.box,
            l = g.next && g.next.k > 0.5 ? g.next : g,
            b = l.box || g.box;
          V.maskClip(s, V.S.rect(...v), () => shed(s, b, l.l, l.t || 0));
        }
      s.flush();
      const edge1 = (from, to, c, up) => {
        const n = 12,
          a = Math.min(from, to),
          z = Math.max(from, to),
          y0 = up ? 0 : a,
          y1 = up ? z : s.h;
        s.raw(
          [0, y0, s.w, y1],
          q => {
            const m = q.createLinearGradient(0, a, 0, z),
              rgb = [1, 3, 5].map(i => parseInt(hexa(c).slice(i, i + 2), 16)).join();
            for (let i = 0; i <= n; i++) {
              const p = i / n,
                e = up ? 1 - p : p;
              m.addColorStop(p, `rgba(${rgb},${(e * e * (3 - 2 * e)).toFixed(3)})`);
            }
            q.fillStyle = m;
            q.fillRect(0, y0, s.w, y1 - y0);
          },
          V.sig(a, z, up ? 1 : 0, parseInt(hexa(c).slice(1), 16), s.w, s.h)
        );
        s.flush();
      };
      if (o.dim && o.dim[2] > 0.02) edge1(o.dim[0], o.dim[1], 'black', false);
      if (o.top) edge1(o.top[0], o.top[1], o.top[2], true);
      if (o.foot) edge1(o.foot[0], o.foot[1], o.foot[2], false);
    };
  /* the 65 colours three times more, each time wider: the light of what stands above goes apart on its way down, like a sun in haze */
  const WIDE = new Float32Array(99 * 4),
    BELLS = [0.034, 0.1, 0.24].map(w =>
      Array.from({ length: 33 }, (_, j) =>
        Array.from({ length: 65 }, (_, i) => Math.exp(-(((i / 64 - j / 32) / w) ** 2) / 2))
      )
    );
  V.spread = P => {
    BELLS.forEach((B, k) =>
      B.forEach((G, j) => {
        let n = 0,
          a = 0,
          l = 0,
          p = 0,
          q = 0;
        for (let i = 0; i < 65; i++) {
          const g = G[i],
            w = g * P[i * 4 + 3] + 1e-6;
          n += g;
          a += w;
          l += w * P[i * 4];
          p += w * P[i * 4 + 1];
          q += w * P[i * 4 + 2];
        }
        const o = (k * 33 + j) * 4;
        WIDE[o] = l / a;
        WIDE[o + 1] = p / a;
        WIDE[o + 2] = q / a;
        WIDE[o + 3] = Math.min(1, a / n);
      })
    );
    return WIDE;
  };
  V.glows = (s, list, o = {}) => {
    if (
      s.mode === 'svg' ||
      !list.every(g => V.canGlow(g.l, g.t || 0) && (!g.next || V.canGlow(g.next.l, g.next.t || 0)))
    ) {
      /* the card has gone for a moment: the second engine draws, if it is there */ const two =
        s.mode !== 'svg' && !V.soft && V.softGlows && !card && on;
      if (!two) return plain(s, list, o);
    }
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9;
    const all = [s.w, s.h, s.seed, s.amp, s.jit, o.bow || 0];
    const T0 = o.top && o.top[2] !== 'black' ? hexa(o.top[2]) : '',
      T1 = o.foot && o.foot[2] !== 'black' ? hexa(o.foot[2]) : '';
    for (const [e, c] of [
      [o.top, T0],
      [o.foot, T1]
    ])
      all.push(...(e ? [e[0], e[1], c ? parseInt(c.slice(1), 16) + 1 : 0] : [0]));
    const P0 = (o.top && o.top[3]) || null;
    if (P0) all.push(...P0);
    const DM = o.dim && o.dim[2] > 0 ? o.dim : null;
    all.push(...(DM || [0]));
    for (const g of list) {
      const [x, y, w, h] = g.see || g.box;
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x + w);
      y1 = Math.max(y1, y + h);
      const as = g.box[2] / g.box[3];
      g.a = readOne(g.l, g.t || 0, as);
      all.push(...g.box, x, y, w, h, ...g.a.n, g.a.dx, RID(g.l.r));
      if (g.next) {
        const b = g.next.box || g.box;
        g.b = readOne(g.next.l, g.next.t || 0, b[2] / b[3]);
        all.push(...g.b.n, ...b, g.next.k, RID(g.next.l.r), g.next.flare || 0);
      }
    }
    if (V.soft || (!card && V.softGlows)) {
      V.softGlows(s, list, o, null, V.sig(...all), [x0, y0, x1, y1]);
      return s.flush();
    }
    /* the lights of this call on the sheet of the card. (ox, oy) is the point of the picture that lies in the upper left corner of the sheet, R what of it is asked for */
    const paint = (C, T, ox, oy, cw, ch, R) => {
      const { gl, u } = C,
        dev = (x, y) => [T.a * x + T.e, T.d * y + T.f];
      gl.uniform3f(u.G, s.w * T.a, ch, (o.bow || 0) * T.d);
      gl.uniform2i(u.org, ox, oy);
      gl.uniform1f(u.seed, s.seed | 0);
      gl.uniform1f(u.amp, s.amp);
      gl.uniform1f(u.jit, s.jit);
      gl.uniform1f(u.gs, s.gs);
      const e = [0, 0, 0, 0],
        f = [-1, -1, 0, 0];
      const by = Math.max(0, o.bow || 0);
      if (o.top) {
        e[0] = dev(0, o.top[0] + by)[1];
        e[1] = dev(0, o.top[1] + by)[1];
        f[0] = T0 ? 2 : -1;
        if (T0) gl.uniform3f(u.C0, ...V.hex2lab(T0));
      }
      if (o.foot) {
        e[2] = dev(0, o.foot[0] - by)[1];
        e[3] = dev(0, o.foot[1] - by)[1];
        f[1] = T1 ? 2 : -1;
        if (T1) gl.uniform3f(u.C1, ...V.hex2lab(T1));
      }
      if (P0) {
        f[2] = 1;
        gl.uniform4fv(u.TC, P0);
        gl.uniform4fv(u.TB, V.spread(P0));
      }
      gl.uniform4f(u.E, ...e);
      gl.uniform4f(u.F, ...f);
      gl.uniform3f(u.DM, ...(DM ? [dev(0, DM[0])[1], dev(0, DM[1])[1], DM[2]] : [0, 1, 0]));
      const rx = R[0] - ox,
        ry = R[1] - oy,
        rX = R[2] - ox,
        rY = R[3] - oy;
      for (const g of list) {
        const w = g.see || g.box,
          a0 = dev(w[0], w[1]),
          a1 = dev(w[0] + w[2], w[1] + w[3]),
          [dn, up] = T.lo ? [v => Math.floor(v + 0.001), v => Math.ceil(v - 0.001)] : [Math.round, Math.round],
          sx = Math.max(rx, dn(a0[0]) - ox),
          sy = Math.max(ry, dn(a0[1]) - oy),
          ex = Math.min(rX, up(a1[0]) - ox),
          ey = Math.min(rY, up(a1[1]) - oy),
          /* where the sheet is laid down larger, one row and one column more: there the rim of the picture mixes with light and not with the empty sheet beside it */
          mx = T.lo && ex === cw ? 1 : 0,
          my = T.lo && sy === 0 ? 1 : 0;
        if (ex <= sx || ey <= sy) continue;
        gl.scissor(sx, ch - ey, ex - sx + mx, ey - sy + my);
        const N1 = g.next && g.b,
          bx = b => {
            const p = dev(b[0], b[1]);
            return [p[0], p[1], b[2] * T.a, b[3] * T.d];
          },
          b0 = bx(g.box),
          b1 = N1 ? bx(g.next.box || g.box) : b0;
        put(Q32, 0, g.a.n);
        if (N1) put(Q32, 1, g.b.n);
        gl.uniform4fv(u.Q, Q32);
        gl.uniform4fv(u.B, [...b0, ...b1]);
        gl.uniform2i(u.T, g.a.n[0], N1 ? g.b.n[0] : 0);
        const cap = (q, b) => Math.min(b[2] / b[3], q.cap || 1e9);
        gl.uniform2f(u.A, cap(g.a, g.box), N1 ? cap(g.b, g.next.box || g.box) : 1);
        gl.uniform2f(u.DX, g.a.dx, N1 ? g.b.dx : 0);
        const s0 = C.slotOf(g.l.r),
          s1 = N1 ? C.slotOf(g.next.l.r, g.l.r) : 0;
        gl.uniform2i(u.slot, s0, s1);
        if (N1) {
          const at = dev(...(g.next.at || [0, 0])),
            un = s.h * T.d,
            soft = g.next.soft || 0.5,
            reach =
              Math.max(
                ...[
                  [0, 0],
                  [s.w, 0],
                  [0, s.h],
                  [s.w, s.h]
                ].map(([a, b]) => {
                  const q = dev(a, b);
                  return Math.hypot(q[0] - at[0], q[1] - at[1]);
                })
              ) / un;
          gl.uniform3i(u.D, 1, g.next.flare ? 1 : 0, 0);
          gl.uniform2f(u.M, soft, g.next.flare || 0);
          gl.uniform4f(u.X, at[0], at[1], g.next.k * (reach + soft), un);
        } else gl.uniform3i(u.D, 0, 0, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
    s.raw(
      [x0, y0, x1, y1],
      c => {
        const C = open();
        if (!C) return;
        const { gl, cv } = C,
          T = c.getTransform(),
          ox = Math.max(0, Math.floor(T.a * x0 + T.e + 0.001)),
          oy = Math.max(s.ra || 0, Math.floor(T.d * y0 + T.f + 0.001)),
          X1 = Math.min(c.canvas.width, Math.ceil(T.a * x1 + T.e - 0.001)),
          Y1 = Math.min(s.rb ?? c.canvas.height, Math.ceil(T.d * y1 + T.f - 0.001)),
          R = [ox, oy, X1, Y1],
          lo = s.lo || 1;
        if (X1 - ox < 1 || Y1 - oy < 1) return;
        const [a0, b0, a1, b1] = lo < 1 ? less(R, lo) : R,
          cw = a1 - a0,
          ch = b1 - b0;
        const rim = lo < 1 ? 1 : 0;
        fit(C, cw + rim, ch + rim);
        gl.viewport(0, 0, cw + rim, ch + rim);
        paint(
          C,
          lo < 1 ? { a: T.a * lo, d: T.d * lo, e: T.e * lo, f: T.f * lo, lo } : T,
          a0,
          b0,
          cw,
          ch,
          [a0, b0, a1, b1]
        );
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        if (lo < 1) {
          c.beginPath();
          c.rect(ox, oy, X1 - ox, Y1 - oy);
          c.clip();
        }
        if (o.under) c.globalCompositeOperation = 'destination-over';
        lay(c, cv, cw, ch, a0, b0, lo);
        c.restore();
      },
      V.sig(...all),
      o.under ? undefined : paint
    );
    s.flush();
  };
  /* Several lights of one picture: all of them on one sheet, and the sheet is carried over once. The way from the card into the page is what costs, in Safari and Firefox many times more than the light itself.
   E: [{ join, T, R: [x0, y0, x1, y1] in whole points of the picture }], in the order in which they lie one above the other. False: the card is not there */
  /* A picture with more than two points to one keeps its light at two (s.lo): light has no edges, and its grain stays as fine as everywhere else. less = the points it needs there */
  /* the light is carried onto the picture. Where it grows on the way, Safari keeps a whole copy of every part that is taken out of the sheet, hundreds of megabytes in a few seconds. So the sheet is laid down whole there, and the clip of the caller lets through what belongs to the picture */
  const lay = (c, cv, w, h, x, y, lo) =>
    lo < 1
      ? c.drawImage(cv, x / lo, (y + h - cv.height) / lo, cv.width / lo, cv.height / lo)
      : c.drawImage(cv, 0, cv.height - h, w, h, x, y, w, h);
  const less = (R, lo) => [
    Math.floor(R[0] * lo + 0.001),
    Math.floor(R[1] * lo + 0.001),
    Math.ceil(R[2] * lo - 0.001),
    Math.ceil(R[3] * lo - 0.001)
  ];
  V.together = (c, E, ra = 0, rb = 1e9, lo = 1) => {
    const C = open();
    if (!C) return false;
    /* only the rows that are painted */ if (E.some(e => e.R[1] < ra || e.R[3] > rb)) {
      E = E.map(e => ({
        join: e.join,
        T: e.T,
        R: [e.R[0], Math.max(ra, e.R[1]), e.R[2], Math.min(rb, e.R[3])]
      })).filter(e => e.R[3] > e.R[1]);
      if (!E.length) return true;
    }
    if (lo < 1) E = E.map(e => ({ join: e.join, T: e.T.map(v => v * lo), R: less(e.R, lo), O: e.R }));
    const { gl, cv } = C;
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9,
      sum = 0,
      apart = true;
    E.forEach(({ R }, i) => {
      x0 = Math.min(x0, R[0]);
      y0 = Math.min(y0, R[1]);
      x1 = Math.max(x1, R[2]);
      y1 = Math.max(y1, R[3]);
      sum += (R[2] - R[0]) * (R[3] - R[1]);
      for (let j = 0; j < i && apart; j++) {
        const q = E[j].R;
        if (q[0] < R[2] && R[0] < q[2] && q[1] < R[3] && R[1] < q[3]) apart = false;
      }
    });
    const w = x1 - x0,
      h = y1 - y0;
    const rim = lo < 1 ? 1 : 0;
    fit(C, w + rim, h + rim);
    gl.viewport(0, 0, w + rim, h + rim);
    for (const e of E)
      e.join(C, { a: e.T[0], d: e.T[3], e: e.T[4], f: e.T[5], lo: lo < 1 && lo }, x0, y0, w, h, e.R);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    if (!apart || sum !== w * h || lo < 1) {
      /* what lies between them stays as it is */ c.beginPath();
      for (const { R, O } of E) {
        const q = O || R;
        c.rect(q[0], q[1], q[2] - q[0], q[3] - q[1]);
      }
      c.clip();
    }
    lay(c, cv, w, h, x0, y0, lo);
    c.restore();
    return true;
  };

  /* ==== a light that runs along a line and opens into the room behind it ====
   Two at a time: the one that goes and the one that comes. The brighter one wins, as with real light.
   S: the light of the line as a small sheet, one above the other. L: the middle of the line, half its height, how far its light has run, its power. U: how far the room is open, where the front of the light is there, from where on the light is the room's own, where the line ends.
   Z: where the light of the line begins to grow, where it is wide open, its middle, half its height. SM: where the room begins. O: how long it takes until the light is the room's own, how soft its edge becomes, 1 = the room lies over the line and not beside it, how soft the front of the light is */
  const SX = (V.POURX = 384),
    SY = (V.POURY = 12),
    POUR =
      HEAD +
      `
uniform sampler2D S; uniform vec4 L[2],U[2],Z,O; uniform float SM;
float flare(float x){ x=sat(x); return pow(x*x*x*(x*(x*6.-15.)+10.),1.35); }
float cell(ivec2 i,int j){ return texelFetch(S,ivec2(clamp(i.x,0,${SX - 1}),clamp(i.y,0,${SY - 1})+j*${SY}),0).r; }
float sheet(vec2 q,int j){ vec2 p=clamp(q,0.,1.)*vec2(${SX}.,${SY}.)-.5; ivec2 i=ivec2(floor(p)); vec2 f=p-vec2(i); return mix(mix(cell(i,j),cell(i+ivec2(1,0),j),f.x),mix(cell(i+ivec2(0,1),j),cell(i+ivec2(1,1),j),f.x),f.y); }
void main(){ vec2 g=vec2(gl_FragCoord.x,G.y-gl_FragCoord.y)+vec2(org); uint s=uint(seed); vec2 q=floor(g)+.5; float n=grain(q,s),m=grain(q+911.,s+7u);
 float by=G.z*pow((g.x/G.x-.5)*2.,2.),wh=E.w>E.z?edge((g.y-by-E.z)/(E.w-E.z)):0.,fine=1.-wh; vec3 c[2]; float w[2]; bool over=O.z>.5;
 for(int j=0;j<2;j++){ c[j]=vec3(0.); w[j]=0.; vec4 l=L[j],u=U[j]; if(l.w<=0.) continue; float e,v,k,pw=l.w; bool line=l.y>0.;
  if(over){ float y1=l.x+l.y; e=line?sat(g.y-y1+.5):sat((g.y-y1+O.y)/O.y); v=line?(g.y-l.x+l.y)/(2.*l.y):0.; k=line?sm((l.x-l.y-g.y)/O.x):1.; }
  else if(g.x<(line?Z.x:SM)){ if(!line) continue; e=max(sat(abs(g.y-l.x)-l.y+.5),sat(g.x-l.z+.5)); v=(g.y-l.x+l.y)/(2.*l.y); k=0.; pw=1.; }
  else { float x0=line?Z.x:SM,a=flare((g.x-x0)/(Z.y-x0))*u.x,cy=mix(l.x,Z.z,a),hh=l.y+(Z.w-l.y)*a; e=max(sat((abs(g.y-cy)-hh+.5)/(1.+O.y*a)),g.x<SM?(l.z<0.?0.:sat(g.x-l.z+.5)):sat((g.x-u.y)/O.w)); hh=max(hh,1.); v=(g.y-cy+hh)/(2.*hh); k=line?sm((g.x-u.z)/O.x):1.; }
  if(e>=1.) continue; float p=k<1.?sheet(vec2(g.x/max(u.w,1.),v),j):0.; if(k>0.) p=mix(p,place(j,g),k); p=mix(mix(p,-1.,edge(e)),-1.,1.-pw); c[j]=look(p+n*jit*fine,j==0?slot.x:slot.y); w[j]=c[j].x*c[j].x*c[j].x; }
 vec3 r=(c[0]*w[0]+c[1]*w[1])/max(w[0]+w[1],1e-6),mid=mix(mix(r,C1,.5),vec3(.6689,.0494,-.1738),(1.-smoothstep(.30,.80,r.x))*step(.9,C1.x)); r=(1.-wh)*(1.-wh)*r+2.*wh*(1.-wh)*mid+wh*wh*C1;
 float gr=smoothstep(.02,.34,r.x)*(1.-.62*smoothstep(.72,1.,r.x))*(1.-smoothstep(.985,.999,r.x)); r.x+=m*amp*gr*fine; o=vec4(rgb(r),1.); }`;
  const pourOf = C => {
    if (C.pour !== undefined) return C.pour;
    const { gl } = C,
      p = C.link(POUR);
    if (!p) return (C.pour = null);
    gl.useProgram(p);
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R32F, SX, SY * 2);
    gl.activeTexture(gl.TEXTURE0);
    const u = Object.fromEntries(
      [
        'Q',
        'B',
        'E',
        'G',
        'T',
        'slot',
        'org',
        'A',
        'DX',
        'seed',
        'amp',
        'jit',
        'gs',
        'C1',
        'S',
        'R',
        'L',
        'U',
        'Z',
        'O',
        'SM'
      ].map(n => [n, gl.getUniformLocation(p, n)])
    );
    gl.uniform1i(u.S, 1);
    gl.uniform1i(u.R, 0);
    gl.useProgram(C.p);
    return (C.pour = { p, u });
  };
  /* A: up to two { room, box, t, sheet, y, h (half), run, power, open, front, from, end }, o: { seam, wide, mid, half, own, soft, over, fade, foot: [from, to], bow } */
  /* true as long as the card is still writing it: the list stands, and its light goes on as soon as it can */
  V.pourWaits = () => {
    if (V.soft || !on || fails > 4) return false;
    const C = open();
    if (!C) return !V.soft && fails <= 4 && !!pre;
    return C.pour === undefined && !V.isWritten(C.gl, C.write(POUR));
  };
  V.canPour = () => {
    if (V.soft) return !!(on && V.softPour);
    const C = on && !V.soft && open();
    return !!(C && V.isWritten(C.gl, C.write(POUR)) && pourOf(C));
  };
  V.pour = (s, A, o) => {
    A = A.filter(g => V.canGlow(g.room, g.t || 0));
    if (V.soft) {
      V.softPour(s, A, o);
      return s.flush();
    }
    s.raw([0, 0, s.w, s.h], c => {
      const C = open(),
        P = C && pourOf(C);
      if (!P) return;
      const { gl, cv } = C,
        { u } = P,
        T = c.getTransform(),
        a = T.a,
        d = T.d,
        cw = c.canvas.width,
        r0 = s.ra || 0,
        ch = (s.rb ?? c.canvas.height) - r0;
      fit(C, cw, ch);
      gl.viewport(0, 0, cw, ch);
      gl.scissor(0, 0, cw, ch);
      gl.useProgram(P.p);
      const by = o.foot ? o.bow || 0 : 0;
      gl.uniform3f(u.G, s.w * a, ch, by * d);
      gl.uniform2i(u.org, 0, r0);
      gl.uniform1f(u.seed, s.seed | 0);
      gl.uniform1f(u.amp, s.amp);
      gl.uniform1f(u.jit, s.jit);
      gl.uniform1f(u.gs, s.gs);
      gl.uniform4f(u.E, 0, 0, o.foot ? (o.foot[0] - by) * d : 0, o.foot ? (o.foot[1] - by) * d : 0);
      gl.uniform3f(u.C1, ...V.hex2lab(W0));
      const L = new Float32Array(8),
        U = new Float32Array(8),
        B = new Float32Array(8),
        as = [1, 1],
        dx = [0, 0],
        kind = [0, 0],
        slot = [0, 0];
      Q32.fill(0);
      gl.activeTexture(gl.TEXTURE1);
      A.slice(0, 2).forEach((g, j) => gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, j * SY, SX, SY, gl.RED, gl.FLOAT, g.sheet));
      gl.activeTexture(gl.TEXTURE0);
      A.slice(0, 2).forEach((g, j) => {
        const b = g.box,
          q = readOne(g.room, g.t || 0, b[2] / b[3]);
        put(Q32, j, q.n);
        as[j] = Math.min(b[2] / b[3], q.cap || 1e9);
        dx[j] = q.dx;
        kind[j] = q.n[0];
        slot[j] = C.slotOf(g.room.r, A[0].room.r);
        B.set([b[0] * a, b[1] * d, b[2] * a, b[3] * d], j * 4);
        L.set([g.y * d, g.h * d, g.run * a, g.power], j * 4);
        U.set([g.open, g.front * a, g.from * a, g.end * a], j * 4);
      });
      gl.uniform4fv(u.Q, Q32);
      gl.uniform4fv(u.B, B);
      gl.uniform2i(u.T, ...kind);
      gl.uniform2f(u.A, ...as);
      gl.uniform2f(u.DX, ...dx);
      gl.uniform2i(u.slot, ...slot);
      gl.uniform4fv(u.L, L);
      gl.uniform4fv(u.U, U);
      gl.uniform4f(u.Z, (o.grow ?? o.seam) * a, o.wide * a, o.mid * d, o.half * d);
      gl.uniform1f(u.SM, o.seam * a);
      gl.uniform4f(u.O, o.own * (o.over ? d : a), Math.max(1, o.soft * d), o.over ? 1 : 0, Math.max(1, o.fade * a));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.useProgram(C.p);
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(cv, 0, cv.height - ch, cw, ch, 0, r0, cw, ch);
      c.restore();
    });
    s.flush();
  };

  /* what another file needs to paint with the same card: the shop puts a glass in front of the lights */
  V.gpu = { open, needs, begin, ready, taste, endsOf, HEAD, readOne, put, hexa, on: () => on && !V.soft };

  const rid = new WeakMap();
  let last = 0;
  const RID = r => {
    let i = rid.get(r);
    if (!i) rid.set(r, (i = ++last));
    return i;
  };
  /* every light of the site comes this way when the card can do it, and the old way when it cannot */
  V.shed = (s, box, l, t, n, see, o) => {
    if (s.mode === 'svg' || !V.canGlow(l, t)) return shed(s, box, l, t, n, see, o);
    const [x, y, w, h] = box;
    V.glows(s, [{ box, l, t, see: see ? [x + see[0] * w, y, (see[1] - see[0]) * w, h] : null }], o);
  };
  V.oldShed = shed;
  /* a sky of one hour, from y0 to y1 */
  V.skyLight = (h, y0 = 0, y1 = 1) => ({
    r: V.light(0).skyAt(h),
    f: () =>
      say(
        () => 0,
        11,
        () => [y0, y1, 0, 1]
      )
  });
  /* the card begins to write while the other scripts are still being read */
  if (!/[?&]soft=1/.test(location.search))
    try {
      if (document.body.dataset.page === 'tickets') NEED.add(POUR);
      begin();
    } catch (e) {}
})();
;window.VACV&&VACV('282203',document.currentScript);
