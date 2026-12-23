/**
 * Inks a letter in, word by word along each visual line, by setting CSS
 * animation timings on the word elements. Nothing is measured per character,
 * so Ethiopic letters and accents are never broken up.
 */
export type Writing = { finish: () => void; done: Promise<void> };

export function startWriting(root: HTMLElement, scroller: HTMLElement): Writing {
  const words = Array.from(root.querySelectorAll<HTMLElement>("[data-word]"));
  const boxes = words.map((el) => ({ el, sign: el.dataset.word === "sign", r: el.getBoundingClientRect() }));

  // Normal pace is about 330px of ink a second; long letters are sped up so
  // that nobody waits much more than half a minute.
  const total = boxes.reduce((sum, b) => sum + b.r.width, 0);
  const pace = Math.max(330, total / 30);
  const top0 = scroller.getBoundingClientRect().top - scroller.scrollTop;

  let t = 0.15;
  let lineTop = Number.NEGATIVE_INFINITY;
  let signing = false;
  const lines: { at: number; bottom: number }[] = [];
  for (const { el, sign, r } of boxes) {
    if (sign && !signing) {
      t += 0.55;
      signing = true;
    }
    if (Math.abs(r.top - lineTop) > r.height * 0.5) {
      t += lines.length ? Math.min(0.16, 50 / pace) : 0;
      lineTop = r.top;
      lines.push({ at: t, bottom: r.bottom - top0 });
    }
    const d = Math.max(0.05, r.width / (sign ? 210 : pace));
    el.style.setProperty("--ink-delay", `${t.toFixed(3)}s`);
    el.style.setProperty("--ink-time", `${(d * 1.25).toFixed(3)}s`);
    t += d;
  }

  root.dataset.ink = "writing";
  const timers: number[] = [];

  // Follow the pen down the page until the reader scrolls for themselves.
  let follow = true;
  const release = () => (follow = false);
  const events = ["wheel", "touchmove", "keydown"] as const;
  events.forEach((e) => scroller.addEventListener(e, release, { passive: true, once: true }));
  for (const line of lines) {
    timers.push(
      window.setTimeout(() => {
        if (!follow) return;
        const target = line.bottom - scroller.clientHeight * 0.68;
        if (target > scroller.scrollTop + 8) scroller.scrollTo({ top: target, behavior: "smooth" });
      }, line.at * 1000),
    );
  }

  let resolve = () => {};
  const done = new Promise<void>((r) => (resolve = r));
  const finish = () => {
    timers.forEach(clearTimeout);
    events.forEach((e) => scroller.removeEventListener(e, release));
    root.dataset.ink = "done";
    resolve();
  };
  timers.push(window.setTimeout(finish, (t + 0.3) * 1000));
  return { finish, done };
}
