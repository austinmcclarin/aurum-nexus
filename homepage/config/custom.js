(() => {
'use strict';
const key = Symbol.for('aurum.meridian.6.5');
if (window[key]) { window[key].refresh(); return; }
let current, suspended = false;
const changes = new MutationObserver(refresh);
const controller = new AbortController();
const lifetime = {signal:controller.signal};
function refresh() {
  if (suspended || !document.body) return;
  const shell = document.querySelector('#inner_wrapper');
  const ready = shell?.querySelector('#layout-groups,#services,#bookmarks') &&
    getComputedStyle(document.documentElement).getPropertyValue('--aurum-css-version').trim() === '65';
  if (current && (!ready || !current.host.isConnected || current.shell !== shell)) {
    current.stop();
    current = null;
  }
  if (!ready) return;
  if (current) { current.refreshMenu(); return; }
  const host = document.createElement('section');
  host.id = 'aurum-nexus';
  host.dataset.release = '6.5';
  host.setAttribute('aria-label','Aurum Nexus');
  const scope = new AbortController();
  document.body.append(host);
  try {
    const refreshMenu = mount(host,scope.signal);
    current = {host,shell,refreshMenu,stop() { scope.abort(); host.remove(); }};
  } catch (error) {
    scope.abort();
    host.remove();
    dispose();
    console.error('Meridian failed to mount',error);
  }
}
function suspend() {
  suspended = true;
  changes.disconnect();
  current?.stop();
  current = null;
}
function resume() {
  suspended = false;
  changes.observe(document.documentElement,{subtree:true,childList:true,characterData:true,
    attributes:true,attributeFilter:['href','rel','target','download','referrerpolicy','data-name','title']});
  refresh();
}
function dispose() {
  suspend();
  controller.abort();
  delete window[key];
}
window[key] = {refresh,dispose};
window.addEventListener('pagehide',suspend,lifetime);
window.addEventListener('pageshow',resume,lifetime);
document.addEventListener('load',e=>{ if (e.target.tagName === 'LINK') refresh(); },{capture:true,...lifetime});
resume();

function mount(host,signal) {
const root = host.attachShadow({mode:'open'});
const $ = (s,parent=root) => parent.querySelector(s);
const all = (s,parent=root) => Array.from(parent.querySelectorAll(s));
const cleanup = fn => signal.addEventListener('abort',fn,{once:true});

root.innerHTML = "<style>:host {\n  color-scheme: dark;\n  --gold: #efd19b;\n  --bright: #ffe4b5;\n  --ink: #f4f4f5;\n  --soft: #bbc1ca;\n  --quiet: #9ea5b1;\n  --line: #c4ced523;\n  --mono: 'Adwaita Mono', 'SFMono-Regular', Consolas, 'Liberation Mono', monospace;\n  --sans: 'Fira Sans', 'Segoe UI', Arial, sans-serif;\n  font: clamp(12.5px, min(.9vw, 1.6vh), 27px)/1.35 var(--mono);\n  font-variant-numeric: tabular-nums;\n  background: #06080c;\n  color: var(--ink);\n}\n* { box-sizing: border-box }\nh1, h2, h3, p, ul, dl, dd { margin: 0 }\nsvg { display: block }\n.icon { width: 1.3em; height: 1.3em; flex: none; stroke: currentColor; stroke-width: 1.6; fill: none; stroke-linecap: round; stroke-linejoin: round }\n[data-icon] { display: inline-flex; align-items: center; gap: .35em }\nbutton, a {\n  color: inherit;\n  border: 0;\n  background: none;\n  padding: 0;\n  font: inherit;\n  letter-spacing: inherit;\n  text-transform: inherit;\n  cursor: pointer;\n  transition: color .2s, background-color .2s, border-color .2s;\n}\nbutton:focus-visible, a:focus-visible, [tabindex]:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px }\nbutton:disabled { cursor: default }\nbutton:hover:not(:disabled), a:hover { color: var(--bright) }\n[hidden] { display:none !important }\n.deck {\n  margin: auto;\n  min-height: 100svh;\n  display: grid;\n  grid-template-rows: 4.25rem minmax(39.4rem, 1fr) 3.95rem 4.2rem;\n  padding: 1.45vh 2.65vw 2.5vh;\n  gap: 1.95vh;\n  font-size: .88rem;\n  background:\n    radial-gradient(ellipse at 48% 43%, #17191f 0%, #080b1080 44%, transparent 66%),\n    linear-gradient(104deg, #0c0e12, #05070a 30%, #05070a 70%, #0b0d11);\n}\n\n/* Mast and the thin meridian line */\n.mast, .brand, .tools, .tools time, .source, h2, h2 button, footer, aside, aside ul, aside li, nav button {\n  display: flex;\n  align-items: center;\n}\n.mast { position: relative; justify-content: space-between; padding-bottom: .85rem }\n.brand { gap: 1rem }\n.brand > svg { width: 2.86rem; color: var(--gold) }\nh1, h2, nav, .edition, .source, .kicker { text-transform: uppercase }\nh1 { font: 600 1.63rem var(--sans); letter-spacing: .18em }\nh1 span { color: var(--gold); font-weight: 300 }\n.edition { font-size: .8rem; color: var(--soft); letter-spacing: .14em; padding-left: 1.35rem; border-left: 1px solid #ffffff42 }\n.edition span { color: var(--gold); margin: 0 .12rem }\n.tools { gap: .7rem }\n.tools time { gap: 1rem; padding: 0 .8rem 0 1.5rem; margin-left: .85rem; border-left: 1px solid #ffffff42 }\n#date { color: var(--soft); letter-spacing: .06em; text-transform: uppercase; font-size: .82rem }\n#clock { font-size: 1.16rem; letter-spacing: .045em }\n.source, .kicker { color: var(--gold); font-size: .78rem; letter-spacing: .1em; gap: .65rem }\n.source .icon { width: 1.4rem; height: 1.4rem }\n.tools button, #close {\n  display: grid;\n  place-items: center;\n  border: 1px solid #c4ced539;\n  width: 2.25rem;\n  height: 2.25rem;\n  color: var(--soft);\n  background: #ffffff03;\n}\n.tools button:hover:not(:disabled), #close:hover { color: var(--bright); border-color: #efcf946b; background: #efcf940c }\n.horizon {\n  position: absolute;\n  inset: auto 0 .36rem;\n  height: 1px;\n  background: linear-gradient(90deg, var(--line), #edd2a35c 46%, transparent 49.5% 50.5%, #edd2a35c 54%, var(--line));\n}\n.horizon span, .horizon::before, .horizon::after {\n  position: absolute;\n  content: \"\";\n  top: 50%;\n  left: 50%;\n  transform: translate(-50%, -50%) rotate(45deg);\n  background: var(--gold);\n  width: .42rem;\n  aspect-ratio: 1;\n  box-shadow: 0 0 .9rem #ffeab88c;\n}\n.horizon::before, .horizon::after { width: .2rem; margin-left: -1.25rem }\n.horizon::after { margin-left: 1.25rem }\n\n/* Matched left and right instrument wings */\nmain {\n  --wing: 27.8%;\n  display: grid;\n  grid-template: \"compute sky storage\" 1.12fr \"network sky ai\" 1fr / var(--wing) 1fr var(--wing);\n  row-gap: 2.5vh;\n  padding-block: .55vh;\n}\n#compute { grid-area: compute }\n#storage { grid-area: storage }\n#network { grid-area: network }\n#ai { grid-area: ai }\n.instrument {\n  --edge: 90deg;\n  position: relative;\n  isolation: isolate;\n  display: flex;\n  flex-direction: column;\n  justify-content: space-between;\n  min-width: 0;\n  padding-inline: 1.18rem;\n  background: linear-gradient(var(--edge), #171b21b5, #10131899 65%, #11141b30);\n  transition: background-color .4s;\n}\n#storage, #ai { --edge: 270deg }\n.instrument::before, .instrument::after {\n  position: absolute;\n  content: \"\";\n  inset: 0 0 auto;\n  height: 1px;\n  background: linear-gradient(var(--edge), #efd19b9e, #e9e2d743 50%, #efcf9461);\n}\n.instrument::after { inset: auto 0 0; background: linear-gradient(var(--edge), #d7dfef30, transparent) }\n.instrument:is(:hover, :focus-within, .linked) { background-color: #dcb4730c }\nh2 {\n  font: 500 1.08rem/1.15 var(--sans);\n  letter-spacing: .16em;\n}\n.instrument h2 { height: 3.5rem; border-bottom: 1px solid var(--line); flex: none }\n.instrument h2::before {\n  content: \"\";\n  position: absolute;\n  left: 0;\n  top: -1px;\n  height: 3px;\n  width: 4.3rem;\n  background: linear-gradient(110deg, var(--gold) 73%, transparent 73% 78%, var(--gold) 78% 85%, transparent 85% 90%, var(--gold) 90%);\n  box-shadow: 0 0 1rem #ffda8930;\n}\n:is(#storage, #ai) h2::before { left: auto; right: 0; transform: scaleX(-1) }\nh2 button { width: 100%; height: 100%; gap: .9rem; text-align: left }\nh2 .icon { color: var(--gold) }\nh2 small { margin-left: auto; font: .73rem var(--mono); color: var(--quiet); letter-spacing: .09em }\n[data-icon=\"open\"] .icon { color: var(--soft); width: 1.03rem; transition: transform .22s }\n.instrument:is(:hover, :focus-within, .linked) [data-icon=\"open\"] .icon { color: var(--bright); transform: translate(2px, -2px) }\n.pair { flex: 1; display: grid; grid-template-rows: 1fr 1fr }\n.pair article {\n  display: grid;\n  align-items: center;\n  grid-template-columns: 6.4rem 1fr;\n  gap: 1.1rem;\n  min-width: 0;\n}\n.pair article + article { border-top: 1px solid var(--line) }\nh3 { font: 500 1.1rem var(--sans); letter-spacing: .03em }\n.row { display: flex; align-items: baseline; justify-content: space-between; gap: .3em }\nb, strong { font-weight: 500 }\nfooter, .resolvers {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: .5rem;\n  border-top: 1px solid var(--line);\n  min-height: 2.95rem;\n  font-size: .84rem;\n  color: var(--soft);\n}\nfooter span, .resolvers span { display: inline-flex; gap: .65rem; align-items: center }\nfooter b, .resolvers b { color: var(--ink) }\n[data-icon=\"check\"] .icon { color: var(--gold); width: 1.08em; height: 1.08em }\n.online { display: flex; align-items: center; color: var(--soft); font-size: .78rem; gap: .38rem }\n.dial { position: relative; color: var(--gold) }\n.dial > svg { width: 100% }\n.dial .arc { stroke: currentColor; stroke-width: 4; transition: stroke-dasharray .65s ease }\n.dial div { position: absolute; inset: 32% 0 0; text-align: center; font-size: .7rem; color: var(--soft); letter-spacing: .1em }\n.dial strong { display: block; font: 400 1.73rem/1.25 var(--sans); color: var(--ink); letter-spacing: -.025em }\n.dial small { color: var(--gold); font-size: .91rem; margin-left: .1em }\n.trace {\n  height: 2.75rem;\n  position: relative;\n  margin: .26rem 0 .4rem;\n  background:\n    linear-gradient(90deg, #dbe7ff0d 1px, transparent 1px) 0 0 / 8.333% 100%,\n    linear-gradient(#dbe7ff10 1px, transparent 1px) 0 0 / 100% 33.333%;\n  border-bottom: 1px solid var(--line);\n  cursor: crosshair;\n  color: var(--gold);\n}\n.trace svg { width: 100%; height: 100%; overflow: visible }\n.trace > *, .histogram > * { pointer-events: none }\n.trace .marker, .histogram .marker {\n  position: absolute;\n  inset: 0 auto 0 var(--position);\n  width: 1px;\n  background: var(--bright);\n}\n.marker span {\n  position: absolute;\n  left: 0;\n  transform: translateX(-50%);\n  bottom: calc(100% + .16rem);\n  white-space: nowrap;\n  padding: .25rem .6rem;\n  color: var(--bright);\n  background: #13161c;\n  border: 1px solid #dabc8580;\n  font-size: .78rem;\n  z-index: 1;\n}\n.marker.left span { transform: none }\n.marker.right span { transform: translateX(-100%) }\n#nodes article:nth-child(2) .trace { color: #c6d6e9 }\n.memory { display: flex; align-items: center; gap: .6rem; font-size: .78rem; color: var(--soft) }\n.meter { flex: 1; background: #ffffff19; height: .42rem; mask: repeating-linear-gradient(90deg,#000 0 3.5%,transparent 3.5% 4.5%) }\n.meter div { height: 100%; background: linear-gradient(90deg,#a88a5a, #fce0a8) }\n.memory b { color: var(--ink) }\n.drive, .lattice { width: 100%; max-height: 6.15rem; color: var(--gold) }\n.usage { font-size: 1.08rem; color: var(--gold) }\n.capacity .meter { margin: .78rem 0 .68rem; height: .65rem; mask: repeating-linear-gradient(90deg,#000 0 1.93%,transparent 1.93% 2.5%) }\n.capacity .meter div { overflow: hidden }\n.capacity .meter div::after {\n  content: \"\";\n  display: block;\n  height: 100%;\n  background: linear-gradient(95deg, transparent 33%, #fff0c795 50%, transparent 68%);\n  animation: glint 14s ease-in-out infinite;\n}\n.capacity .row:last-child { font-size: .8rem; color: var(--soft) }\n#stores article + article .meter div::after { animation-delay: 1s }\n@keyframes glint {\n  0% { transform: translateX(-100%) }\n  16%,100% { transform: translateX(100%) }\n}\n.capacity .row:last-child b { color: var(--ink) }\n.traffic, .dns-stats { display: flex; align-items: center; justify-content: space-between; gap: 1.35rem }\n.traffic { margin: .75rem 0 .4rem }\n.total { color: var(--soft); font-size: .84rem }\n.total strong { color: var(--ink); display: block; font: 400 2.2rem/1.22 var(--sans); letter-spacing: .015em }\n#dns-chart { width: 55% }\n.histogram { height: 3.7rem; display: flex; align-items: end; gap: 1.25%; position: relative; cursor: crosshair; border-bottom: 1px solid #eac48a66 }\n.histogram i { flex: 1; background: linear-gradient(#f3d696, #96703780) }\n.dns-stats { color: var(--soft); font-size: .83rem; margin: .5rem 0 .95rem }\n.dns-stats span { gap: .42em }\n.dns-stats .icon { color: var(--gold); margin-right: .15rem }\n.dns-stats b { color: var(--bright); font-size: .95rem }\n.resolvers { min-height: 3.25rem; color: var(--ink) }\n.resolvers b { color: var(--soft); font-size: .8rem }\n.wan { font-size: .76rem; color: var(--quiet) }\n.wan b { color: var(--soft) }\n.wan span { gap: .35rem }\n.state {\n  font-size: .71rem;\n  color: var(--soft);\n  display: inline-flex;\n  align-items: center;\n  gap: .5rem;\n}\n.state::before { content: \"\"; width: 1rem; border-top: 2px dotted #a8b1be8c }\n.metrics { display: grid; grid-template-columns: 1fr 1fr; gap: .45rem 1.45rem; font-size: .8rem; margin-top: .6rem }\n.metrics .row { color: var(--soft) }\n.metrics dd { color: var(--quiet) }\n\n/* The back and front orbital arcs straddle the translucent video plane. */\n.space {\n  grid-area: sky;\n  position: relative;\n  container-type: size;\n  isolation: isolate;\n  overflow: clip;\n  overflow-clip-margin: .5vh;\n  clip-path: inset(-1.5vh 0);\n}\n.space::before, .space::after {\n  position: absolute;\n  content: \"\";\n  inset: -1.5vh 0;\n  pointer-events: none;\n}\n.space::before {\n  background:\n    radial-gradient(ellipse 49% 51% at 60% 42%, #a2693b33, transparent),\n    radial-gradient(ellipse 45% 52% at 35% 65%, #516d9536, transparent);\n}\n.space::after {\n  z-index: -1;\n  opacity: .93;\n  background: url(/images/example.svg) center / 52rem;\n  mask-image: radial-gradient(ellipse 74% 70%, black 48%, transparent);\n}\n.system {\n  position: absolute;\n  top: 50%;\n  left: 50%;\n  transform: translate(-50%, -50%);\n  width: min(100cqw, 114cqh);\n  aspect-ratio: 1;\n  pointer-events: none;\n}\n.system > canvas, .paths, #anchors { position: absolute; inset: 0; width: 100%; height: 100% }\n.paths { fill: none; stroke: var(--gold); overflow: visible }\n.paths path { transition: opacity .35s }\n.paths.far { mask-image: radial-gradient(closest-side, #0001 55%, black 65%) }\n.sphere {\n  position: absolute;\n  inset: 16%;\n  mix-blend-mode: screen;\n  background: radial-gradient(closest-side at 53% 46%, #cd8b4538, #e5b77812 85%, transparent);\n  animation: hover 14s ease-in-out infinite alternate;\n}\n.sphere::after {\n  content: \"\";\n  position: absolute;\n  inset: 4.6%;\n  border-radius: 50%;\n  background: radial-gradient(closest-side, transparent 85%, #ffd18b11 97%, #ffe2b245 99%, transparent);\n  box-shadow: -1rem 1rem 5rem #eaaa4a0d, 1rem -.6rem 4rem #f9bf6121;\n}\nvideo {\n  width: 100%;\n  height: 100%;\n  display: block;\n  border-radius: 50%;\n  mix-blend-mode: screen;\n  mask-image: radial-gradient(closest-side, black 90%, transparent);\n  opacity: .84;\n  filter: brightness(1.38) saturate(.88);\n}\n@keyframes hover { from { transform: translateY(-.8%) } to { transform: translateY(.8%) } }\n.anchor {\n  display: grid;\n  place-items: center;\n  position: absolute;\n  transform: translate(-50%, -50%);\n  width: 2.7rem;\n  aspect-ratio: 1;\n  pointer-events: auto;\n  color: var(--bright);\n}\n.anchor i {\n  width: .94rem;\n  aspect-ratio: 1;\n  transform: rotate(45deg);\n  border: 1px solid #f2d59c99;\n  background: #241f18;\n  display: grid;\n  place-items: center;\n  box-shadow: 0 0 1.3rem #ffc36055;\n  transition: transform .35s, border-color .35s;\n}\n.anchor i::after {\n  content: \"\";\n  width: .36rem;\n  height: .36rem;\n  background: #fff6de;\n  box-shadow: 0 0 .45rem #ffd786, 0 0 1rem .4rem #f6ae446b;\n}\n.anchor.linked i { transform: rotate(135deg) scale(1.25); border-color: var(--bright) }\n.wire {\n  position: absolute;\n  width: 50cqw;\n  height: 1.75rem;\n  pointer-events: none;\n  opacity: .7;\n  color: #eed39a;\n  transition: opacity .25s;\n}\n.wire.west { right: 50% }\n.wire.east { left: 50% }\n.wire.north { bottom: 50% }\n.wire.south { top: 50% }\n.wire::after, .wire::before {\n  content: \"\";\n  background: currentColor;\n  position: absolute;\n  height: 1px;\n  width: calc(100% - 1.75rem);\n  opacity: .72;\n}\n.west::before { left: 0 }\n.east::before { right: 0 }\n.north::before { top: 0 }\n.south::before { bottom: 0 }\n.wire::after { width: 2.475rem; transform: rotate(45deg) }\n.west::after { right: 0; transform-origin: right center }\n.east::after { left: 0; transform-origin: left center }\n.north::after { bottom: 0 }\n.south::after { top: 0 }\n.east.north::after, .west.south::after { transform: rotate(-45deg) }\n.anchor.linked .wire { opacity: 1; filter: drop-shadow(0 0 3px #ffbc56) }\n.wire b { display: none }\n\n/* The health lamps are deliberately binary. */\naside { border-block: 1px solid var(--line); gap: 2.35rem; padding-inline: .85rem; background: #10141a63 }\naside h2 { font-size: .81rem; letter-spacing: .13em; gap: .65rem; color: var(--gold) }\naside h2 .icon { width: 1.35rem; height: 1.35rem }\naside ul { list-style: none; padding: 0; flex: 1; justify-content: space-between; gap: .4rem }\naside li { font-size: .79rem; gap: .56rem; white-space: nowrap }\n.lamp {\n  border-radius: 50%;\n  width: .54rem;\n  height: .54rem;\n  background: #0a0b0c;\n  border: 1px solid #686c71;\n}\n.lamp.on { border: 0; background: #72ebaa; box-shadow: 0 0 .5rem #65e99780, 0 0 1rem #65e99738 }\nnav { display: grid; grid-template-columns: repeat(6,1fr); gap: .8rem }\nnav button {\n  position: relative;\n  justify-content: center;\n  gap: .9rem;\n  font: 500 .92rem var(--sans);\n  letter-spacing: .13em;\n  background: linear-gradient(115deg,#ffffff09,transparent), #0c0f13;\n  border-block: 1px solid #eaebf12b;\n  border-inline: 1px solid #eaebf115;\n}\nnav button::after {\n  content: \"\";\n  position: absolute;\n  inset: auto 50% -1px;\n  background: var(--gold);\n  height: 2px;\n  transition: inset .25s;\n}\nnav button:is(:hover,:focus-visible) { background-color: #221f1a; border-color: #d7b78078 }\nnav button:is(:hover,:focus-visible)::after { inset-inline: 30% }\nnav .icon { color: var(--gold); width: 1.26rem; height: 1.26rem }\nnav small { font: .76rem var(--mono); color: var(--gold); letter-spacing: .05em; padding-right: .86rem; border-right: 1px solid #ebd29d57 }\n\n/* Inspection sheet and category launcher */\ndialog {\n  width: min(95vw,44rem);\n  max-width: none;\n  max-height: 90svh;\n  background: linear-gradient(135deg, #181b21, #0c0e12 75%);\n  color: var(--ink);\n  border: 1px solid #e6c8954a;\n  border-top: 2px solid var(--gold);\n  padding: 0;\n  box-shadow: 0 2rem 5rem #000a;\n}\ndialog[open] { animation: reveal .2s ease-out }\n@keyframes reveal { from { opacity: 0; transform: translateY(.5rem) } }\ndialog::backdrop { background: #010204c9 }\n.sheet { padding: 1.9rem }\n#close { position: absolute; top: 1.45rem; right: 1.45rem }\ndialog h2 { margin: .9rem 0 1.4rem; font-size: 1.3rem }\ndialog h3 { margin: 1.45rem 0 .7rem; color: var(--gold) }\ndialog p { color: var(--soft); line-height: 1.65 }\ndialog .trace, dialog .histogram { height: 7rem; margin: 1rem 0 .45rem }\n.axis { display: flex; justify-content: space-between; color: var(--quiet); font-size: .8rem }\ndialog .metrics { margin: 1rem 0; font-size: .88rem; gap: .7rem 1.8rem }\ndialog .metrics dd { color: var(--ink) }\n.launch {\n  display: flex;\n  justify-content: space-between;\n  width: 100%;\n  text-decoration: none;\n  padding: .95rem .6rem;\n  border-top: 1px solid var(--line);\n}\n.launch:hover { background: #edc07e0a }\n.launch .icon { color: var(--gold) }\n#notice { margin-bottom: 1rem; min-height: 2.9em }\n\n/* Add summaries along the longer orbital leads on ultrawide screens. */\n@media (min-aspect-ratio: 21/10) and (min-width: 1500px) {\n  main { --wing: 26% }\n  .instrument { padding-inline: 1.65rem }\n  .pair article { gap: 1.5rem; grid-template-columns: 7rem 1fr }\n  .wire b { display: block; position: absolute; font-size: .73rem; letter-spacing: .04em; white-space: nowrap; color: var(--bright) }\n  .west b { right: 2rem }\n  .east b { left: 2rem }\n  .north b { bottom: calc(100% + .45rem) }\n  .south b { top: calc(100% + .45rem) }\n  aside { padding-inline: 1.4rem; gap: 3.5rem }\n  aside li { font-size: .86rem }\n}\n@media (max-width: 1240px) {\n  main { --wing: 29.8% }\n  .pair article { grid-template-columns: 5.5rem 1fr; gap: .75rem }\n  .instrument { padding-inline: .9rem }\n  aside { gap: 1.25rem; padding-inline: .4rem }\n  aside li { font-size: .75rem; gap: .45rem }\n  .dns-stats { gap: .6rem; font-size: .8rem }\n  nav { gap: .5rem }\n  nav button { gap: .62rem; font-size: .85rem }\n}\n@media (max-width: 1080px), (max-aspect-ratio: 6/5) {\n  :host { font-size: clamp(13px,1.55vw,16px) }\n  .deck { grid-template-rows: auto auto auto auto; gap: 1.2rem }\n  .mast { padding-bottom: 1rem }\n  #date, .edition { display: none }\n  main {\n    grid-template: \"sky sky\" min(70vw, 49vh) \"compute storage\" 23rem \"network ai\" 21rem / minmax(0,1fr) minmax(0,1fr);\n    gap: 1.25rem;\n    padding: 0;\n  }\n  .wire { display: none }\n  aside { display: block; padding: 1rem }\n  aside ul { margin-top: .95rem; display: grid; grid-template-columns: repeat(5,auto); gap: 1rem }\n  aside li { font-size: .82rem }\n  nav { grid-template-columns: repeat(3,1fr); grid-auto-rows: 3.8rem }\n}\n@media (max-width: 740px) {\n  .deck { padding: 1.15rem 4vw 1.75rem }\n  .brand { gap: .58rem }\n  .brand > svg { width: 2rem }\n  h1 { font-size: 1.1rem; letter-spacing: .13em }\n  .source { font-size: .71rem }\n  .source .icon, .tools time, #screen { display: none }\n  .tools { gap: .65rem }\n  .tools button { width: 2.55rem; height: 2.55rem }\n  main { grid-template: \"sky\" min(76vw, 26rem) \"compute\" 23rem \"storage\" 23rem \"network\" 21rem \"ai\" 21rem / 100% }\n  .space { clip-path: inset(-1.2rem -3vw) }\n  .anchor { width: 3.2rem }\n  .anchor i { width: .74rem }\n  .anchor i::after { width: .28rem; height: .28rem }\n  aside ul, nav { grid-template-columns: 1fr 1fr }\n  aside li, nav button { font-size: .86rem }\n  .sheet { padding: 1.35rem }\n  dialog .metrics { grid-template-columns: 1fr }\n  .metrics { column-gap: .95rem }\n}\n@media (max-width: 375px) {\n  :host { font-size: 12px }\n  .pair article { grid-template-columns: 4.9rem 1fr; gap: .55rem }\n  .wan, .dns-stats { font-size: .71rem }\n  .traffic { gap: .7rem }\n  .total strong { font-size: 1.9rem }\n}\n.deck.still .sphere, .deck.still .capacity .meter div::after { animation-play-state: paused }\n@media (prefers-reduced-motion: reduce) {\n  *, *::before, *::after { animation: none !important; transition: none !important }\n}\n\n/* Only the illustrations and the moving end of each orbital lead change. */\n.drive { overflow: visible }\n.drive .tray {\n  animation-timing-function: cubic-bezier(.42, 0, .25, 1);\n  animation-iteration-count: infinite;\n}\n.drive .middle { animation-name: seat-middle; animation-duration: 12s }\n.drive .lid { animation-name: seat-lid; animation-duration: 12s }\n.drive .backup { animation-name: seat-backup; animation-duration: 15s }\n\n/* Individual translate leaves the original SVG assembly transforms in place. */\n@keyframes seat-middle {\n  0%, 10%, 52%, 100% { translate: 0 0 }\n  29%, 39% { translate: 0 calc(-.5 * var(--lift)) }\n}\n@keyframes seat-lid {\n  0%, 10%, 67%, 100% { translate: 0 0 }\n  29%, 53% { translate: 0 calc(-1 * var(--lift)) }\n}\n@keyframes seat-backup {\n  0%, 56%, 90%, 100% { translate: 0 0 }\n  70%, 77% { translate: 0 -12px }\n}\n\n.orbits, .hub, .meridian {\n  transform-origin: 56px 54px;\n  transform-box: view-box;\n}\n.orbits { animation: orbit-turn 36s linear infinite }\n.hub { animation: orbit-turn 32s linear infinite reverse }\n.meridian { animation: inclination 38s ease-in-out infinite }\n@keyframes orbit-turn { to { transform: rotate(360deg) } }\n@keyframes inclination {\n  0%, 100% { transform: scaleY(1) }\n  25% { transform: scaleY(.87) }\n  75% { transform: scaleY(1.13) }\n}\n\n/* The hit area, annotation, horizontal run and bend stay fixed. The moving\n   tip and last diagonal receive matching keyframes in meridian-motion.js. */\n.anchor { min-width: 44px }\n.tip {\n  display: grid;\n  position: absolute;\n  inset: 0;\n  place-items: center;\n  pointer-events: none;\n}\n.wire::after { content: none }\n.lead {\n  position: absolute;\n  height: 1px;\n  transform-origin: left center;\n  background: currentColor;\n  opacity: .72;\n}\n.west .lead { left: calc(100% - 1.75rem) }\n.east .lead { left: 1.75rem }\n.north .lead { top: 0 }\n.south .lead { bottom: 0 }\n\n.still :is(.tray, .orbits, .meridian, .hub) { animation-play-state: paused }\n.still .dial .arc { transition: none }\nvideo { object-fit: cover }\n#nodes article > div, .capacity { min-width:0 }\n.memory, .capacity .row { white-space:nowrap }\n.memory .meter { min-width:1rem }\n.dial strong.unavailable { font: .9rem/2.4 var(--mono) }\n.dial strong.unavailable small { display:none }\n.dns-stats { gap:.5rem }\n.dns-stats span { white-space:nowrap }\n.dns-stats b { font-size:.89rem }\n.histogram { gap:0; justify-content:space-between }\n.histogram i { flex:none; width:calc(74% / var(--bars)); min-width: .5px }\n.histogram.empty { align-items:center; justify-content:center; font-size:.78rem; color:var(--quiet); cursor:default }\n.trace[data-empty]::before { content:attr(data-empty); position:absolute; inset:0; display:grid; place-items:center; color:var(--quiet); font-size:.77rem }\naside li { position:relative }\n.tooltip { position:absolute; display:none; bottom:calc(100% + .55rem); right:0; padding:.45rem .7rem; border:1px solid var(--line); background:#12151b; color:var(--ink); z-index:2 }\naside li:nth-child(-n+5) .tooltip { left:0; right:auto }\naside li:is(:hover,:focus-visible) .tooltip { display:block }\n.status-ok::before { content:'\u2713'; color:var(--gold) }\n.status-ok { display:inline-flex; align-items:center; gap:.35em }\n#detail .metrics { column-gap:1.2rem }\n#detail .row { flex-wrap:wrap }\n#detail .launch { overflow-wrap:anywhere }\n.wire b { font-size:.7rem }\n@media (max-width:740px) {\n  aside li:nth-child(odd) .tooltip { left:0; right:auto }\n  aside li:nth-child(even) .tooltip { right:0; left:auto }\n  .tooltip { white-space:normal; width:11rem }\n}\n@media (max-width:375px) {\n  .capacity .row:last-child, .memory { font-size:.71rem }\n  .memory { gap:.3rem }\n}\n\n/* Keep the healthy state quiet. Exact state is available on hover or focus. */\n[data-health=\"down\"] { --signal:#ff8580 }\n[data-health=\"warning\"] { --signal:#ffc363 }\n[data-health=\"maintenance\"] { --signal:#89beff }\n[data-health=\"unknown\"] { --signal:#bbc2cb }\n.source { color:var(--signal,var(--gold)); cursor:help; line-height:1.4; text-align:right }\n.source:focus-visible, aside li:focus-visible { outline:1px solid var(--gold); outline-offset:.32rem }\naside li { cursor:help }\naside li:focus .tooltip { display:block }\naside li:not([data-health=\"ok\"]) { color:var(--signal) }\naside li .lamp {\n  flex:none; width:.64rem; height:.64rem; border:0; border-radius:50%;\n  background:var(--signal,#72ebaa);\n  box-shadow:0 0 .5rem color-mix(in srgb,var(--signal,#72ebaa) 48%,transparent);\n}\n@media(max-width:1350px) { .source { max-width:23rem } }\n@media(max-width:740px) {\n  .source { letter-spacing:.04em }\n  .brand { flex:none }\n}\n@media(max-width:900px) { .source { max-width:17rem } }\n@media(max-width:740px) { .source { max-width:clamp(7rem,calc(92vw - 17rem),22rem) } }\n[data-health=\"review\"] { --signal:#efd19b }\n.tools button.source {\n  display:flex; width:auto; height:auto; background:none; border:none;\n  padding:.45rem 0; color:var(--signal,var(--gold)); cursor:pointer;\n}\n.tools button.source:hover {color:var(--bright);background:none;border:none}\n.source::after { content:''; width:.35rem;height:.35rem; border:solid currentColor; border-width:0 1px 1px 0; transform:translateY(-.1rem) rotate(45deg) }\n.incident-head,.incident-line,.incident-meta,.triage {display:flex;align-items:center;justify-content:space-between;gap:.6rem;flex-wrap:wrap}\n.incident-head {color:var(--soft);font-size:.88rem;padding-bottom:1rem}\n.live-label,.incident-meta strong {font-size:.75rem;letter-spacing:.11em;text-transform:uppercase}\n.live-label {color:var(--gold)}\n.incident {border-top:1px solid var(--line);padding:1.15rem 0 .95rem}\n.incident:last-child {padding-bottom:0}\n.incident-meta {font-size:.8rem;color:var(--soft);margin-bottom:.58rem}\n.incident-meta strong {color:var(--signal)}\n.incident-meta strong::before {content:'';display:inline-block;width:.55rem;height:.55rem;background:currentColor;border-radius:50%;margin-right:.55rem}\n.incident-line strong {font:600 1.16rem var(--sans)}\n.incident-dest {font-size:.88rem;color:var(--soft)}\na.incident-dest {display:flex;align-items:center;gap:.45rem;color:var(--gold);text-decoration:none}\n.incident p,.clear-message {margin:.8rem 0;font-size:.92rem}\n.triage {justify-content:flex-start;margin-top:.9rem}\n.triage button {padding:.64rem .85rem;color:var(--gold);background:#efd19b08;border:1px solid #efd19b52;font-size:.85rem}\n.triage button:hover {background:#efd19b18;border-color:var(--gold)}\n@media(max-width:480px){.triage button {width:100%;min-height:42px}}\n\n.modes { border:0; padding:0; margin:0; display:grid; gap:.7rem; min-width:0 }\n.modes label { display:flex; gap:1rem; align-items:center; border:1px solid var(--line); padding:1rem; cursor:pointer }\n.modes input { flex:none; width:1rem; height:1rem; margin:0; accent-color:var(--gold) }\n.modes label:is(:hover,:focus-within) { border-color:var(--gold) }\n.modes label:has(:checked) { border-color:#efd19b90; background:#efd19b0b; color:var(--gold) }\n.modes strong { font:600 1.18rem var(--sans) }\n.modes small { display:block; font-size:.91rem; color:var(--soft); margin-top:.3rem; line-height:1.5 }\n#motion-note { margin:1rem 0 0; font-size:.85rem }\n@media(max-width:480px){\n  .mast { display:grid; grid-template-columns:minmax(0,1fr) auto auto; row-gap:.5rem; column-gap:.55rem }\n  .tools { display:contents }\n  .tools button.source { min-width:0; white-space:normal; grid-row:2; grid-column:1/-1; max-width:100%; text-align:left; font-size:.8rem; padding:.4rem .5rem .4rem 0 }\n  .tools .source .icon { display:block }\n}\n\n.wan { gap:.24rem; font-size:.73rem; flex-wrap:wrap; line-height:1.35 }\n.wan span { gap:.24rem; white-space:nowrap }\n.wan span:first-child b { color:var(--signal,#72ebaa) }\n.wan span:nth-child(2), .wan span:nth-child(3) {color:var(--gold)}\n#wan-note {font-size:.88rem}\n#providers article:last-child .metrics dd { color:var(--ink); white-space:nowrap }\n#providers article:last-child .metrics .row:nth-child(odd) dd, #quota b { color:var(--bright); font-weight:600 }\n#quota .meter { margin:.6rem 0; height:.32rem }\n#quota .meter div { background:var(--gold); height:100% }\n#providers .state.status-ok::before { content:\"\u2713\"; width:auto; border:0 }\n</style><div class=\"deck\"><header class=\"mast\">\n    <div class=\"brand\">\n      <svg viewBox=\"0 0 50 44\" aria-hidden=\"true\">\n        <path fill=\"currentColor\" d=\"M0 43 24 1H28L9 43ZM14 43 30 9 50 43H40L30 25 23 43Z\"/>\n      </svg>\n      <h1>Aurum <span>Nexus</span></h1>\n      <span class=\"edition\">V6.5 <span>/</span> Meridian</span>\n    </div>\n    <div class=\"tools\">\n      <button class=\"source\" aria-haspopup=\"dialog\" aria-controls=\"meridian-dialog\" title=\"Open Incident Center\"><span data-icon=\"pulse\"></span><span id=\"summary\" aria-live=\"polite\" aria-atomic=\"true\"></span></button>\n      <time><span id=\"date\"></span><span id=\"clock\"></span></time>\n      <button id=\"preferences\" aria-label=\"Motion settings\" title=\"Motion settings\" aria-haspopup=\"dialog\" aria-controls=\"meridian-dialog\"><svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M2 7h4m5 0h11M2 17h11m5 0h4\"/><circle cx=\"8.5\" cy=\"7\" r=\"2.5\"/><circle cx=\"15.5\" cy=\"17\" r=\"2.5\"/></svg></button><button id=\"motion\" aria-label=\"Pause decorative motion\" title=\"Pause decorative motion\"></button>\n      <button id=\"screen\" aria-label=\"Enter fullscreen\" title=\"Enter fullscreen\" data-icon=\"expand\"></button>\n    </div>\n    <div class=\"horizon\" aria-hidden=\"true\"><span></span></div>\n  </header>\n\n  <main>\n    <section id=\"compute\" class=\"instrument\" aria-labelledby=\"compute-title\">\n      <h2 id=\"compute-title\">\n        <button data-inspect=\"compute\" aria-label=\"Inspect compute\">\n          <span data-icon=\"chip\"></span>Compute<small>15 min &nbsp; / &nbsp; 5 s</small><span data-icon=\"open\"></span>\n        </button>\n      </h2>\n      <div class=\"pair\" id=\"nodes\"></div>\n      <footer id=\"cluster\"></footer>\n    </section>\n\n    <section id=\"storage\" class=\"instrument\" aria-labelledby=\"storage-title\">\n      <h2 id=\"storage-title\">\n        <button data-inspect=\"storage\" aria-label=\"Inspect storage\">\n          <span data-icon=\"storage\"></span>Storage<small>Capacity</small><span data-icon=\"open\"></span>\n        </button>\n      </h2>\n      <div class=\"pair\" id=\"stores\"></div>\n      <footer id=\"pool\"></footer>\n    </section>\n\n    <section id=\"network\" class=\"instrument\" aria-labelledby=\"network-title\">\n      <h2 id=\"network-title\">\n        <button data-inspect=\"network\" aria-label=\"Inspect network\">\n          <span data-icon=\"network\"></span>Network<small>AdGuard</small><span data-icon=\"open\"></span>\n        </button>\n      </h2>\n      <div class=\"traffic\">\n        <div class=\"total\"><strong id=\"dns-count\"></strong> DNS queries</div>\n        <div id=\"dns-chart\"></div>\n      </div>\n      <div class=\"dns-stats\">\n        <span data-icon=\"shield\"><b id=\"blocked\"></b> blocked</span>\n        <span data-icon=\"timer\"><b id=\"mean\">\u2014</b> processing</span>\n      </div>\n      <div class=\"resolvers\"></div>\n      <footer class=\"wan\"><span>WAN <b>\u2014</b></span><span>\u2193 <b>\u2014</b></span><span>\u2191 <b>\u2014</b></span><span>RTT <b>\u2014</b></span><span>Loss <b>\u2014</b></span></footer>\n    </section>\n\n    <section id=\"ai\" class=\"instrument\" aria-labelledby=\"ai-title\">\n      <h2 id=\"ai-title\">\n        <button data-inspect=\"ai\" aria-label=\"Inspect AI Core\">\n          <span data-icon=\"ai\"></span>AI Core<small>Local &nbsp; / &nbsp; Cloud</small><span data-icon=\"open\"></span>\n        </button>\n      </h2>\n      <div class=\"pair\" id=\"providers\"></div>\n    </section>\n\n    <div class=\"space\" role=\"group\" aria-label=\"Orbital telemetry shortcuts\">\n      <div class=\"system\">\n        <canvas width=\"1440\" height=\"1440\" aria-hidden=\"true\"></canvas>\n        <svg class=\"paths far\" viewBox=\"-500 -500 1000 1000\" aria-hidden=\"true\"></svg>\n        <div class=\"sphere\">\n          <video muted loop playsinline preload=\"none\" poster=\"/images/example.webp\" aria-hidden=\"true\"><source src=\"/images/example.webm\" type=\"video/webm\"><source src=\"/images/example.mp4\" type=\"video/mp4\"></video>\n        </div>\n        <svg class=\"paths near\" viewBox=\"-500 -500 1000 1000\" aria-hidden=\"true\"></svg>\n        <div id=\"anchors\"></div>\n      </div>\n    </div>\n  </main>\n\n  <aside aria-labelledby=\"health\">\n    <h2 id=\"health\"><span data-icon=\"pulse\"></span>Service health</h2>\n    <ul></ul>\n  </aside>\n  <nav aria-label=\"Service categories\"></nav>\n\n  <dialog id=\"meridian-dialog\" aria-labelledby=\"dialog-title\">\n    <div class=\"sheet\">\n      <button id=\"close\" aria-label=\"Close\" data-icon=\"close\" autofocus></button>\n      <div class=\"kicker\">Meridian &nbsp; / &nbsp; Telemetry</div>\n      <h2 id=\"dialog-title\"></h2>\n      <div id=\"detail\"></div>\n    </div>\n  </dialog>\n</div>";
const deck = $('.deck');
const repeat = (count, fn) => Array.from({length: count}, (_, i) => fn(i)).join('');
const number = n => n.toLocaleString('en-US');
const icons = {
  chip: 'M5 5H19V19H5Z M9 9H15V15H9Z M9 2V5M15 2V5M9 19V22M15 19V22M2 9H5M2 15H5M19 9H22M19 15H22',
  storage: 'M3 4H21V10H3ZM3 14H21V20H3ZM6 7H9M6 17H9M17 7H18M17 17H18',
  network: 'M9 2H15V8H9ZM2 16H8V22H2ZM16 16H22V22H16ZM12 8V12M5 16V12H19V16',
  ai: 'M12 2L21 7V17L12 22L3 17V7ZM12 2V12L21 17M3 17L12 12M3 7L12 22L21 7Z',
  pulse: 'M1 12H6L10 3L14 21L18 12H23',
  open: 'M5 19L19 5M6 5H19V18',
  expand: 'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
  shrink: 'M9 3V9H3M21 9H15V3M15 21V15H21M3 15H9V21',
  check: 'M4 12L9 17L20 6',
  shield: 'M12 2L21 6V11Q21 18 12 22Q3 18 3 11V6ZM8 12L11 15L16 9',
  timer: 'M4 14A8 8 0 1 0 20 14A8 8 0 1 0 4 14M10 2H14M12 2V6M12 14L15 11M18 8L20 6',
  pause: 'M8 5V19M16 5V19',
  play: 'M6 4L19 12L6 20Z',
  close: 'M5 5L19 19M19 5L5 19',
  personal: 'M8 7A4 4 0 1 0 16 7A4 4 0 1 0 8 7M4 21V19Q4 14 12 14Q20 14 20 19V21',
  media: 'M3 4H21V20H3ZM10 9L15 12L10 15Z',
  downloads: 'M12 3V15M7 10L12 15L17 10M3 15V20H21V15',
  admin: 'M4 6H12M16 6H20M4 12H8M12 12H20M4 18H14M18 18H20M12 4H16V8H12ZM8 10H12V14H8ZM14 16H18V20H14Z',
  links: 'M8 16L16 8M9 8L13 4A5 5 0 0 1 20 11L16 15M8 9L4 13A5 5 0 0 0 11 20L15 16'
};
function icon(key) {
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[key]}"/></svg>`;
}
all('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)));


const providers = [
  ['Local GPU', ['GPU', 'VRAM', 'Temp', 'Power', 'Loaded models', 'Inference server', 'Active requests']],
  ['OpenAI', ['Allowance', 'Remaining', 'Credits', 'Reset', 'Agent activity']]
];

function meter(value) {
  return `<div class="meter" aria-hidden="true"><div style="width:${value}%"></div></div>`;
}
function metrics(entries) {
  return `<dl class="metrics">${entries.map(([label,value]) =>
    `<div class="row"><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
}
function gauge() {
  return `<div class="dial">
    <svg viewBox="0 0 112 112" fill="none" aria-hidden="true">
      <g transform="rotate(133 56 56)">
        <circle cx="56" cy="56" r="50" pathLength="360" stroke="#e5d6ba99"
          stroke-width="5" stroke-dasharray="${repeat(60, () => '1.35 3.55 ')}0 66"/>
        <circle cx="56" cy="56" r="42" pathLength="360" stroke="#ffffff1f" stroke-width="4" stroke-dasharray="294 66"/>
        <circle class="arc" cx="56" cy="56" r="42" pathLength="360"/>
      </g>
    </svg>
    <div><strong><span></span><small>%</small></strong>CPU</div>
  </div>`;
}
function drive(i) {
  const count = i ? 2 : 3;
  return `<svg class="drive" viewBox="0 0 112 108" aria-hidden="true">
    <defs>
      <linearGradient id="lid${i}" x2=".9" y2=".6">
        <stop stop-color="#7d766b"/><stop offset=".4" stop-color="#37383a"/><stop offset="1" stop-color="#20242b"/>
      </linearGradient>
      <linearGradient id="face${i}"><stop stop-color="#18191d"/><stop offset=".51" stop-color="#343431"/><stop offset=".52" stop-color="#181b20"/><stop offset="1" stop-color="#0d0f14"/></linearGradient>
    </defs>
    <g stroke-width=".82" stroke-linejoin="round" transform="translate(0 ${i ? 10 : 0})">
      ${repeat(count,j => `<g transform="translate(0 ${(count-1-j)*20})">
        <path d="M6 27L56 6L106 27V42L56 63L6 42Z" fill="url(#face${i})" stroke="#b0a796"/>
        <path d="M6 27L56 6L106 27L56 48Z" fill="url(#lid${i})" stroke="#d9c298"/>
        <path d="M56 48V63" stroke="#dfcca7"/>
        <path d="M12 36L24 41" stroke="#ffe3a6" stroke-width="2.4"/>
        <path d="M64 52L100 37" stroke="#988e7b"/>
        ${repeat(6,k => `<path d="M${31+k*3} ${41+1.26*k}v5" stroke="#a6987a"/>`)}
      </g>`)}
      <path d="M21 27L56 12L91 27L56 42Z" stroke="#d8c4a673" fill="none"/>
      ${repeat(5,k => `<path stroke="#ccb381" d="M${39+4*k} ${26-1.7*k}l19 8"/>`)}
    </g></svg>`;
}
// Two quiet wire models distinguish the reserved local and cloud channels.
function lattice(i) {
  const points = [[56,6],[98,29],[98,78],[56,102],[14,78],[14,29],[56,31],[77,66],[35,66],[56,54]];
  const mesh = `<path d="M56 6L98 29V78L56 102L14 78V29ZM56 6V54L98 78M14 78L56 54M14 29L56 102L98 29ZM56 6L14 78H98ZM56 31L77 66H35Z"/>
    ${points.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="2.7" fill="#f7d699"/>`).join('')}`;
  const globe = `<circle cx="56" cy="54" r="44"/>
    ${repeat(5,k => `<ellipse cx="56" cy="54" rx="44" ry="17" transform="rotate(${k*36} 56 54)"/>`)}
    <circle cx="56" cy="54" r="9" stroke-dasharray="2 3"/>`;
  return `<svg class="lattice" viewBox="0 0 112 108" fill="none" stroke="currentColor" stroke-width="1.1" aria-hidden="true">
    <g opacity=".78" transform="translate(8.4 8.1) scale(.85)">${i ? globe : mesh}</g>
  </svg>`;
}


function trace(i, expanded = false) {
  const id = (expanded ? 'large' : 'small')+i;
  return `<div class="trace" data-node="${i}" tabindex="0" role="slider"
    aria-label="${nodes[i].name} CPU history" aria-valuemin="0" aria-valuemax="180">
    <svg viewBox="0 0 540 100" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="${id}" x2="0" y2="1">
        <stop stop-color="currentColor" stop-opacity=".48"/>
        <stop offset="1" stop-color="currentColor" stop-opacity=".01"/>
      </linearGradient></defs>
      <path fill="url(#${id})"/>
      <path stroke="currentColor" vector-effect="non-scaling-stroke" stroke-width="1.65" fill="none" stroke-linejoin="round"/>
    </svg><div class="marker" hidden><span></span></div>
  </div>`;
}

// Radii and inclination in the shared 1000-unit orbital plane.
// Endpoints are also the panel anchors, keeping leads attached at any aspect ratio.
const orbits = [
  {rx: 456, ry: 183, angle: -30, period: 51, color: '#ffdc9d', ends: ['storage','network']},
  {rx: 456, ry: 166, angle: 30, period: 72, color: '#ccdbef', ends: ['ai','compute']},
  {rx: 490, ry: 198, angle: -32, period: 90, color: '#ffe7ba', dotted: true},
  {rx: 420, ry: 242, angle: -20, period: 58, color: '#ebc385'},
  {rx: 395, ry: 235, angle: 14, period: 80, color: '#d4def2', dotted: true}
];

function drawPaths() {
  for (const front of [false,true]) {
    const layer = $(front ? '.near' : '.far');
    layer.innerHTML = orbits.map(({rx,ry,angle,period,color,dotted,ends},i) => {
      const sign = front ? 1 : -1;
      const arc = `M${rx*sign},0 A${rx},${ry} 0 0 1 ${-rx*sign},0`;
      const opacity = (front ? .67 : .46) * (ends ? 1 : .62);
      const trail = dotted ? 'stroke-dasharray="1.6 7" stroke-width="1.45"' : 'stroke-width="1"';
      // Matching delays put each satellite on one half of the ellipse at a time.
      const delay = -period*((.13+i*.27+(front ? 0 : .5))%1);
      return `<g transform="rotate(${angle})" stroke="${color}">
        <path d="${arc}" opacity="${opacity}" ${trail}/>
        <g stroke="none" fill="${color}">
          <animateMotion path="${arc}" dur="${period}s" begin="${delay}s" repeatCount="indefinite"
            calcMode="linear" keyTimes="0;.5;1" keyPoints="0;1;1"/>
          <animate attributeName="opacity" dur="${period}s" begin="${delay}s" repeatCount="indefinite"
            calcMode="discrete" values="1;0" keyTimes="0;.5"/>
          <circle r="13" opacity=".065"/><circle r="7" opacity=".17"/>
          <circle r="3.1" fill="#fff1d0"/>
        </g></g>`;
    }).join('');
  }
  for (const {rx, angle, ends} of orbits) {
    if (!ends) continue;
    ends.forEach((key,index) => {
      const t = angle*Math.PI/180 + index*Math.PI;
      const x = rx*Math.cos(t), y = rx*Math.sin(t);
      const [title,label] = channel[key];
      $('#anchors').insertAdjacentHTML('beforeend', `
        <button class="anchor" style="left:${50+x/10}%;top:${50+y/10}%" data-inspect="${key}"
          aria-label="Inspect ${title} from orbit" title="${title}">
          <span class="wire ${x < 0 ? 'west' : 'east'} ${y < 0 ? 'north' : 'south'}"><b>${label}</b></span><i></i>
        </button>`);
    });
  }
}

// One static texture for the dust belt, scattered glints and soft atmospheric light.
// No per-frame canvas work or unbounded particle simulation.
function paintDust() {
  const canvas = $('canvas');
  const ctx = canvas.getContext('2d');
  ctx.scale(canvas.width/1000,canvas.height/1000);
  ctx.translate(500,500);
  let seed = 724;
  function random() {
    seed = Math.imul(seed,1664525)+1013904223 >>> 0;
    return seed/4294967296;
  }
  function halo(x,y,r,color) {
    const fill = ctx.createRadialGradient(x,y,0,x,y,r);
    fill.addColorStop(0,color);
    fill.addColorStop(1,'transparent');
    ctx.fillStyle = fill;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  ctx.globalCompositeOperation = 'lighter';
  ctx.rotate(-Math.PI/6);
  ctx.save();
  ctx.scale(1,.55);
  halo(265,0,300,'#ec9f4f33');
  halo(-305,12,240,'#adccff26');
  ctx.restore();
  for (let j=0; j<3300; j++) {
    const t = 2*Math.PI*random();
    const spread = (random()+random()+random()-1.5);
    const x = (435+spread*70)*Math.cos(t);
    const y = (201+spread*80)*Math.sin(t);
    const radius = .24+.95*random()**4;
    ctx.globalAlpha = (.12+.68*random())*(Math.hypot(x,y)<305 ? .25 : 1);
    ctx.fillStyle = random() < .7 ? '#ffcf86' : '#dfedff';
    ctx.beginPath();
    ctx.arc(x,y,radius,0,Math.PI*2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (let j=0; j<28; j++) {
    const t = random()*Math.PI*2;
    const r = 320+random()*125;
    const x = r*Math.cos(t), y = r*Math.sin(t);
    halo(x,y,13,'#ffd78944');
    halo(x,y,4,'#fff3d6f0');
  }
  // A sparse near field stays visible through the illuminated film.
  for (let j=0; j<215; j++) {
    const t = random()*Math.PI*2;
    const r = Math.sqrt(random())*449;
    const x = r*Math.cos(t), y = r*Math.sin(t);
    halo(x,y,1.2+random()*2,'#fff8dfaa');
  }
}

function setTool(el, glyph, label) {
  el.innerHTML = icon(glyph);
  el.title = label;
  el.setAttribute('aria-label',label);
}

function clock() {
  const now = new Date();
  $('#clock').textContent = now.toLocaleTimeString('en-GB');
  $('#date').textContent = now.toLocaleDateString('en-GB',{weekday:'short',day:'2-digit',month:'short'});
  $('time').dateTime = now.toISOString();
}

  function normalizeNAS(pools, datasets, alerts, at) {
    const matches = Array.isArray(pools) ? pools.filter(p => p?.name === "ExamplePool") : [];
    const roots = Array.isArray(datasets) ? datasets.filter(d =>
      d?.pool === "ExamplePool" && d.name === d.pool) : [];
    const healthy = matches.length === 1 ? matches[0].healthy : null;
    const pending = alerts?.pending;
    const usedBytes = roots[0]?.used?.parsed;
    const free = roots[0]?.available?.parsed;
    const totalBytes = Number.isSafeInteger(usedBytes) && Number.isSafeInteger(free) ? usedBytes + free : NaN;
    const capacity = matches.length === 1 && roots.length === 1 &&
      [usedBytes, free, totalBytes].every(n => Number.isSafeInteger(n) && n >= 0) && totalBytes > 0;
    return {at, healthy:typeof healthy === "boolean" ? healthy : null,
      pending:Number.isSafeInteger(pending) && pending >= 0 ? pending : null,
      value:capacity ? {usedBytes,totalBytes} : null};
  }


  async function readTelemetry(url,signal) {
    try {
      const response = await fetch(url,{mode:"same-origin",credentials:"same-origin",
        cache:"no-store",redirect:"error",signal});
      if (!response.ok) return null;
      const data = await response.json();
      return data?.error ? null : data;
    } catch { return null; }
  }


  const legacyRoots = "#layout-groups, #services, #bookmarks";
  const healthMonitors = Array.from({length:10}, (_, i) => [201+i, 'Demo '+(i+1)]);

  function findGroup(name) {
    const headings = document.querySelectorAll(
      ":is(" + legacyRoots + ") :is(.service-group-name, .bookmark-group-name, h2, h3)"
    );
    return Array.from(headings)
      .find(heading => heading.textContent.trim() === name)
      ?.closest(".services-group, .bookmark-group");
  }

  function heartbeatTime(value) {
    // Kuma writes UTC, including when the public timestamp has no zone suffix.
    if (typeof value !== "string") return NaN;
    const match = /^(\d{4}-\d\d-\d\d)[ T](\d\d:\d\d:\d\d)(\.\d{1,3})?(Z|[+-]\d\d:\d\d)?$/.exec(value);
    if (!match) return NaN;
    const [,date,time,fraction = "",zone = "Z"] = match;
    const local = date + "T" + time;
    const check = new Date(local + "Z");
    if (!Number.isFinite(+check) || !check.toISOString().startsWith(local)) return NaN;
    return Date.parse(local + fraction + zone);
  }

  function healthReading(monitors, histories, id, name, now) {
    const unavailable = {status:"Monitoring unavailable"};
    if (!monitors) return unavailable;
    const matches = monitors.filter(m => m?.id === id);
    if (!matches.length) return {status:"Monitor missing"};
    if (matches.length !== 1 || matches[0].name !== name) return {status:"Monitor mismatch"};
    const history = histories?.[id];
    if (!Array.isArray(history) || !history.length) return unavailable;

    let latest = -Infinity, code;
    for (const beat of history) {
      const at = heartbeatTime(beat?.time);
      // An undated or future sample could mask an outage. Fail closed.
      if (!Number.isFinite(at) || at > now) return unavailable;
      if (at > latest) {
        latest = at;
        code = beat.status;
      } else if (at === latest && code !== beat.status) {
        code = null;
      }
    }
    const expires = latest + 180000;
    if (now >= expires) return {status:"Stale heartbeat"};
    const status = Number.isInteger(code) && ["Down","Operational","Pending","Maintenance"][code];
    return {status:status || "Unknown status", expires};
  }


// Reuse only validated, expiry-aware readings from the instrument renderers.
const checks = new Map();
const summary = $('#summary'), badge = $('.source');
function check(name,kind,detail) {
  checks.set(name,{kind,detail});
}
function updateSummary() {
  const counts = {down:0,review:0,warning:0,unknown:0,maintenance:0};
  for (const {kind} of checks.values()) {
    if(kind==='ok') continue;
    counts[kind]++;
  }
  const {down,warning,review,unknown,maintenance}=counts;
  const kind = down?'down':warning?'warning':unknown?'unknown':review?'review':maintenance?'maintenance':'ok';
  const labels=[];
  if(down) labels.push(down+' down');
  if(warning) labels.push(warning+' warning'+(warning===1?'':'s'));
  if(unknown) labels.push(down||warning||review||maintenance?unknown+' unknown':'Telemetry incomplete');
  if(review) labels.push('NAS review');
  if(maintenance) labels.push(maintenance+' in maintenance');
  const caption = labels.join(' \u00b7 ') || 'All systems operational';
  if(badge.dataset.health!==kind) badge.dataset.health=kind;
  text(summary,caption);
  renderCenter();
}

// The proxy supplies a total only. Never infer intent or severity from that number.
const lastPoll={};
let review=null;
function checkNAS(nas,now){
  const n=nas?.pending;
  if(review && (!n || review.count!==n || review.until<=now || nas.at-review.last>=60)) review=null;
  if(review) review.last=nas.at;
  const kind=n==null?'unknown':!n?'ok':review?.kind||'review';
  check('NAS alerts',kind,n==null?'Count unavailable':n+' pending');
  return review?.until??Infinity;
}
const levels={down:'Critical',warning:'Warning',unknown:'Monitoring gap',review:'Needs review',maintenance:'Maintenance'};
function origin(name){
  if(name==='Internet probes'||name==='WAN telemetry')return ['wan','Probe host'];
  if(name==='UniFi gateway')return ['wan','UniFi'];
  if(healthMonitors.some(([,label])=>label===name))return ['health','Uptime Kuma'];
  if(name.endsWith(' DNS'))return ['network',name.startsWith('Pi-hole')?'Pi-hole':'AdGuard Home'];
  if(name==='demo-backup capacity')return ['storage','Proxmox Backup Server'];
  if(['NAS alerts','ExamplePool capacity','ZFS'].includes(name))return ['nas','TrueNAS Scale'];
  return ['compute','Proxmox'];
}
function destination(label){
  const matches=Array.from(document.querySelectorAll('.service[data-name] a.service-title-text[href]'))
    .filter(a=>a.closest('[data-name]').dataset.name===label && /^https?:$/.test(a.protocol));
  return matches.length===1?matches[0].href:null;
}
function append(parent,tag,cls,value){
  const n=document.createElement(tag);
  n.className=cls;
  n.textContent=value;
  parent.append(n);
  return n;
}
function renderCenter(){
  if(view!=='incidents'||!dialog.open)return;
  const order=Object.keys(levels);
  const rows=[...checks].filter(([,v])=>v.kind!=='ok').sort((a,b)=>order.indexOf(a[1].kind)-order.indexOf(b[1].kind));
  const links=new Map(rows.map(([name])=>{const [,label]=origin(name);return [label,destination(label)];}));
  const key=JSON.stringify([rows,[...links],review?.until]);
  if(detail.dataset.center===key && detail.firstChild){
    for(const stamp of all('[data-polled]',detail)) stampTime(stamp);
    return;
  }
  detail.dataset.center=key;
  const active=detail.contains(root.activeElement)?root.activeElement.dataset.focus:null;
  const body=document.createDocumentFragment();
  const head=append(body,'div','incident-head','');
  append(head,'span','', (checks.size-rows.length)+' of '+checks.size+' checks passing');
  append(head,'span','live-label','Auto-refresh');
  if(!rows.length)append(body,'p','clear-message','All monitored checks are passing. No open incidents.');
  for(const [name,{kind,detail:reason}] of rows){
    const [stream,label]=origin(name);
    const row=append(body,'section','incident','');
    row.dataset.health=kind;
    const meta=append(row,'div','incident-meta','');
    append(meta,'strong','',levels[kind]);
    const stamp=append(meta,'span','','');
    stamp.dataset.polled=stream;
    stampTime(stamp);
    const line=append(row,'div','incident-line','');
    append(line,'strong','',name+' \u00b7 '+reason);
    const url=links.get(label);
    const link=append(line,url?'a':'span','incident-dest',label);
    if(url){
      link.href=url; link.target='_blank'; link.rel='noopener noreferrer'; link.dataset.focus=name;
      link.insertAdjacentHTML('beforeend',icon('open'));
    }
    if(name==='NAS alerts' && kind!=='unknown'){
      append(row,'p','',review?
        'Marked here as '+(kind==='maintenance'?'routine updates':'an infrastructure warning')+' until '+clockAt(review.until)+'. TrueNAS only shares a count. A new alert could replace another.':
        'TrueNAS shares only the count. Check every alert in TrueNAS before labeling this batch for 15 minutes in this tab.');
      const actions=append(row,'div','triage','');
      const n=readings.nas.pending;
      for(const [choice,label] of review?[[null,'Clear label']]:[['maintenance','All routine updates'],['warning','Infrastructure warning']]){
        const button=append(actions,'button','',label);
        button.type='button';
        button.dataset.focus='triage-'+choice;
        button.onclick=()=>{
          const now=Date.now()/1000;
          if(readings.nas?.pending!==n||now>=readings.nas.at+60)return paints.storage();
          review=choice?{count:n,kind:choice,until:now+900,last:readings.nas.at}:null;
          paints.storage();
        };
      }
    }
  }
  detail.replaceChildren(body);
  if(active)(all('[data-focus]',detail).find(n=>n.dataset.focus===active)||$('.triage button',detail)||$('#close')).focus({preventScroll:true});
}
function stampTime(stamp){
  const t=lastPoll[stamp.dataset.polled];
  text(stamp,t?'Last poll '+clockAt(t):'Awaiting data');
}
badge.setAttribute('aria-label','Open Incident Center');
badge.setAttribute('aria-describedby','summary');
badge.onclick=()=>{
  if(dialog.open)return;
  view='incidents';
  menuIndex=-1;
  show('Incident Center','');
  opener=badge;
  renderCenter();
};

const nodes = [{name:'NODEA'},{name:'NODEB'}];
const channel = {compute:['Compute','\u2014'],storage:['Storage','\u2014'],network:['Network','\u2014'],ai:['AI Core','Unconnected']};
const groups = [
  ['Infra','Core Infrastructure','storage'], ['Personal','Personal Services','personal'],
  ['Media','Media','media'], ['Downloads','Downloads','downloads'],
  ['Admin','Administration','admin'], ['Links','Quick Links','links']
];
const dash = '\u2014';
const validTime = (t,now) => Number.isFinite(t) && t>0 && t<=now+5;
const count = n => Number.isSafeInteger(n) && n>=0;
const timeFormat = new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
const clockAt = at => timeFormat.format(at*1000);
const dialog = $('dialog'), detail = $('#detail');
let view = '';
const readings = {};
function text(el,v) {
  const value = String(v);
  if (el.textContent !== value) el.textContent = value;
}
function mark(el,label,ok) {
  text(el,label);
  el.classList.toggle('status-ok',!!ok);
}
function annotation(key,label) {
  text($('.anchor[data-inspect="'+key+'"] b'),label);
}
function gaugeBar(parent,value) {
  $('.meter div',parent).style.width = (value ?? 0)+'%';
}
function fillDetails(key,entries) {
  if (view !== key || !dialog.open) return;
  const target = $('#'+key+'-metrics',detail);
  if (!target) return;
  const values = all('dd',target);
  if (!values.length) target.innerHTML = metrics(entries);
  else entries.forEach(([,v],i)=>text(values[i],v));
}

$('#nodes').innerHTML = nodes.map(({name},i)=>`
  <article>${gauge()}<div>
    <div class="row"><h3>${name}</h3><span class="online">\u2014</span></div>
    ${trace(i)}
    <div class="memory">RAM ${meter(0)} <b>\u2014</b></div>
  </div></article>`).join('');
$('#cluster').innerHTML = '<span>Quorum <b></b></span><span>VMs <b></b></span><span>LXCs <b></b></span>';
$('#stores').innerHTML = ['TrueNAS','PBS'].map((name,i)=>`
  <article>${drive(i)}<div class="capacity">
    <div class="row"><h3>${name}</h3><span class="usage"></span></div>
    ${meter(0)}
    <div class="row"><b></b><span></span></div>
  </div></article>`).join('');
$('#pool').innerHTML = '<span>ZFS <b></b></span><span>NAS alerts <b></b></span>';
$('.resolvers').innerHTML = '<span>AdGuard <b></b></span><span>Pi-hole <b></b></span>';
$('#providers').innerHTML = providers.map(([name,fields],i) => `
  <article>${lattice(i)}<div>
    <div class="row"><h3>${name}</h3><span class="state">Unconnected</span></div>
    ${metrics(fields.slice(0,4).map(field => [field, dash]))}
  </div></article>`).join('');
$('nav').innerHTML = groups.map(([short,,glyph],i) => `
  <button data-group="${i}" aria-haspopup="dialog" aria-keyshortcuts="${i+1}">
    <small>0${i+1}</small>${icon(glyph)}${short}
  </button>`).join('');
$('aside ul').innerHTML = healthMonitors.map(([,name],i) =>
  `<li tabindex="0" aria-describedby="state-${i}"><i class="lamp" aria-hidden="true"></i>${name}<span class="tooltip" role="tooltip" id="state-${i}"></span></li>`).join('');
paintDust();
drawPaths();

// Keyboard and pointer inspection always use the exact samples drawn.
function slider(el,labels,bars=false) {
  const max = labels.length-1;
  const marker = $('.marker',el);
  const previous = marker.hidden ? max : +el.getAttribute('aria-valuenow');
  const select = (index,visible) => {
    const pos = Math.max(0,Math.min(max,index));
    const offset = bars ? (pos+.5)/(max+1) : pos/max;
    el.setAttribute('aria-valuenow',pos);
    el.setAttribute('aria-valuetext',labels[pos]);
    marker.hidden = !visible;
    marker.style.setProperty('--position',offset*100+'%');
    marker.classList.toggle('left',offset<.35);
    marker.classList.toggle('right',offset>.65);
    text($('span',marker),labels[pos]);
  };
  el.setAttribute('aria-valuemax',max);
  el.onpointermove = el.onpointerdown = e => {
    const rect = el.getBoundingClientRect();
    const x = (e.clientX-rect.left)/rect.width;
    select(bars?Math.floor(x*(max+1)):Math.round(x*max),true);
  };
  el.onpointerleave = el.onblur = () => select(max,false);
  el.onfocus = () => select(+el.getAttribute('aria-valuenow'),true);
  el.onkeydown = e => {
    const pos = +el.getAttribute('aria-valuenow');
    const keys = {ArrowLeft:pos-1,ArrowDown:pos-1,ArrowRight:pos+1,ArrowUp:pos+1,Home:0,End:max};
    if (!Object.hasOwn(keys,e.key)) return;
    e.preventDefault();
    select(keys[e.key],true);
  };
  select(previous,!marker.hidden);
}
function renderTrace(i,h) {
  const series = h.value?.[i?'nodeb':'nodea'];
  const step = series?.length===61 ? 15 : 5;
  let area='',line='',previous,first,last,peak=null;
  const labels = [];
  const close = () => {
    if (previous) area += 'L'+last+' 100L'+first+' 100Z';
    previous = null;
  };
  for (let j=0; j<=900/step; j++) {
    const p = series?.[j];
    const t = readings.compute?.history?.at-900+j*step;
    if (!Number.isFinite(p?.value) || p.value<0 || p.value>100 || ![0,1].includes(p.source) ||
        p.t!==t || !Number.isFinite(p.at) || p.at>t || t-p.at>=step) {
      close();
      labels.push(series ? clockAt(t)+' \u00b7 Gap' : h.state);
      continue;
    }
    labels.push(clockAt(p.at)+' \u00b7 '+p.value.toFixed(2)+'%');
    if (previous && (previous.source!==p.source || previous.at>=p.at)) close();
    const x = j*step*.6;
    if (!previous) first=x;
    const command = (previous?'L':'M')+x+' '+(100-p.value).toFixed(3);
    area += command;
    line += command;
    last=x;
    previous=p;
    peak=Math.max(peak??0,p.value);
  }
  close();
  for (const el of all('.trace[data-node="'+i+'"]')) {
    const paths = all('path',el);
    paths[0].setAttribute('d',area);
    paths[1].setAttribute('d',line);
    if (line) delete el.dataset.empty;
    else el.dataset.empty = h.state==='stale'?'Stale':'Unavailable';
    slider(el,labels);
  }
  return peak===null ? dash : peak.toFixed(2)+'%';
}
function compute(now) {
  const snapshot=readings.compute;
  let expiry=Infinity;
      function inspect(item, validate, partial = false) {
      let state = item?.state ?? "unavailable";
      if (state === "fresh" || (partial && state === "partial")) {
        const at = item.at;
        const until = item.until ?? at + 60;
        if (!Number.isFinite(at) || at <= 0 || at > now + 5 || !Number.isFinite(until) ||
            !validate(item.value)) state = "unknown";
        else if (now >= Math.min(at + 60, until)) state = "stale";
        else {
          expiry = Math.min(expiry, at + 60, until);
          
          return { state, value:item.value };
        }
      }
      if (!["stale", "unavailable"].includes(state)) state = "unknown";
      
      return { state, value:null };
    }
    const percent = n => Number.isFinite(n) && n >= 0 && n <= 100;

  const missing = x => x.state==='stale'?'stale':dash;
  const h=inspect(snapshot?.history, data=>['nodea','nodeb'].every(name=>
    Array.isArray(data?.[name]) && [61,181].includes(data[name].length) && data[name].length===data.nodea.length),true);
  const step=h.value?.nodea.length===61?15:5;
  text($('#compute small'),'15 min  /  '+step+' s');
  if (view==='compute') text($('#history-note'),'15 minutes \u00b7 '+(900/step+1)+' positions per node \u00b7 '+step+' s spacing. Hover or use arrow keys for local scrape times.');
  const summary=[], metrics=[];
  all('#nodes article').forEach((row,i)=>{
    const name=nodes[i].name;
    const node=snapshot?.nodes?.[name.toLowerCase()];
    const status=inspect(node?.online,s=>['online','offline'].includes(s));
    const cpu=inspect(node?.cpu,percent);
    const ram=inspect(node?.ram,r=>percent(r?.percent) && Number.isFinite(r.usedGiB) &&
      Number.isFinite(r.totalGiB) && r.totalGiB>0 && r.usedGiB>=0 && r.usedGiB<=r.totalGiB);
    const off=status.value==='offline';
    const r=off?null:ram.value;
    const has=!off && cpu.value!==null;
    const state=off?'Offline':status.value==='online'?'Online':missing(status);
    check(nodes[i].name,off?'down':status.value==='online'?'ok':'unknown',state===dash?'Unavailable':state);
    mark($('.online',row),state,state==='Online');
    const arc=$('.arc',row);
    arc.setAttribute('stroke-dasharray',(has?cpu.value*2.94:0)+' 360');
    arc.setAttribute('opacity',has?'1':'0');
    $('.dial strong',row).classList.toggle('unavailable',!has);
    text($('.dial strong span',row),has?Math.round(cpu.value):off?'off':missing(cpu));
    const cpuLabel=has?cpu.value.toFixed(2)+'%':off?'off':missing(cpu);
    const ramLabel=r?r.usedGiB.toFixed(2)+' / '+r.totalGiB.toFixed(2)+' GiB':off?dash:missing(ram);
    const ramPct=r?r.percent.toFixed(2)+'%':dash;
    text($('.memory b',row),ramLabel);
    gaugeBar(row,r?.percent);
    $('.memory',row).title='RAM '+ramPct;
    $('.dial',row).title=name+' \u00b7 '+state+' \u00b7 CPU '+cpuLabel+' \u00b7 RAM '+ramPct;
    summary.push(has?Math.round(cpu.value)+'%':off?'off':dash);
    const peak=renderTrace(i,h);
    if (view==='compute') text($('#stats'+i),'Now '+cpuLabel+' / Peak '+peak);
    metrics.push([name,state],[name+' RAM',ramLabel+' \u00b7 '+ramPct]);
  });
  annotation('compute','CPU '+summary.join(' / '));
  const q=inspect(snapshot?.quorum,x=>['quorate','not-quorate'].includes(x));
  const label=q.value==='quorate'?'OK':q.value==='not-quorate'?'No':missing(q);
  const slots=all('#cluster b');
  check('Quorum',q.value==='quorate'?'ok':q.value==='not-quorate'?'warning':'unknown',q.value==='not-quorate'?'Lost':'Unavailable');
  mark(slots[0],label,q.value==='quorate');
  metrics.push(['Quorum',label]);
  ['vms','lxcs'].forEach((key,i)=>{
    const item=inspect(snapshot?.[key],count,true);
    const val=item.value===null?missing(item):(item.state==='partial'?'\u2265':'')+item.value;
    text(slots[i+1],val);
    slots[i+1].title=item.state;
    metrics.push([i?'LXCs':'VMs',val]);
  });
  fillDetails('compute',metrics);
  return expiry;
}

function storage(now) {
  const recent=t=>validTime(t,now) && now<t+60;
  const nas=recent(readings.nas?.at)?readings.nas:null;
  const snapshot=readings.storage;
  const item=snapshot?.pbs;
  const pbs=snapshot?.version===1 && snapshot.datastore==='demo-backup' &&
    recent(snapshot.generatedAt) && item?.state==='fresh' && recent(item.at) &&
    item.at<=snapshot.generatedAt && Number.isFinite(item.until) && item.until>now &&
    item.until<=item.at+60 ? item.value : null;
  const fields=[];
  all('.capacity').forEach((row,i)=>{
    const value=i?pbs:nas?.value;
    const used=value?.usedBytes,total=value?.totalBytes;
    const percent=count(used) && count(total) && total>0 ? 100*used/total : NaN;
    // Allow for rounding to two decimals. A larger difference means the reading is inconsistent.
    const ok=count(used) && Number.isSafeInteger(total) && total>0 && used<=total &&
      (!i || (Number.isFinite(value.percent) && Math.abs(value.percent-percent)<=.01));
    const unit=ok && total>=2**40?'TiB':'GiB';
    const fmt=n=>(n/(unit==='TiB'?2**40:2**30)).toFixed(2);
    const capacity=ok?fmt(used)+' / '+fmt(total)+' '+unit:dash;
    const free=ok?fmt(total-used)+' '+unit+' free':dash;
    const label=i?'demo-backup':'ExamplePool';
    check(label+' capacity',ok?'ok':'unknown','Unavailable');
    text($('.usage',row),ok?Math.round(percent)+'%':dash);
    text($('b',row),capacity);
    text($('.row:last-child span',row),free);
    gaugeBar(row,ok?percent:0);
    row.title=label+' \u00b7 '+capacity+' \u00b7 '+free;
    if (!i) annotation('storage',free);
    fields.push([label,ok?percent.toFixed(2)+'%':dash],['Available',free],['Used / total',capacity],['Type',i?'PBS datastore':'Root dataset']);
  });
  const healthy=nas?.healthy===true?'Online':nas?.healthy===false?'Unhealthy':dash;
  const slots=all('#pool b');
  check('ZFS',nas?.healthy===true?'ok':nas?.healthy===false?'warning':'unknown',healthy===dash?'Unavailable':healthy);
  const reviewDeadline=checkNAS(nas,now);
  mark(slots[0],healthy,nas?.healthy===true);
  text(slots[1],nas?.pending??dash);
  fillDetails('storage',[...fields,['ZFS',healthy],['NAS alerts',nas?.pending??dash],['Disk errors',dash]]);
  return Math.min(reviewDeadline,nas?nas.at+60:Infinity,pbs?item.until:Infinity);
}

// AdGuard /control/stats returns bins in chronological order. Daily bins
// can omit the first partial day, so they need not sum to the period total.
function bins(data,total) {
  const counts=data?.dns_queries, unit=data?.time_units;
  if (!['hours','days'].includes(unit) || !count(total) || !Array.isArray(counts) ||
      !counts.length || counts.length>366 || !counts.every(count)) return null;
  const sum=counts.reduce((a,b)=>a+b,0);
  if (!count(sum) || sum>total || (unit==='hours' && sum!==total)) return null;
  return {counts,unit:unit==='hours'?'hour':'day'};
}
const chartKeys=new WeakMap();
function histogram(box,series) {
  const key=series?series.unit+':'+series.counts.join(','):'empty';
  if(chartKeys.get(box)===key)return;
  chartKeys.set(box,key);
  if (!series) {
    if (!$('.empty',box)) box.innerHTML='<div class="histogram empty">History unavailable</div>';
    return;
  }
  const {counts,unit}=series;
  const peak=Math.max(1,...counts);
  let chart=$('[role="slider"]',box);
  if (!chart || all('i',chart).length!==counts.length) {
    box.innerHTML='<div class="histogram" tabindex="0" role="slider" aria-valuemin="0">'+
      repeat(counts.length,()=>'<i></i>')+'<div class="marker" hidden><span></span></div></div>';
    chart=$('.histogram',box);
    chart.style.setProperty('--bars',counts.length);
  }
  chart.setAttribute('aria-label','DNS queries per '+unit+', oldest to newest');
  all('i',chart).forEach((bar,i)=>bar.style.height=(counts[i]/peak*100)+'%');
  slider(chart,counts.map((n,i)=>unit+' '+(i+1)+'/'+counts.length+' \u00b7 '+number(n)),true);
}
function network(now) {
  const {stats,network:snapshot}=readings;
  let expiry=Infinity;
  const data=stats?.data;
  const total=data?.num_dns_queries;
  const ok=validTime(stats?.at,now) && now<stats.at+60 && count(total);
  if (ok) expiry=stats.at+60;
  const series=ok?bins(data,total):null;
  const n=data?.num_blocked_filtering;
  const blocked=ok && total>0 && count(n) && n<=total;
  const pct=blocked?(100*n/total).toFixed(2)+'%':dash;
  const seconds=data?.avg_processing_time;
  const mean=ok && Number.isFinite(seconds) && seconds>=0 && Number.isFinite(seconds*1000)
    ? (seconds*1000).toFixed(2)+' ms':dash;
  const queries=ok?number(total):dash;
  const period=series?series.counts.length+' \u00d7 1 '+series.unit:'Reporting period';
  text($('#network small'),series?'AdGuard / '+series.counts.length+' \u00d7 1 '+series.unit[0]:'AdGuard');
  text($('#dns-count'),queries);
  text($('#blocked'),pct);
  text($('#mean'),mean);
  annotation('network',blocked?number(n)+' blocked':dash);
  histogram($('#dns-chart'),series);
  if (view==='network') {
    histogram($('#network-history'),series);
    text($('#dns-period'),'AdGuard \u00b7 '+period);
    text($('#dns-note'),series?'Oldest to newest. The last bin may be partial. Totals cover AdGuard\u2019s reporting period.':'Totals cover AdGuard\u2019s reporting period.');
  }
  const fields=[['Queries',queries],['Blocked',blocked?number(n)+' \u00b7 '+pct:dash],['Mean processing',mean]];
  all('.resolvers b').forEach((el,i)=>{
    const item=snapshot?.dns?.[i?'pihole':'adguard'];
    let state='unavailable';
    if (snapshot?.version===1 && snapshot.domain==='example.com' &&
      validTime(snapshot.generatedAt,now) && validTime(item?.at,now) && item.at<=snapshot.generatedAt &&
      ['resolved','failed'].includes(item.state)) {
      state=now>=item.at+60?'expired':item.state;
      if (state!=='expired') expiry=Math.min(expiry,item.at+60);
    }
    const value={resolved:'Resolved',failed:'Failed',expired:'Stale',unavailable:dash}[state];
    check((i?'Pi-hole':'AdGuard')+' DNS',state==='resolved'?'ok':state==='failed'?'warning':'unknown',value===dash?'Unavailable':value);
    mark(el,value,state==='resolved');
    el.title='example.com A lookup \u00b7 '+state;
    fields.push([i?'Pi-hole':'AdGuard',value]);
  });
  expiry=Math.min(expiry,drawWan(now));
  fillDetails('network',fields);
  return expiry;
}
function health(now) {
  const {monitors,histories}=readings.health||{};
  let expiry=Infinity;
  all('aside li').forEach((item,i)=>{
    const [id,name]=healthMonitors[i];
    const result=healthReading(monitors,histories,id,name,now*1000);
    const kind = {Operational:'ok',Down:'down',Maintenance:'maintenance',Pending:'warning'}[result.status] || 'unknown';
    check(name,kind,result.status);
    if(item.dataset.health!==kind) item.dataset.health=kind;
    $('.lamp',item).classList.toggle('on',kind==='ok');
    item.setAttribute('aria-label',name);
    text($('.tooltip',item),result.status);
    expiry=Math.min(expiry,(result.expires??Infinity)/1000);
  });
  return expiry;
}

// Only explicit, fresh connectivity observations participate in incident health.
const wanFields=['Reachability','Uplink RX','Uplink TX','Median RTT','Probe loss','Gateway uptime','Connected clients','Last observation'];
const wanDetail='<h3>WAN</h3><div id="wan-readings">'+metrics(wanFields.map(k=>[k,dash]))+'</div><p id="wan-note"></p>';
function wanRate(n,compact=false){
  if(!Number.isFinite(n)||n<0||n>1e12)return dash;
  if(!n)return compact?'0':'0 Mbps';
  const [scale,unit]=n>=1e9?[1e9,'G']:n>=1e6?[1e6,'M']:[1e3,'k'];
  const val=n/scale;
  return (val<.1?'<0.1':String(+val.toFixed(val>=100?0:1)))+(compact?unit:' '+unit+'bps');
}
function drawWan(now){
  const feed=readings.wan;
  const stamp=feed?.at;
  const valid=feed?.version===1&&validTime(stamp,now);
  const stale=valid&&now>=stamp+60;
  const data=valid&&!stale?feed:null;
  const gateway=data?.gateway===true && validTime(data.gatewayAt,now) && now<data.gatewayAt+60 ? data : null;
  const labels={online:'Online',offline:'No reply',degraded:'Partial'};
  const state=data?.probes===true && typeof data.state==='string' && Object.hasOwn(labels,data.state)?data.state:'unknown';
  const status=labels[state]||(stale?'Stale':data?.probes===false?'Unprobed':'Unknown');
  const kind={online:'ok',offline:'down',degraded:'warning',unknown:'unknown'}[state];
  for(const key of ['Internet probes','UniFi gateway','WAN telemetry'])checks.delete(key);
  if(!data||(!data.probes&&!data.gateway))check('WAN telemetry','unknown',status);
  if(data?.gateway)check('UniFi gateway',gateway?'ok':'unknown',gateway?'Reporting':'Gateway data unavailable');
  if(data?.probes)check('Internet probes',kind,state==='offline'?'Both targets missed three rounds':status);
  const ms=data?.probes?data.latencyMs:null,loss=data?.probes?data.lossPct:null,up=gateway?.uptimeSec;
  const latency=Number.isFinite(ms)&&ms>=0&&ms<=60000?Math.round(ms)+' ms':dash;
  const packet=Number.isFinite(loss)&&loss>=0&&loss<=100?(loss>0&&loss<.1?'<0.1':+loss.toFixed(1))+'%':dash;
  const uptime=count(up)?Math.floor(up/86400)+'d '+Math.floor(up%86400/3600)+'h '+Math.floor(up%3600/60)+'m':dash;
  const fields=[status,wanRate(gateway?.rxBps),wanRate(gateway?.txBps),latency,packet,uptime,count(gateway?.clients)?String(gateway.clients):dash,valid?clockAt(stamp):dash];
  const compact=[status,wanRate(gateway?.rxBps,true),wanRate(gateway?.txBps,true),latency,packet];
  const line=$('.wan');
  line.dataset.health=kind;
  line.dataset.feed=data?'fresh':'unavailable';
  all('b',line).forEach((b,i)=>{text(b,compact[i]);b.parentElement.title=wanFields[i]+' \u00b7 '+fields[i];});
  if(view==='network'){
    all('#wan-readings dd').forEach((el,i)=>text(el,fields[i]));
    const notes=[];
    if(!data)notes.push(stale?'WAN readings expired.':'Waiting for WAN telemetry.');
    else {
      if(data.gateway)notes.push(gateway?'UniFi gateway uplink rates.':'Gateway readings unavailable.');
      else notes.push('UniFi gateway metrics disabled.');
      if(data.probes)notes.push('Example probe targets \u00b7 '+(count(data.probeCount)?data.probeCount+' recent pings':'probe readings unavailable')+'. No reply can also mean ICMP filtering.');
      else notes.push('External probes disabled. Gateway telemetry does not verify internet reachability.');
    }
    text($('#wan-note'),notes.join(' '));
  }
  return Math.min(data?stamp+60:Infinity,gateway?gateway.gatewayAt+60:Infinity);
}

const cloud=$('#providers article:last-child');
text($('h3',cloud),'Codex');
const resetDate=new Intl.DateTimeFormat(undefined,{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'});
function ai(now) {
  const data=readings.ai;
  const valid=data?.version===1 && validTime(data.at,now);
  const fresh=valid && now<data.at+180;
  let next=fresh?data.at+180:Infinity;
  const rows=[], details=[], labels=[];
  for (const key of ['primary','secondary']) {
    const w=fresh && data[key];
    const ok=Number.isFinite(w?.left) && w.left>=0 && w.left<=100 &&
      count(w.minutes) && w.minutes>0 && w.minutes<=525600 && count(w.reset) &&
      w.reset>now && w.reset<=data.at+w.minutes*60+300;
    let title=key==='primary'?'Session':'Weekly', left=dash, until=dash;
    if (ok) {
      title=w.minutes===10080?'Weekly':w.minutes%1440===0?w.minutes/1440+'d':w.minutes%60===0?w.minutes/60+'h':w.minutes+'m';
      const m=Math.ceil((w.reset-now)/60);
      until=m>=1440?Math.floor(m/1440)+'d '+Math.floor(m%1440/60)+'h':
        m>=60?Math.floor(m/60)+'h '+m%60+'m':m+'m';
      next=Math.min(next,w.reset-(m-1)*60);
      left=w.left+'%';
      labels.push(left);
      details.push('<h3 class="row">'+title+' remaining <b>'+left+'</b></h3>'+
        '<div class="meter"><div style="width:'+left+'"></div></div><p>Resets '+resetDate.format(w.reset*1000)+' \u00b7 in '+until+'</p>');
    }
    rows.push([title+' left',left],['Reset',until]);
  }
  const status=labels.length?'Connected':valid&&!fresh?'Stale':'Unavailable';
  mark($('.state',cloud),status,!!labels.length);
  annotation('ai',labels.length?labels.join(' / '):status);
  const list=$('dl',cloud);
  all('dt',list).forEach((el,i)=>text(el,rows[i][0]));
  all('dd',list).forEach((el,i)=>text(el,rows[i][1]));
  const panel=$('#quota',detail);
  if (view==='ai' && dialog.open && panel) panel.innerHTML=details.length?
    details.join('')+'<p>Updated '+clockAt(data.at)+'</p>':
    '<p>'+status+' \u00b7 Waiting for a current reading from the workstation.</p>';
  return next;
}

let opener, menuIndex=-1, lastLinks;
function show(title,body) {
  opener=root.activeElement;
  text($('#dialog-title'),title);
  detail.innerHTML=body;
  dialog.showModal();
  dialog.scrollTop=0;
}
function inspect(key) {
  view=key;
  menuIndex=-1;
  const title=channel[key][0];
  const fields='<div id="'+key+'-metrics"></div>';
  if (key==='compute') {
    show(title,'<p id="history-note"></p>'+nodes.map(({name},i)=>
      '<h3 class="row">'+name+' <span id="stats'+i+'"></span></h3>'+trace(i,true)+
      '<div class="axis"><span>\u221215 min</span><span>\u221210 min</span><span>\u22125 min</span><span>Latest</span></div>').join('')+fields);
  } else if (key==='storage') {
    show(title,'<p>Capacity and pool health \u00b7 Illustrations do not indicate disk count.</p>'+fields);
  } else if (key==='network') {
    show(title,'<h3 id="dns-period"></h3><div id="network-history"></div><p id="dns-note"></p>'+fields+
      wanDetail);
  } else {
    show(title,'<h3>Codex \u00b7 ChatGPT subscription</h3><div id="quota"></div>'+
      '<p>Reset times are local. These limits apply to Codex. Regular ChatGPT messages may have separate limits.</p>'+
      '<h3>Local GPU</h3>'+metrics(providers[0][1].map(f=>[f,dash])));
  }
  paints[key]();
}

// Query the original Homepage nodes on demand, including late React commits.
// Copy only actual destination attributes and plain-text names from V5.6.
function refreshMenu() {
  if(view==="incidents") return renderCenter();
  if (!dialog.open || menuIndex<0) return;
  const group=findGroup(groups[menuIndex][1]);
  const sources=group?.querySelectorAll('.service a.service-title-text[href], .bookmark > a[href]')??[];
  const attrs=['href','target','rel','download','referrerpolicy'];
  const links=Array.from(sources,source=>({
    label:source.closest('[data-name]')?.dataset.name || source.getAttribute('title') || source.textContent.trim(),
    attrs:attrs.map(attr=>source.getAttribute(attr))
  }));
  const fingerprint=JSON.stringify(links);
  if (lastLinks===fingerprint) return;
  lastLinks=fingerprint;
  const active=all('.launch',detail).indexOf(root.activeElement);
  const list=document.createDocumentFragment();
  for (const entry of links) {
    const link=document.createElement('a');
    link.className='launch';
    entry.attrs.forEach((value,i)=>{if(value!==null)link.setAttribute(attrs[i],value);});
    link.textContent=entry.label;
    link.insertAdjacentHTML('beforeend',icon('open'));
    list.append(link);
  }
  detail.replaceChildren(list);
  if (!links.length) detail.textContent='No links available from Homepage yet.';
  if (active>=0) (all('.launch',detail)[active]||$('#close')).focus();
}
const buttons=all('nav button');
buttons.forEach((button,i)=>{
  button.onclick=()=>{
    view='menu';
    menuIndex=i;
    lastLinks=null;
    show(groups[i][1],'');
    refreshMenu();
  };
});
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
dialog.onclose=()=>{
  if (dialog.open) return;
  menuIndex=-1;
  lastLinks=null;
  view='';
  detail.replaceChildren();
  opener?.focus({preventScroll:true});
};
document.addEventListener('keydown',e=>{
  if (e.altKey || e.metaKey || e.ctrlKey || e.defaultPrevented || e.isComposing) return;
  if (!dialog.open && /^[1-6]$/.test(e.key) && !e.target.closest?.('input,textarea,select,[contenteditable]')) {
    e.preventDefault();
    e.stopPropagation();
    const button=buttons[+e.key-1];
    button.focus({preventScroll:true});
    button.click();
  } else if (dialog.open && e.key==='Escape') {
    e.preventDefault();
    e.stopPropagation();
    dialog.close();
  } else if (dialog.open && menuIndex>=0 && ['ArrowUp','ArrowDown'].includes(e.key)) {
    const items=all('.launch',detail);
    if (!items.length) return;
    e.preventDefault();
    const pos=items.indexOf(root.activeElement);
    const next=e.key==='ArrowDown'?pos+1:(pos<0?items.length-1:pos-1);
    items[(next+items.length)%items.length].focus();
  }
},{signal,capture:true});
cleanup(()=>{if(dialog.open)dialog.close();});

for (const key of Object.keys(channel)) {
  const panel = $('#'+key);
  const anchor = $(`.anchor[data-inspect="${key}"]`);
  for (const element of [panel,anchor]) {
    const link = active => [panel,anchor].forEach(el => el.classList.toggle('linked',active));
    for (const event of ['pointerenter','focusin']) element.addEventListener(event, () => link(true));
    for (const event of ['pointerleave','focusout']) element.addEventListener(event, () => link(false));
  }
}
all('[data-inspect]').forEach(button => {
  button.setAttribute('aria-haspopup','dialog');
  button.onclick = () => inspect(button.dataset.inspect);
});


const screenButton=$('#screen');
screenButton.hidden=!document.fullscreenEnabled;
screenButton.onclick=async()=>{
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { screenButton.hidden=true; }
};
function fullscreen() {
  if (document.fullscreenElement) setTool(screenButton,'shrink','Exit fullscreen');
  else setTool(screenButton,'expand','Enter fullscreen');
}
document.addEventListener('fullscreenchange',fullscreen,{signal});
fullscreen();
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const video=$('video'), motion=$('#motion');
const preferences=$('#preferences');
const storageKey='aurum.meridian.motion.v1';
const modes=[
  ['cinematic','Cinematic','Animate the core, orbit paths and instrument details.'],
  ['balanced','Balanced','Keep the core moving and hold the surrounding details still.'],
  ['static','Static','Pause decorative motion while live readings continue.']
];
let mode='cinematic',resumeMode='cinematic',clockTimer,canSave=true;
function restoreMode(){
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey));
    if(modes.some(([id])=>id===saved?.mode)) mode=saved.mode;
    resumeMode=(mode==='balanced'||(mode==='static'&&saved?.resume==='balanced'))?'balanced':'cinematic';
  }catch{canSave=false;}
}
restoreMode();
video.muted=true;
function runMotion() {
    const svgElement = (tag, attributes = {}) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  };

  // The lid etching is originally a sibling of the stacked drive groups.
  // Reparent the actual paths so the engraving travels with the top plate.
  const [nas, pbs] = root.querySelectorAll('.drive');
  for (const drive of [nas, pbs]) {
    const trays = drive.querySelectorAll(':scope > g > g');
    const top = trays[trays.length - 1];
    top.append(...drive.querySelectorAll(':scope > g > path'));
    top.classList.add('tray', drive === nas ? 'lid' : 'backup');
    if (drive === nas) trays[1].classList.add('tray','middle');
  }

  // The local model is two staggered triangles with a central truss.
  // Give the original vertices depth, then orthographically project a rigid
  // turn about an axis tilted 14 degrees from the viewing direction.
  const [local, cloud] = root.querySelectorAll('.lattice');
  const dots = [...local.querySelectorAll('circle')];
  const depth = [24,-24,24,-24,24,-24,0,0,0,-24];
  const vertices = dots.map((dot,i) => [
    dot.cx.baseVal.value-56, dot.cy.baseVal.value-54, depth[i]
  ]);
  const tilt = 14 * Math.PI / 180;
  const sy = Math.sin(tilt), cz = Math.cos(tilt);
  function project([x,y,z], angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const axial = y*sy + z*cz;
    return [
      56 + c*x + s*(sy*z-cz*y),
      54 + c*y + s*cz*x + (1-c)*axial*sy
    ].map(n => n.toFixed(3)).join(' ');
  }
  // Match the existing path order exactly, including shared corners.
  const frames = Array.from({length: 97}, (_,i) =>
    vertices.map(v => project(v, i*Math.PI/48)));
  function wire(v) {
    return 'M'+[0,1,2,3,4,5].map(i => v[i]).join('L')+'Z'+
      'M'+v[0]+'L'+v[9]+'L'+v[2]+'M'+v[4]+'L'+v[9]+
      'M'+v[5]+'L'+v[3]+'L'+v[1]+'ZM'+v[0]+'L'+v[4]+'L'+v[2]+
      'ZM'+v[6]+'L'+v[7]+'L'+v[8]+'Z';
  }
  // SMIL interpolates the 96 short segments in lockstep, without reading
  // layout or rewriting the mesh from JavaScript on every animation frame.
  const turn = { dur:'24s', repeatCount:'indefinite', calcMode:'linear' };
  local.querySelector('path').append(svgElement('animate', {
    ...turn, attributeName:'d', values:frames.map(wire).join(';')
  }));
  dots.forEach((dot,i) => {
    dot.setAttribute('cx',0);
    dot.setAttribute('cy',0);
    dot.setAttribute('transform','translate('+frames[0][i]+')');
    dot.append(svgElement('animateTransform', {
      ...turn, attributeName:'transform', type:'translate',
      values:frames.map(v => v[i]).join(';')
    }));
  });

  // Keep the original circular silhouette and five separate meridians.
  // Each ellipse pitches in its own local plane, inside the slow shared turn.
  const bank = svgElement('g',{class:'orbits'});
  const hub = cloud.querySelector('circle:last-child');
  hub.classList.add('hub');
  hub.before(bank);
  cloud.querySelectorAll('ellipse').forEach((ellipse,i) => {
    const plane = svgElement('g',{transform:ellipse.getAttribute('transform')});
    ellipse.removeAttribute('transform');
    ellipse.classList.add('meridian');
    ellipse.style.animationDelay = (-7.6*i)+'s';
    plane.append(ellipse);
    bank.append(plane);
  });

  // Only the last segment of each line articulates. Project a small arc of
  // Meridian's actual ellipse instead of moving the anchor along a tangent.
  const system = root.querySelector('.system');
  const timings = { compute:[18,0], storage:[23,5], network:[21,13], ai:[26,9] };
  const joints = [];
  for (const {rx,ry,angle,ends} of orbits) {
    if (!ends) continue;
    ends.forEach((name,index) => {
      const button = root.querySelector('.anchor[data-inspect="'+name+'"]');
      const tip = document.createElement('span');
      const lead = document.createElement('span');
      tip.className = 'tip';
      lead.className = 'lead';
      tip.append(button.querySelector('i'));
      button.append(tip);
      button.querySelector('.wire').append(lead);
      const [period,offset] = timings[name];
      const orientation = angle*Math.PI/180 + index*Math.PI;
      const c = Math.cos(orientation), s = Math.sin(orientation);
      const tracks = [tip,lead].map(element => element.animate([], {
        duration:period*1000, delay:-offset*1000, iterations:Infinity
      }));
      function resize(scale, arm) {
        const side = Math.sign(c), vertical = Math.sign(s);
        const pivotX = arm*side, pivotY = (arm-.5)*vertical;
        const arc = Math.min(.072, .61*arm/(1.75*scale*ry));
        const tipFrames = [], leadFrames = [];
        for (let i=0; i<=64; i++) {
          const t = arc*Math.sin(Math.PI*i/32);
          const u = rx*(Math.cos(t)-1), v = ry*Math.sin(t);
          const x = scale*(c*u-s*v), y = scale*(s*u+c*v);
          const dx = x-pivotX, dy = y-pivotY;
          const rotation = Math.atan2(dy,dx);
          tipFrames.push({transform:'translate('+x+'px,'+y+'px)'});
          leadFrames.push({transform:'rotate('+rotation+'rad) scaleX('+Math.hypot(dx,dy)/arm+')'});
        }
        lead.style.width = arm+'px';
        tracks[0].effect.setKeyframes(tipFrames);
        tracks[1].effect.setKeyframes(leadFrames);
      }
      function stabilize() {
        const stop = deck.classList.contains('still') || button.matches(':hover, :focus, :active');
        for (const track of tracks) {
          if (reduce.matches) track.currentTime = -offset*1000;
          if (stop) track.pause();
          else track.play();
        }
      }
      for (const event of ['pointerenter','pointerleave','focus','blur']) {
        button.addEventListener(event,stabilize);
      }
      joints.push({resize,stabilize});
    });
  }

  function fit() {
    const scale = system.getBoundingClientRect().width/1000;
    const arm = parseFloat(getComputedStyle(document.documentElement).fontSize)*1.75;
    const bounds = nas.getBoundingClientRect();
    const free = bounds.top - nas.parentElement.getBoundingClientRect().top;
    // Reserve two CSS pixels under the separator, including on short screens.
    const lift = Math.min(16, 5 + (free-2)/Math.min(bounds.width/112,bounds.height/108));
    nas.style.setProperty('--lift',lift+'px');
    for (const joint of joints) joint.resize(scale,arm);
  }
  const sizes = new ResizeObserver(fit);
  for (const el of [system,nas,nas.parentElement]) sizes.observe(el);
  fit();
  cleanup(()=>sizes.disconnect());


  function sync() {
    const stopped=document.hidden || mode==='static' || reduce.matches;
    const still=stopped || mode==='balanced';
    deck.dataset.motion=mode;
    deck.classList.toggle('still',still);
    if (stopped) video.pause();
    else video.play().catch(()=>{});
    for (const svg of [...all('.paths'),local]) {
      if (still) svg.pauseAnimations();
      else svg.unpauseAnimations();
    }
    if (reduce.matches) local.setCurrentTime(0);
    for (const joint of joints) joint.stabilize();
    motion.disabled=reduce.matches;
    setTool(motion,stopped?'play':'pause',reduce.matches?'Reduced motion enabled':
      stopped?'Resume '+resumeMode+' motion':'Pause decorative motion');
    if(view==='motion' && dialog.open){
      for(const el of all('input[name="motion"]',detail))el.checked=el.value===mode;
      text($('#motion-note'),(reduce.matches?'System reduced motion is active. ':'')+
        (canSave?'Saved in this browser.':'Browser storage unavailable. Changes apply to this tab.'));
    }
  }
  function choose(value){
    mode=value;
    if(mode!=='static')resumeMode=mode;
    try{localStorage.setItem(storageKey,JSON.stringify({mode,resume:resumeMode}));canSave=true;}
    catch{canSave=false;}
    sync();
  }
  preferences.onclick=()=>{
    view='motion';
    menuIndex=-1;
    show('Motion settings','<fieldset class="modes" aria-label="Decorative motion">'+
      modes.map(([id,title,copy])=>'<label><input type="radio" name="motion" value="'+id+'"><span><strong>'+title+'</strong><small>'+copy+'</small></span></label>').join('')+
      '</fieldset><p role="status" id="motion-note"></p>');
    opener=preferences;
    $('.modes').onchange=e=>choose(e.target.value);
    sync();
  };
  function visibility() {
    clearInterval(clockTimer);
    if (!document.hidden) {
      clock();
      clockTimer=setInterval(clock,1000);
    }
    sync();
  }
  motion.onclick=()=>choose(mode==='static'?resumeMode:'static');
  window.addEventListener('storage',e=>{
    if(e.key===storageKey || e.key===null){mode='cinematic';restoreMode();sync();}
  },{signal});
  reduce.addEventListener('change',sync,{signal});
  document.addEventListener('visibilitychange',visibility,{signal});
  cleanup(()=>{
    clearInterval(clockTimer);
    video.pause();
    for (const a of host.getAnimations({subtree:true})) a.cancel();
  });
  visibility();
}
runMotion();

// Keep each V5.6 stream independent. Deadlines expire even if the next
// response is delayed. An aborted or old mount can never commit results.
const paints={};
for (const [key,render] of Object.entries({compute,storage,network,health,ai})) {
  let deadline;
  const clear=()=>clearTimeout(deadline);
  const paint=paints[key]=()=>{
    clear();
    if (document.hidden || signal.aborted || !host.isConnected) return;
    const now=Date.now()/1000;
    const until=render(now);
    updateSummary();
    if (Number.isFinite(until)) deadline=setTimeout(paint,Math.ceil((until-now)*1000)+1);
  };
  cleanup(clear);
  paint();
}
const streams=[];
function stream(key,section,interval,load) {
  let timer,active;
  function stop() {
    clearTimeout(timer);
    active?.abort();
    active=null;
  }
  async function poll() {
    if (active || document.hidden || signal.aborted || !host.isConnected) return;
    clearTimeout(timer);
    const pending=active=new AbortController();
    const started=Date.now();
    const timeout=setTimeout(()=>pending.abort(),key==='compute'?4000:6500);
    try {
      let value=await load(started,pending.signal);
      if (active!==pending || signal.aborted || document.hidden || !host.isConnected) return;
      if (key==='compute') {
        if (value?.version!==1 || !validTime(value.generatedAt,Date.now()/1000)) value=null;
        else if (readings.compute?.generatedAt===value.generatedAt) return;
      }
      lastPoll[key]=Date.now()/1000;
      readings[key]=value;
      paints[section]();
    } finally {
      clearTimeout(timeout);
      if (active===pending) {
        active=null;
        if (!signal.aborted && !document.hidden && host.isConnected)
          timer=setTimeout(poll,Math.max(1000,started+interval-Date.now()));
      }
    }
  }
  cleanup(stop);
  streams.push({poll,stop});
}
for (const [key,interval] of [['compute',5000],['storage',30000],['network',15000]]) {
  stream(key,key,interval,(start,s)=>readTelemetry('/aurum/'+key+'.json?t='+start,s));
}
stream('ai','ai',60000,(start,s)=>readTelemetry('/aurum/codex/status.json?t='+start,s));
stream('wan','network',15000,(start,s)=>readTelemetry('/aurum/wan/status.json?t='+start,s));
const coreProxy='/api/services/proxy?group=Core+Infrastructure&service=';
stream('nas','storage',30000,async (start,s)=>{
  const data=await Promise.all(['pools','dataset','alerts'].map(endpoint=>
    readTelemetry(coreProxy+'TrueNAS+Scale&index=0&endpoint='+endpoint,s)));
  return normalizeNAS(...data,start/1000);
});
stream('stats','network',15000,async (start,s)=>{
  const data=await readTelemetry('/api/services/proxy?group=Administration&service=AdGuard+Home&index=0&endpoint=stats',s);
  if (!data) return null;
  // Discard top clients/domains and retain only the aggregate fields displayed.
  const {num_dns_queries,num_blocked_filtering,avg_processing_time,time_units,dns_queries}=data;
  return {at:start/1000,data:{num_dns_queries,num_blocked_filtering,avg_processing_time,time_units,dns_queries}};
});
stream('health','health',15000,async (_,s)=>{
  const proxy=coreProxy+'Uptime+Kuma&index=0&endpoint=';
  const page=await readTelemetry(proxy+'status_page',s);
  const groups=page?.publicGroupList;
  const valid=Array.isArray(groups) && groups.every(g=>Array.isArray(g?.monitorList));
  const data=valid && !s.aborted ? await readTelemetry(proxy+'heartbeat',s) : null;
  return {monitors:valid?groups.flatMap(g=>g.monitorList):null,
    histories:Array.isArray(data?.heartbeatList)?null:data?.heartbeatList};
});
function visibility() {
  if(document.hidden) review=null;
  for (const paint of Object.values(paints)) paint();
  for (const entry of streams) document.hidden ? entry.stop() : entry.poll();
}
document.addEventListener('visibilitychange',visibility,{signal});
if (!document.hidden) for (const entry of streams) entry.poll();

return refreshMenu;
}
})();