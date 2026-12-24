"use strict";
// Draws the gold sphere for the demo. It answers play() and pause() so the page can treat it like a video.
(() => {
  const canvas = document.getElementById("core"), pen = canvas.getContext("2d"), LINES = 96, STEPS = 72;
  let clock = 0, last = 0, frame = 0;
  const bend = (y, a, t) => .2 * Math.sin(y * 3.1 + a * 1.3 + t * .5) + .13 * Math.sin(y * 5.7 - a * 2.1 - t * .37) + .06 * Math.sin(y * 11 + a * 3 + t * .8);
  function draw() {
    const side = Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 2));
    if (!side) return;
    if (canvas.width !== side) canvas.width = canvas.height = side;
    const c = side / 2, r = side * .455;
    pen.clearRect(0, 0, side, side);
    const glow = pen.createRadialGradient(c, c, r * .9, c, c, side / 2);
    glow.addColorStop(0, "rgba(190,130,50,.2)"); glow.addColorStop(1, "rgba(190,130,50,0)");
    pen.fillStyle = glow; pen.beginPath(); pen.arc(c, c, side / 2, 0, 7); pen.fill();
    pen.fillStyle = "#0b0805"; pen.beginPath(); pen.arc(c, c, r, 0, 7); pen.fill();
    pen.lineWidth = Math.max(1, side / 620);
    for (let i = 0; i < LINES; i++) {
      const a = (i / (LINES - 1) - .5) * Math.PI, edge = Math.abs(a) / (Math.PI / 2);
      const shine = .5 + .5 * Math.sin(a * 2.4 + clock * .3);
      pen.strokeStyle = `rgba(${214 + 26 * shine | 0},${160 + 38 * shine | 0},${84 + 44 * shine | 0},${(.2 + .3 * edge * edge + .22 * shine).toFixed(3)})`;
      pen.beginPath();
      for (let k = 0; k <= STEPS; k++) {
        const y = -Math.cos(Math.PI * k / STEPS), width = Math.sqrt(Math.max(0, 1 - y * y)), turn = a + bend(y, a, clock) * Math.cos(a);
        const px = c + r * width * Math.sin(turn), py = c + r * y;
        k ? pen.lineTo(px, py) : pen.moveTo(px, py);
      }
      pen.stroke();
    }
    const shade = pen.createRadialGradient(c, c, 0, c, c, r * .8);
    shade.addColorStop(0, "rgba(5,6,9,.74)"); shade.addColorStop(.55, "rgba(5,6,9,.42)"); shade.addColorStop(1, "rgba(5,6,9,0)");
    pen.fillStyle = shade; pen.beginPath(); pen.arc(c, c, r, 0, 7); pen.fill();
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now - last < 33) return;
    clock += Math.min(now - last, 100) / 1000; last = now; draw();
  }
  canvas.play = async () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  canvas.pause = () => { cancelAnimationFrame(frame); frame = 0; draw(); };
  new ResizeObserver(draw).observe(canvas);
  canvas.play();
})();
