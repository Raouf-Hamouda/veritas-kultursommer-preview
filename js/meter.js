/* Only with ?meter in the address: scrolls the page three times by itself and shows how many pictures a second this device manages. Nothing is sent anywhere */
(() => {
  const V = window.VAC,
    wait = ms => new Promise(r => setTimeout(r, ms)),
    box = document.createElement('pre');
  box.style.cssText =
    'position:fixed;left:8px;right:8px;bottom:8px;z-index:2147483647;margin:0;padding:12px 14px;background:#fff;color:#000;border:2px solid #000;font:600 13px/1.45 ui-monospace,Menlo,monospace;white-space:pre-wrap;pointer-events:none';
  const say = t => {
    box.textContent = t;
  };
  const run = y0 =>
    new Promise(ok => {
      const F = [];
      let l = 0,
        y = y0;
      const s = performance.now(),
        end = Math.min(y0 + 7000, document.documentElement.scrollHeight - innerHeight),
        f = () => {
          const t = performance.now();
          if (l) {
            F.push([t - l, y]);
            y += 1.2 * Math.min(60, t - l);
          }
          l = t;
          scrollTo({ top: y, behavior: 'instant' });
          y < end && t - s < 9000 ? requestAnimationFrame(f) : ok(F);
        };
      requestAnimationFrame(f);
    });
  const sum = F => {
    const D = F.map(f => f[0]),
      T = D.reduce((a, b) => a + b, 0),
      w = F.reduce((a, b) => (b[0] > a[0] ? b : a), [0, 0]);
    return `${Math.round((D.length / T) * 1000)} a second, ${D.filter(d => d > 25).length} late of ${D.length}, longest ${Math.round(w[0])} ms at ${Math.round(w[1])}`;
  };
  const go = async () => {
    document.body.append(box);
    say('Meter: please do not touch, about 25 seconds');
    while (!document.documentElement.classList.contains('ready')) await wait(100);
    await wait(1800);
    const R = V.render,
      out = [];
    let gpu = '?';
    try {
      const g = document.createElement('canvas').getContext('webgl2'),
        e = g.getExtension('WEBGL_debug_renderer_info');
      gpu = g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER);
      g.getExtension('WEBGL_lose_context')?.loseContext();
    } catch (e) {
      gpu = 'no card';
    }
    const step = async (name, on, off) => {
      scrollTo({ top: 0, behavior: 'instant' });
      await wait(900);
      on();
      say(`Meter: ${name}`);
      const F = await run(0);
      off();
      out.push(`${name}: ${sum(F)}`);
    };
    await step(
      '1 as it is now',
      () => {},
      () => {}
    );
    await step(
      '2 as before (always moving)',
      () => {
        V.always = true;
      },
      () => {
        V.always = false;
      }
    );
    await step(
      '3 without drawings',
      () => {
        V.render = () => {};
        document.documentElement.classList.add('meter0');
      },
      () => {
        V.render = R;
        document.documentElement.classList.remove('meter0');
        V.redrawAll();
      }
    );
    scrollTo({ top: 0, behavior: 'instant' });
    say(
      `${out.join('\n')}\n${innerWidth} x ${innerHeight} @${devicePixelRatio}, level ${V.Q.lv}${V.soft ? ', no card' : ''}, ready after ${Math.round(performance.getEntriesByType('navigation')[0]?.domContentLoadedEventEnd || 0)} ms\n${gpu}\n${navigator.userAgent.replace(/^Mozilla\/5\.0 /, '').slice(0, 110)}`
    );
  };
  const css = document.createElement('style');
  css.textContent = '.meter0 canvas{visibility:hidden}';
  document.head.append(css);
  go();
})();
;window.VACV&&VACV('242330',document.currentScript);
