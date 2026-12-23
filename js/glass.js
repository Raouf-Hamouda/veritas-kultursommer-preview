/* A light behind glass.
   One sun stands behind the whole window, and in front of it stands a glass that has the form of a thing: twelve strips for twelve notebooks, arcs for the scarf, rays for the cards, discs for the pins.
   The glass bends the light, as real glass does; where the words stand there is no glass. A new light opens out of the thing that comes, and its glass takes form behind the front of the light.
   At its edges it goes over into the white of the page, or into the night: top and foot = [from, to, 'white' | 'black'], side = [x, x] from the left out of the black. */
(() => {
const V = window.VAC, { clamp, lerp } = V, C0 = V.gpu; if (!C0) return;
/* the glasses. a: kind, number, how far it bends, how much light and shade; b: x, y, size, where it begins; c: what this kind needs besides (all lengths in points of the window) */
const FRAG = C0.HEAD + `
uniform vec4 W[6],K4,FL,NT; uniform vec2 MK;
float saw(float f,float e){ f=fract(f); float a=1.-e; return f<a?f/a:1.-sm((f-a)/e); }
float stair(float u,float e){ float i=floor(u),f=u-i,a=1.-e; return i+(f<a?0.:sm((f-a)/e)); }
float disc(int j,vec2 g,vec2 c,float r,float soft,float mul,float shade,float p,float m){ vec2 q=g-c; float d=length(q),k=sm((r-d)/soft+.5)*m; if(k<=0.) return p; float v=d/r; vec2 h=c+q*mul; return mix(p,sat(place(j,h)+shade*(.5-v*v)),k); }
float seen(int j,vec2 g,float m){ vec4 a=W[j*3],b=W[j*3+1],c=W[j*3+2]; int t=int(a.x+.5); if(t==0||m<=0.) return place(j,g);
 if(t==1){ float u=(g.x-b.x)/b.z+b.w,e=clamp(c.x/b.z,0.,.5),s=saw(u,e)-.5,st=stair(u,e)-a.y*.5; return sat(place(j,g+m*vec2(c.y*s,a.z*s+c.z*st))+m*a.w*s); }
 if(t==2){ vec2 q=g-b.xy; float r=max(length(q),1.),u=r/b.z+b.w,e=clamp(c.x/b.z,0.,.5),s=saw(u,e)-.5; m*=sat(r/b.z-.2); return sat(place(j,b.xy+q/r*max(0.,r+m*a.z*s))+m*a.w*s); }
 if(t==3){ vec2 q=g-b.xy; float r=length(q),an=atan(q.x,-q.y),u=an/b.z+b.w,e=clamp(c.x/max(r*b.z,1.),0.,.5),s=saw(u,e)-.5,z=m*a.z*s; m*=sat(r/c.y-.3); return sat(place(j,b.xy+vec2(q.x*cos(z)-q.y*sin(z),q.x*sin(z)+q.y*cos(z)))+m*a.w*s); }
 if(t==4){ float p=place(j,g); vec2 q=g-b.xy; float st=TAU/a.y,k=floor(atan(q.y,q.x)/st+b.w+.5)-b.w; vec2 cc=b.xy+b.z*vec2(cos(k*st),sin(k*st)); p=disc(j,g,cc,c.x,c.w,a.z,a.w,p,m); return c.y>0.?disc(j,g,b.xy,c.y,c.w,a.z,a.w,p,m):p; }
 if(t==5){ vec2 q=(g-b.xy)/b.z,i=floor(q); vec2 cc=b.xy+(i+.5)*b.z; return disc(j,g,cc,c.x,c.w,a.z,a.w,place(j,g),m); }
 if(t==6){ vec2 z=vec2(b.z,c.y),i=floor((g-b.xy)/z),cc=b.xy+(i+.5)*z,q=g-cc,h=z*.5-c.z-abs(q); float k=sm(min(h.x,h.y)/c.w+.5)*m; if(k<=0.) return place(j,g); return mix(place(j,g),sat(place(j,cc+q*a.z)+a.w*(q.y/z.y)),k); }
 if(t==7){ float y=abs(g.y-b.y)/b.z,k=sm((1.-y)*b.z/c.w+.5)*m*sm((c.x-g.x)/c.y+.5); if(k<=0.) return place(j,g); return mix(place(j,g),sat(place(j,vec2(b.x+(g.x-b.x)*c.z,b.y+(g.y-b.y)*a.z))+a.w*(.5-y*y)),k); }
 if(t==8){ vec2 q=g-b.xy; float r=max(length(q),1.),u=log(1.+r/b.z)*a.y+b.w,e=clamp(c.x*a.y/(r+b.z),0.,.5),s=saw(u,e)-.5; return sat(place(j,b.xy+q/r*max(0.,r+m*a.z*s*(r/b.z)))+m*a.w*s); }
 if(t==9){ float u=(g.y-b.y)/b.z+b.w,e=clamp(c.x/b.z,0.,.5),s=saw(u,e)-.5,st=stair(u,e)-a.y*.5; return sat(place(j,g+m*vec2(a.z*s+c.z*st,c.y*s))+m*a.w*s); }
 return place(j,g); }
void main(){ vec2 g=vec2(gl_FragCoord.x,G.y-gl_FragCoord.y); uint s=uint(seed); vec2 q=floor(g)+.5; float n=grain(q,s),m=grain(q+911.,s+7u);
 float by=G.z*pow((g.x/G.x-.5)*2.,2.),e0=E.y>E.x?edge(1.-(g.y+by-E.x)/(E.y-E.x)):0.,e1=E.w>E.z?edge((g.y-by-E.z)/(E.w-E.z)):0.,nb=max(NT.x*e0,NT.y*e1),w0=(1.-NT.x)*e0,w2=(1.-NT.y)*e1,wh=max(w0,w2),fine=1.-wh; vec3 to2=w0>w2?C0:C1; if(NT.w>NT.z) nb=max(nb,1.-edge((g.x-NT.z)/(NT.w-NT.z)));
 float calm=smoothstep(K4.x,K4.y,g.x/G.x)*(1.-smoothstep(K4.z,K4.w,g.y/G.y)); vec3 c;
 if(D.x>0){ float r=length((g-X.xy)/X.w),d=(X.z-r)/M.x,k=sm(d); float pa=k<1.?seen(0,g,calm*MK.x):0.,pb=k>0.?seen(1,g,calm*MK.y*sm(d*.7-.35)):0.; pa=mix(pa,-1.,nb); pb=mix(pb,-1.,nb); float ring=exp(-pow((d-.5)*1.9,2.))*M.y*(1.-nb); c=mix(look(mix(pa,1.,ring)+n*jit*fine,slot.x),look(mix(pb,1.,ring)+n*jit*fine,slot.y),k); }
 else c=look(mix(seen(0,g,calm*MK.x),-1.,nb)+n*jit*fine,slot.x);
 if(FL.w>0.){ float r=length((g-FL.xy)/G.y)/FL.z; float f=FL.w*exp(-r*r); c=mix(c,vec3(1.,0.,0.),sat(f)); fine*=1.-sat(f); }
 vec3 mid=mix(mix(c,to2,.5),vec3(.6689,.0494,-.1738),(1.-smoothstep(.30,.80,c.x))*step(.9,to2.x)); c=(1.-wh)*(1.-wh)*c+2.*wh*(1.-wh)*mid+wh*wh*to2;
 float k=smoothstep(.02,.34,c.x)*(1.-.62*smoothstep(.72,1.,c.x))*(1.-smoothstep(.985,.999,c.x)); c.x+=m*amp*k*fine; o=vec4(rgb(c),1.); }`;
let P = null; const Q32 = new Float32Array(32), W0 = '#ffffff';
const prog = C => { if (P && P.C === C) return P; const { gl } = C, p = C.link(FRAG); if (!p) return P = { C, p: null }; const u = Object.fromEntries(['Q', 'B', 'E', 'G', 'D', 'T', 'slot', 'org', 'A', 'M', 'DX', 'seed', 'amp', 'jit', 'gs', 'X', 'C0', 'C1', 'W', 'K4', 'FL', 'NT', 'MK', 'R'].map(n => [n, gl.getUniformLocation(p, n)])); gl.useProgram(p); gl.uniform1i(u.R, 0); gl.useProgram(C.p); return P = { C, p, u }; };
/* can the card do it? otherwise the light stands there without its glass */
V.canGlass = () => { const C = C0.on() && C0.open(); return !!(C && prog(C).p); };
V.glass = (s, A, B, o = {}) => { const W = s.w, H = s.h; if (s.mode === 'svg' || !V.canGlass() || ![A, B].every(g => !g || V.canGlow(g.l, g.t || 0))) { const g = B && o.k > .5 ? B : A; return V.glows(s, [{ box: g.box || [0, 0, W, H], see: [0, 0, W, H], l: g.l, t: g.t || 0 }], o); }
  s.raw([0, 0, W, H], cx => { const C = C0.open(); if (!C) return; const { p, u } = prog(C); if (!p) return; const { gl, cv } = C, T = cx.getTransform(), a = T.a, d = T.d, cw = cx.canvas.width, ch = cx.canvas.height; if (cv.width < cw || cv.height < ch) { cv.width = Math.max(cv.width, cw); cv.height = Math.max(cv.height, ch); }
    gl.viewport(0, 0, cw, ch); gl.scissor(0, 0, cw, ch); gl.useProgram(p); const by = Math.max(0, o.bow || 0); gl.uniform3f(u.G, W * a, ch, by * d); gl.uniform2i(u.org, 0, 0); gl.uniform1f(u.seed, s.seed | 0); gl.uniform1f(u.amp, s.amp); gl.uniform1f(u.jit, s.jit); gl.uniform1f(u.gs, s.gs);
    gl.uniform4f(u.E, ...(o.top ? [(o.top[0] + by) * d, (o.top[1] + by) * d] : [0, 0]), ...(o.foot ? [(o.foot[0] - by) * d, (o.foot[1] - by) * d] : [0, 0])); gl.uniform3f(u.C0, ...V.hex2lab(W0)); gl.uniform3f(u.C1, ...V.hex2lab(W0));
    const L = [A, B].filter(Boolean), Bx = new Float32Array(8), Wx = new Float32Array(24), kind = [0, 0], as = [1, 1], dx = [0, 0], slot = [0, 0]; Q32.fill(0); L.forEach((g, j) => { const b = g.box || [0, 0, W, H], q = C0.readOne(g.l, g.t || 0, b[2] / b[3]); C0.put(Q32, j, q.n); kind[j] = q.n[0]; as[j] = Math.min(b[2] / b[3], q.cap || 1e9); dx[j] = q.dx; slot[j] = C.slotOf(g.l.r, A.l.r); Bx.set([b[0] * a, b[1] * d, b[2] * a, b[3] * d], j * 4);
      const w = g.g; if (w) { const k = w.k, z = v => v * a; const ang = k === 3; Wx.set([k, w.n || 0, k === 4 || k === 5 || k === 6 || k === 7 || ang ? w.push : z(w.push), w.shade || 0, z(w.x || 0), z(w.y || 0), ang ? w.size : z(w.size), w.from || 0, z(w.c0 || 0), z(w.c1 || 0), k === 7 ? w.c2 || 0 : z(w.c2 || 0), z(w.c3 || 0)], j * 12); } });
    gl.uniform4fv(u.Q, Q32); gl.uniform4fv(u.B, Bx); gl.uniform4fv(u.W, Wx); gl.uniform2i(u.T, ...kind); gl.uniform2f(u.A, ...as); gl.uniform2f(u.DX, ...dx); gl.uniform2i(u.slot, ...slot); const c = o.calm || [-2, -1, 2, 3]; gl.uniform4f(u.K4, ...c); gl.uniform4f(u.NT, o.top && o.top[2] === 'black' ? 1 : 0, o.foot && o.foot[2] === 'black' ? 1 : 0, ...(o.side ? [o.side[0] * a, o.side[1] * a] : [0, 0])); gl.uniform2f(u.MK, A.m ?? 1, B ? B.m ?? 1 : 0); const f = o.flash; gl.uniform4f(u.FL, ...(f && f[3] > 0 ? [f[0] * a, f[1] * d, f[2], f[3]] : [0, 0, 1, 0]));
    if (B) { const at = o.at || [W / 2, H / 2], soft = o.soft || .5, reach = Math.max(...[[0, 0], [W, 0], [0, H], [W, H]].map(([x, y]) => Math.hypot(x - at[0], y - at[1]))) / H; gl.uniform3i(u.D, 1, 0, 0); gl.uniform2f(u.M, soft, o.flare || 0); gl.uniform4f(u.X, at[0] * a, at[1] * d, clamp(o.k) * (reach + soft), H * d); } else gl.uniform3i(u.D, 0, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.useProgram(C.p); cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(cv, 0, cv.height - ch, cw, ch, 0, 0, cw, ch); cx.restore(); }); s.flush(); };
})();
