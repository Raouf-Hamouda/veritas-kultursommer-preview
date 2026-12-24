/* A light behind glass.
   One sun stands behind the whole window, and in front of it stands a glass that has the form of a thing: twelve strips for twelve notebooks, arcs for the scarf, rays for the cards, discs for the pins.
   The glass bends the light, as real glass does; where the words stand there is no glass. A new light opens out of the thing that comes, and its glass takes form behind the front of the light.
   At its edges it goes over into the white of the page, or into the night: top and foot = [from, to, 'white' | 'black'], side = [x, x] from the left out of the black. */
(() => {
  const V = window.VAC,
    { clamp, lerp } = V,
    C0 = V.gpu;
  if (!C0) return;
  /* the glasses. a: kind, number, how far it bends, how much light and shade; b: x, y, size, where it begins; c: what this kind needs besides (all lengths in points of the window) */
  const FRAG =
    C0.HEAD +
    `
uniform vec4 W[6],K4,FL,NT; uniform vec2 MK;
float saw(float f,float e){ f=fract(f); float a=1.-e; return f<a?f/a:1.-sm((f-a)/e); }
float stair(float u,float e){ float i=floor(u),f=u-i,a=1.-e; return i+(f<a?0.:sm((f-a)/e)); }
float play(float u,float e,float w){ float i=floor(u),f=u-i,q=sin(i*2.4+w)*.6+sin(i*1.13-w*.7+1.)*.4,z=sin((i+1.)*2.4+w)*.6+sin((i+1.)*1.13-w*.7+1.)*.4,a=1.-e; return f<a?q:mix(q,z,sm((f-a)/e)); }
float disc(int j,vec2 g,vec2 c,float r,float soft,float mul,float shade,float p,float m){ vec2 q=g-c; float d=length(q),k=sm((r-d)/soft+.5)*m; if(k<=0.) return p; float v=d/r; vec2 h=c+q*mul; return mix(p,sat(place(j,h)+shade*(.5-v*v)),k); }
float seen(int j,vec2 g,float m){ vec4 a=W[j*3],b=W[j*3+1],c=W[j*3+2]; int t=int(a.x+.5); if(t==0||m<=0.) return place(j,g);
 if(t==1){ float u=(g.x-b.x)/b.z+b.w,e=clamp(c.x/b.z,0.,.5),s=saw(u,e)-.5,st=stair(u,e)-a.y*.5,pl=c.w!=0.?c.w*play(u,e,b.y):0.; return sat(place(j,g+m*vec2(c.y*s,a.z*s+c.z*st+pl))+m*a.w*s); }
 if(t==2||t==13){ vec2 o=t==13?vec2(b.x+(g.x<b.x?-c.y:c.y),b.y):b.xy,q=g-o; float r=max(length(q),1.),u=r/b.z+b.w,e=clamp(c.x/b.z,0.,.5),s=saw(u,e)-.5; m*=t==13?1.:sat(r/b.z-.2); vec2 d=q/r; if(c.w!=0.){ float z=c.z+c.w*stair(u,e); d=vec2(d.x*cos(z)-d.y*sin(z),d.x*sin(z)+d.y*cos(z)); return mix(place(j,g),sat(place(j,o+d*max(0.,r+a.z*s))+a.w*s),m); } return sat(place(j,o+d*max(0.,r+m*a.z*s))+m*a.w*s); }
 if(t==3){ vec2 q=g-b.xy; float r=length(q),an=atan(q.x,-q.y),u=an/b.z+b.w,e=clamp(c.x/max(r*b.z,1.),0.,.5),s=saw(u,e)-.5,z=m*a.z*s; m*=sat(r/c.y-.3); return sat(place(j,b.xy+vec2(q.x*cos(z)-q.y*sin(z),q.x*sin(z)+q.y*cos(z)))+m*a.w*s); }
 if(t==4){ float p=place(j,g); vec2 q=g-b.xy; float st=TAU/a.y,k=floor(atan(q.y,q.x)/st+b.w+.5)-b.w; vec2 cc=b.xy+b.z*vec2(cos(k*st),sin(k*st)); p=disc(j,g,cc,c.x,c.w,a.z,a.w,p,m); return c.y>0.?disc(j,g,b.xy,c.y,c.w,a.z,a.w,p,m):p; }
 if(t==5){ vec2 q=(g-b.xy)/b.z,i=floor(q); vec2 cc=b.xy+(i+.5)*b.z; if(b.w<=0.) return disc(j,g,cc,c.x,c.w,a.z,a.w,place(j,g),m); vec2 h=g-cc; float d=length(h),k=sm((c.x-d)/c.w+.5)*m; if(k<=0.) return place(j,g); float v=d/c.x; return mix(place(j,g),sat(place(j,mix(cc,c.yz,b.w)+h*a.z)+a.w*(.5-v*v)),k); }
 if(t==6){ vec2 z=vec2(b.z,c.y),i=floor((g-b.xy)/z),cc=b.xy+(i+.5)*z,q=g-cc,h=z*.5-c.z-abs(q); float k=sm(min(h.x,h.y)/c.w+.5)*m; if(k<=0.) return place(j,g); vec2 ce=b.w>0.?mix(cc,.5*G.xy+vec2(0.,c.x*(sin((i.x+i.y*3.)*.55+a.y))),b.w):cc; return mix(place(j,g),sat(place(j,ce+q*a.z)+a.w*(q.y/z.y)),k); }
 if(t==7){ float y=abs(g.y-b.y)/b.z,k=sm((1.-y)*b.z/c.w+.5)*m*sm((c.x-g.x)/c.y+.5); if(k<=0.) return place(j,g); return mix(place(j,g),sat(place(j,vec2(b.x+(g.x-b.x)*c.z,b.y+(g.y-b.y)*a.z))+a.w*(.5-y*y)),k); }
 if(t==8){ vec2 q=g-b.xy; float r=max(length(q),1.),u=log(1.+r/b.z)*a.y+b.w,e=clamp(c.x*a.y/(r+b.z),0.,.5),s=saw(u,e)-.5; return sat(place(j,b.xy+q/r*max(0.,r+m*a.z*s*(r/b.z)))+m*a.w*s); }
 if(t==9){ float u=(g.y-b.y)/b.z+b.w,e=clamp(c.x/b.z,0.,.5),s=saw(u,e)-.5,st=stair(u,e)-a.y*.5,pl=c.w!=0.?c.w*play(u,e,b.x):0.; return sat(place(j,g+m*vec2(a.z*s+c.z*st+pl,c.y*s))+m*a.w*s); }
 if(t==14){ float ph=g.x*c.z+b.x,y=g.y+m*c.y*sin(ph),u=(y-b.y)/b.z+b.w,e=clamp(c.x/b.z,0.,.5),s=saw(u,e)-.5; return sat(place(j,vec2(g.x+m*(a.z*s+c.w*sin(floor(u)*2.4)),y))+m*a.w*s); }
 if(t==10){ vec2 q=(g-b.xy)/b.z,i=floor(q),f=q-i-.5; bool up=mod(i.x+i.y,2.)<.5; float x=up?f.x:f.y,k=sm((.5-abs(x)-c.y)/max(c.x/b.z,.001)+.5)*m; vec2 cc=b.xy+(i+.5)*b.z,h=up?vec2(cc.x+a.z*sin(i.x*2.4+b.w),g.y+(g.y-cc.y)*a.y):vec2(g.x+(g.x-cc.x)*a.y,cc.y+a.z*sin(i.y*1.9-b.w)); float p=place(j,g),v=up?f.y:f.x; return k<=0.?p:mix(p,sat(place(j,h)+a.w*(.35-3.*v*v)),k); }
 if(t==11){ vec2 q=(g-b.xy)/b.z,i=floor(q),f=q-i; float h=fract(sin(dot(i,vec2(12.9898,78.233)))*43758.5453+floor(b.w)),h2=fract(sin(dot(i,vec2(12.9898,78.233)))*43758.5453+floor(b.w)+1.); vec2 o=vec2(h<.5?0.:1.,fract(h*7.)<.5?0.:1.),d=f-o; float r=length(d),k=sm((1.-c.y-r)*b.z/c.w+.5)*m; vec2 cc=b.xy+(i+o)*b.z; float p=place(j,g); return k<=0.?p:mix(p,sat(place(j,cc+d*b.z*a.z)+a.w*(.5-r)),k); }
 if(t==12){ float p=place(j,g),k0=floor((g.x-b.x)/c.y+.5); for(float n=-2.;n<2.5;n+=1.){ float k=k0+n; if(k<0.||k>a.y-.5) continue; float ph=k*c.z+b.w,y=b.y-b.z*abs(sin(ph)); p=disc(j,g,vec2(b.x+k*c.y,y),c.x,c.w,a.z,a.w,p,m); } return p; }
 if(t==15){ vec2 q=g-b.xy; float r=max(max(abs(q.x)*c.y,abs(q.y)),1.),u=log(1.+r/b.z)*a.y+b.w,e=clamp(c.x*a.y/(r+b.z),0.,.5),s=saw(u,e)-.5; return sat(place(j,b.xy+q*max(0.,1.+m*a.z*s/b.z))+m*a.w*s); }
 if(t==16){ bool up=g.y<b.y; vec2 o=b.xy+(up?vec2(c.y,-c.z):vec2(-c.y,c.z)),q=g-o,d; float r; if(up?q.x>0.:q.x<0.){ r=max(length(q),1.); d=q/r; } else { r=abs(q.y); d=vec2(0.,q.y<0.?-1.:1.); } float z=up?r:2.*c.z-r,u=z/b.z+b.w,e=clamp(c.x/b.z,0.,.5),s=saw(u,e)-.5; m*=sat(r/b.z-.2); return sat(place(j,g+d*(up?1.:-1.)*m*a.z*s)+m*a.w*s); }
 return place(j,g); }
void main(){ vec2 g=vec2(gl_FragCoord.x,G.y-gl_FragCoord.y); uint s=uint(seed); vec2 q=floor(g)+.5; float n=grain(q,s),m=grain(q+911.,s+7u);
 float by=G.z*pow((g.x/G.x-.5)*2.,2.),e0=E.y>E.x?edge(1.-(g.y+by-E.x)/(E.y-E.x)):0.,e1=E.w>E.z?edge((g.y-by-E.z)/(E.w-E.z)):0.,nb=max(NT.x*e0,NT.y*e1),w0=(1.-NT.x)*e0,w2=(1.-NT.y)*e1,wh=max(w0,w2),fine=1.-wh; vec3 to2=w0>w2?C0:C1; if(NT.w>NT.z) nb=max(nb,1.-edge((g.x-NT.z)/(NT.w-NT.z)));
 float calm=smoothstep(K4.x,K4.y,g.x/G.x)*(1.-smoothstep(K4.z,K4.w,g.y/G.y)); vec3 c;
 if(D.x>0){ float r=length((g-X.xy)/X.w),d=(X.z-r)/M.x,k=sm(d); float pa=k<1.?seen(0,g,calm*MK.x):0.,pb=k>0.?seen(1,g,calm*MK.y*sm(d*.7-.35)):0.; pa=mix(pa,-1.,nb); pb=mix(pb,-1.,nb); float ring=exp(-pow((d-.5)*1.9,2.))*M.y*(1.-nb); c=mix(look(mix(pa,1.,ring)+n*jit*fine,slot.x),look(mix(pb,1.,ring)+n*jit*fine,slot.y),k); }
 else c=look(mix(seen(0,g,calm*MK.x),-1.,nb)+n*jit*fine,slot.x);
 if(FL.w>0.){ float r=length((g-FL.xy)/G.y)/FL.z; float f=FL.w*exp(-r*r); c=mix(c,vec3(1.,0.,0.),sat(f)); fine*=1.-sat(f); }
 vec3 mid=mix(mix(c,to2,.5),vec3(.787,.084,-.2955),(1.-smoothstep(.30,.80,c.x))*step(.9,to2.x)); c=(1.-wh)*(1.-wh)*c+2.*wh*(1.-wh)*mid+wh*wh*to2;
 float k=smoothstep(.02,.34,c.x)*(1.-.62*smoothstep(.72,1.,c.x))*(1.-smoothstep(.985,.999,c.x)); c.x+=m*amp*k*fine; o=vec4(rgb(c),1.); }`;
  /* which of the twelve numbers of a glass are lengths, for each kind; the others are angles, parts and phases */
  const LONG = {
    1: [2, 4, 6, 8, 9, 10, 11],
    2: [2, 4, 5, 6, 8],
    3: [4, 5, 8, 9],
    4: [4, 5, 6, 8, 9, 11],
    5: [4, 5, 6, 8, 9, 10, 11],
    6: [4, 5, 6, 8, 9, 10, 11],
    7: [4, 5, 6, 8, 9, 11],
    8: [2, 4, 5, 6, 8],
    9: [2, 5, 6, 8, 9, 10, 11],
    10: [2, 4, 5, 6, 8],
    11: [4, 5, 6, 11],
    12: [4, 5, 6, 8, 9, 11],
    13: [2, 4, 5, 6, 8, 9],
    14: [2, 5, 6, 8, 9, 11],
    15: [2, 4, 5, 6, 8],
    16: [2, 4, 5, 6, 8, 9, 10]
  };
  /* ==== the thirteen disciplines, each with the glass of its own drawing: bars for music, a weave for fashion, the ball of sports, the slices of a film that runs.
   x, y: the middle of the drawing; z: its size (1 = 640 points high); W, H: the window; R: the colours of the hour; u, v: how far the sun has gone with the hand; t: the time, for what moves */
  const TAU = Math.PI * 2,
    LP = V.LAMP,
    sin = Math.sin;
  V.EVE = V.ramp([
    [0, '#7d6ef3'],
    [0.14, '#8677f9'],
    [0.26, '#8e7ffd'],
    [0.43, '#c6befc'],
    [0.54, '#ece9f8'],
    [0.62, '#fff2ed'],
    [0.72, '#ffccba'],
    [0.86, '#ff8159'],
    [1, '#ff6633']
  ]);
  const sun = (R, x, y, r, p = 0.85) => ({ r: R, q: 160, f: q => LP.sun(q, { x, y, r, p }) }),
    hor = (R, y, r, up) => ({ r: R, q: 128, f: q => LP.horizon(q, { y, r, up }) }),
    hill = (R, x, y, w, h, o = {}) => ({
      r: R,
      q: 240,
      f: () => LP.hill({ x, y, w, h, s: o.s ?? 0.5, b: o.b ?? 0.5, lean: 0, a: 1.7, c: 0.9, k: o.k ?? 0.3 })
    });
  V.FORM13 = {
    photography: ({ x, y, z, W, H, R, u, v, t }) => ({
      l: sun(R, 0.5 + u, 0.5 + v, 0.95, 0.8),
      g: {
        k: 6,
        n: 1,
        push: 4.4,
        shade: 0.1,
        x: x - 465 * z,
        y: y - 372 * z,
        size: 155 * z,
        from: 0.92,
        c0: 250,
        c1: 124 * z,
        c2: 4,
        c3: 3
      },
      turn: t * 0.25
    }),
    'fine-arts': ({ x, y, z, W, H, R, u, v }) => ({
      l: sun(R, x / W + 0.16 + u, y / H - 0.1 + v, 1.7, 0.9),
      g: { k: 16, n: 12, push: 210 * z, shade: 0.16, x, y: y + 10 * z, size: 36 * z, c0: 6, c1: 190 * z, c2: 170 * z }
    }),
    'art-installations': ({ x, y, z, W, H, R, u, v }) => ({
      l: sun(R, x / W + u * 1.4, y / H - 0.04 + v * 1.4, 1.7, 0.9),
      g: { k: 15, n: 10, push: 110 * z, shade: 0.5, x, y: y - 20 * z, size: 260 * z, c0: 7, c1: 0.62 }
    }),
    music: ({ x, y, z, W, H, R, u, v, t }) => ({
      l: hor(R, 0.56 + v, 11, 0.62),
      g: {
        k: 1,
        n: 12,
        push: 0,
        shade: 0.12,
        y: t * 0.5 + u * 6,
        size: 92 * z,
        from: -x / (92 * z),
        c0: 7,
        c3: 210 * z
      }
    }),
    dance: ({ x, y, z, W, H, R, u, v, t }) => ({
      l: { r: R, q: 160, f: q => LP.turning(q + u * 4, { x: x / W, y: y / H, a: 2.2, p: 1 }) },
      g: { k: 2, n: 12, push: 24 * z, shade: 0.14, x, y, size: 40 * z, c0: 5, c2: u * 2, c3: 0.42 }
    }),
    fashion: ({ x, y, z, W, H, R, u, v }) => ({
      l: hor(R, 0.56 + v, 2.2, 0.9),
      g: {
        k: 10,
        n: 0.5,
        push: 130 * z,
        shade: 0.18,
        x: x + 46 * z,
        y,
        size: 104 * z,
        from: 0.7 + u * 5,
        c0: 5,
        c1: 0.025
      }
    }),
    literature: ({ x, y, z, W, H, R, u, v }) => ({
      l: hill(R, x / W + u, 0.56 + v, 0.52, 0.8, { s: 0.5, b: 0.55 }),
      g: { k: 9, n: 12, push: 90 * z, shade: 0.2, x: 1 + u * 3, y, size: 52 * z, c0: 6, c3: 330 * z }
    }),
    'culinary-arts': ({ x, y, z, W, H, R, u, v }) => ({
      l: sun(R, 0.5 + u, 0.5 + v, 0.85, 0.8),
      g: {
        k: 5,
        push: 3.0,
        shade: 0.12,
        x: x - 465 * z,
        y: y - 465 * z,
        size: 310 * z,
        from: 0.94,
        c0: 145 * z,
        c1: W * 0.5,
        c2: H * 0.5,
        c3: 4
      }
    }),
    film: ({ x, y, z, W, H, R, u, v }) => ({
      l: sun(R, (x - 420 * z) / W + u, y / H + v, 1.75, 0.8),
      g: { k: 3, n: 14, push: 0.11, shade: 0.28, x: x - 560 * z, y, size: 0.088, from: 0.5, c0: 6, c1: 60 }
    }),
    theatre: ({ x, y, z, W, H, R, u, v }) => ({
      l: hor(R, 0.62 + v, 1.8, 0.85),
      g: { k: 13, n: 12, push: 190 * z, shade: 0.22, x: x + u * 200, y: y - 372 * z, size: 54 * z, c0: 6, c1: 430 * z }
    }),
    'creative-workshops': ({ x, y, z, W, H, R, u, v }) => ({
      l: { r: R, q: 160, f: q => LP.meet(q + u * 6, { a: 0.8, f: 1.25 }) },
      g: { k: 11, push: 2.2, shade: 0.24, x: x - 390 * z, y: y - 390 * z, size: 156 * z, c1: 0.02, c3: 4 }
    }),
    sports: ({ x, y, z, W, H, R, u, v, t }) => ({
      l: hill(R, x / W + u, 0.7 + v, 0.74, 0.8, { s: 0.46, b: 0.5 }),
      g: {
        k: 12,
        n: 14,
        push: 4.2,
        shade: 0.3,
        x: x - 600 * z,
        y: y + 290 * z,
        size: 500 * z,
        from: 0.3 + u * 3,
        c0: 84 * z,
        c1: 92 * z,
        c2: 0.4,
        c3: 4
      }
    }),
    'health-wellness': ({ x, y, z, W, H, R, u, v, t }) => ({
      l: sun(R, x / W + 0.05 + u, y / H - 0.2 + v, 1.5, 0.85),
      g: {
        k: 14,
        n: 12,
        push: 150 * z,
        shade: 0.16,
        x: 0.6 + t * 0.12 + u * 2,
        y: 0,
        size: 54 * z,
        c0: 8,
        c1: 26 * z,
        c2: TAU / (460 * z),
        c3: 80 * z
      }
    })
  };
  let P = null;
  const Q32 = new Float32Array(32),
    W0 = '#ffffff';
  const prog = C => {
    if (P && P.C === C) return P;
    const { gl } = C,
      p = C.link(FRAG);
    if (!p) return (P = { C, p: null });
    const u = Object.fromEntries(
      [
        'Q',
        'B',
        'E',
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
        'W',
        'K4',
        'FL',
        'NT',
        'MK',
        'R'
      ].map(n => [n, gl.getUniformLocation(p, n)])
    );
    gl.useProgram(p);
    gl.uniform1i(u.R, 0);
    gl.useProgram(C.p);
    return (P = { C, p, u });
  };
  /* can the card do it? otherwise the light stands there without its glass */
  V.readyGlass = () => {
    if (C0.on())
      C0.ready(FRAG, () => {
        const C = C0.open(),
          q = C && prog(C);
        if (q && q.p) C0.taste(C, q.p);
      });
  };
  let waits = 0;
  V.canGlass = () => {
    if (V.soft) return !!V.softGlass;
    const C = C0.on() && C0.open();
    if (!C) return false;
    if (!V.isWritten(C.gl, C.write(FRAG))) {
      if (!waits) {
        waits = 1;
        C0.ready(FRAG, () => {
          waits = 0;
          V.redrawAll();
        });
      }
      return false;
    }
    return !!prog(C).p;
  };
  if (/^(shop|discipline)$/.test(document.body.dataset.page) || document.querySelector('[data-glass]')) C0.needs(FRAG);
  V.glass = (s, A, B, o = {}) => {
    const W = s.w,
      H = s.h;
    if (s.mode === 'svg' || !V.canGlass() || ![A, B].every(g => !g || V.canGlow(g.l, g.t || 0))) {
      const g = B && o.k > 0.5 ? B : A;
      return V.glows(s, [{ box: g.box || [0, 0, W, H], see: [0, 0, W, H], l: g.l, t: g.t || 0 }], o);
    }
    if (V.soft) return V.softGlass(s, A, B, o);
    s.raw([0, 0, W, H], cx => {
      const C = C0.open();
      if (!C) return;
      const { p, u } = prog(C);
      if (!p) return;
      const { gl, cv } = C,
        T = cx.getTransform(),
        a = T.a,
        d = T.d,
        cw = cx.canvas.width,
        ch = cx.canvas.height,
        /* only the rows one sees */ ra = s.ra || 0,
        rb = s.rb ?? ch;
      if (cv.width < cw || cv.height < ch) {
        cv.width = Math.max(cv.width, cw);
        cv.height = Math.max(cv.height, ch);
      }
      gl.viewport(0, 0, cw, ch);
      gl.scissor(0, ch - rb, cw, rb - ra);
      gl.useProgram(p);
      const by = Math.max(0, o.bow || 0);
      gl.uniform3f(u.G, W * a, ch, by * d);
      gl.uniform2i(u.org, 0, 0);
      gl.uniform1f(u.seed, s.seed | 0);
      gl.uniform1f(u.amp, s.amp);
      gl.uniform1f(u.jit, s.jit);
      gl.uniform1f(u.gs, s.gs);
      gl.uniform4f(
        u.E,
        ...(o.top ? [(o.top[0] + by) * d, (o.top[1] + by) * d] : [0, 0]),
        ...(o.foot ? [(o.foot[0] - by) * d, (o.foot[1] - by) * d] : [0, 0])
      );
      gl.uniform3f(u.C0, ...V.hex2lab(W0));
      gl.uniform3f(u.C1, ...V.hex2lab(W0));
      const L = [A, B].filter(Boolean),
        Bx = new Float32Array(8),
        Wx = new Float32Array(24),
        kind = [0, 0],
        as = [1, 1],
        dx = [0, 0],
        slot = [0, 0];
      Q32.fill(0);
      L.forEach((g, j) => {
        const b = g.box || [0, 0, W, H],
          q = C0.readOne(g.l, g.t || 0, b[2] / b[3]);
        C0.put(Q32, j, q.n);
        kind[j] = q.n[0];
        as[j] = Math.min(b[2] / b[3], q.cap || 1e9);
        dx[j] = q.dx;
        slot[j] = C.slotOf(g.l.r, A.l.r);
        Bx.set([b[0] * a, b[1] * d, b[2] * a, b[3] * d], j * 4);
        const w = g.g;
        if (w) {
          const k = w.k,
            v = [
              k,
              w.n || 0,
              w.push || 0,
              w.shade || 0,
              w.x || 0,
              w.y || 0,
              w.size || 1,
              w.from || 0,
              w.c0 || 0,
              w.c1 || 0,
              w.c2 || 0,
              w.c3 || 0
            ];
          for (const i of LONG[k] || LONG[1]) v[i] *= a;
          if (k === 14) v[10] /= a;
          Wx.set(v, j * 12);
        }
      });
      gl.uniform4fv(u.Q, Q32);
      gl.uniform4fv(u.B, Bx);
      gl.uniform4fv(u.W, Wx);
      gl.uniform2i(u.T, ...kind);
      gl.uniform2f(u.A, ...as);
      gl.uniform2f(u.DX, ...dx);
      gl.uniform2i(u.slot, ...slot);
      const c = o.calm || [-2, -1, 2, 3];
      gl.uniform4f(u.K4, ...c);
      gl.uniform4f(
        u.NT,
        o.top && o.top[2] === 'black' ? 1 : 0,
        o.foot && o.foot[2] === 'black' ? 1 : 0,
        ...(o.side ? [o.side[0] * a, o.side[1] * a] : [0, 0])
      );
      gl.uniform2f(u.MK, A.m ?? 1, B ? (B.m ?? 1) : 0);
      const f = o.flash;
      gl.uniform4f(u.FL, ...(f && f[3] > 0 ? [f[0] * a, f[1] * d, f[2], f[3]] : [0, 0, 1, 0]));
      if (B) {
        const at = o.at || [W / 2, H / 2],
          soft = o.soft || 0.5,
          reach =
            Math.max(
              ...[
                [0, 0],
                [W, 0],
                [0, H],
                [W, H]
              ].map(([x, y]) => Math.hypot(x - at[0], y - at[1]))
            ) / H;
        gl.uniform3i(u.D, 1, 0, 0);
        gl.uniform2f(u.M, soft, o.flare || 0);
        gl.uniform4f(u.X, at[0] * a, at[1] * d, clamp(o.k) * (reach + soft), H * d);
      } else gl.uniform3i(u.D, 0, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.useProgram(C.p);
      cx.save();
      cx.setTransform(1, 0, 0, 1, 0, 0);
      cx.drawImage(cv, 0, cv.height - ch + ra, cw, rb - ra, 0, ra, cw, rb - ra);
      cx.restore();
    });
    s.flush();
  };
})();
;window.VACV&&VACV('241751',document.currentScript);
