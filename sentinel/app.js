"use strict";
const $ = id => document.getElementById(id);
const LEVELS = ["critical", "high", "medium", "low"];
const RANK = { critical: 4, high: 3, medium: 2, low: 1, informational: 0 };
const options = window.SENTINEL || {};
const view = { span: "24h", table: false, floor: "low", data: null, seen: null };

// Every value from Wazuh goes through textContent. Log text can be written by an attacker.
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) {
    if (name === "tip") { node.dataset.tip = value; node.tabIndex = 0; node.setAttribute("role", "img"); node.setAttribute("aria-label", value.replaceAll("\n", ", ")); }
    else if (name === "css") Object.assign(node.style, value);
    else node.setAttribute(name, value);
  }
  node.append(...children.filter(c => c !== null && c !== undefined).map(c => typeof c === "number" ? num(c) : c));
  return node;
}
function shape(tag, attrs, text) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  if (text) node.textContent = text;
  return node;
}
const num = n => n.toLocaleString("en-US");
const plural = (n, word) => `${num(n)} ${word}${n === 1 ? "" : "s"}`;
const title = word => word[0].toUpperCase() + word.slice(1);
const time = (t, o) => new Date(t).toLocaleString("en-US", o);
const noisy = counts => LEVELS.reduce((sum, level) => sum + (counts?.[level] || 0), 0);
const empty = text => el("p", { class: "empty" }, text);
function ago(t) {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(t)) / 60000));
  return minutes < 1 ? "just now" : minutes < 60 ? `${minutes} min ago` : minutes < 2880 ? `${Math.round(minutes / 60)} h ago` : `${Math.round(minutes / 1440)} days ago`;
}
const breakdown = c => LEVELS.filter(l => c?.[l]).map(l => `${title(l)}: ${num(c[l])}`).join("\n") || "None";

function assess(d) {
  const down = (d.agents || []).filter(a => a.status !== "active"), today = d.findings?.day;
  const guessing = (d.logins?.sources || []).filter(s => s.count >= 5), reasons = [];
  if (!d.agents || !d.findings || !d.logins) return { state: "unknown", label: "Unknown", reasons: ["Some Wazuh data could not be read"] };
  if (!d.agents.length) return { state: "unknown", label: "Unknown", reasons: ["No machine status received yet"] };
  if (down.length) reasons.push(down.length === 1 ? `${down[0].name} stopped reporting` : `${down.length} machines stopped reporting`);
  if (today.critical) reasons.push(plural(today.critical, "critical alert"));
  const urgent = reasons.length > 0;
  if (today.high) reasons.push(plural(today.high, "high alert"));
  if (guessing.length) reasons.push(`Repeated failed logins from ${guessing.length === 1 ? guessing[0].ip : plural(guessing.length, "address").replace("addresss", "addresses")}`);
  if (urgent) return { state: "action", label: "Act now", reasons };
  if (reasons.length) return { state: "review", label: "Review", reasons };
  return { state: "clear", label: "All clear", reasons: ["All machines reporting, no high alerts"] };
}

function drawFleet(d) {
  if (!d.agents) return $("fleet-body").replaceChildren(empty("Machine status is unavailable"));
  $("fleet-body").replaceChildren(...(d.agents.length ? d.agents.map(a => {
    const counts = d.findings?.agents[a.name], total = noisy(counts), up = a.status === "active";
    return el("article", { class: "host" },
      el("h3", {}, el("span", { class: up ? "dot" : "dot off" }), a.name),
      el("div", { class: "tally" }, el("b", {}, total), total === 1 ? " alert" : " alerts"),
      el("p", { class: up ? "" : "off-text" }, up ? `Reporting · ${[a.ip, a.os].filter(Boolean).join(" · ")}` : `Not reporting · last seen ${ago(a.seen)}`),
      total ? el("div", { class: "split", tip: `${a.name}, last 24 h\n${breakdown(counts)}` }, ...LEVELS.filter(l => counts[l]).map(l => el("i", { class: `l-${l}`, css: { flex: `${counts[l]} 0 0` } }))) : el("span"));
  }) : [empty("No machines are reporting yet")]));
}

function drawSky(d, verdict) {
  $("orb").className = `orb ${verdict.state}`;
  $("state").textContent = verdict.label;
  $("reasons").replaceChildren(...verdict.reasons.slice(0, 3).map(r => el("li", {}, r)));
  const orbits = [[285, 120, -24], [280, 150, 32]].map(([rx, ry, tilt]) => shape("ellipse", { cx: 300, cy: 300, rx, ry, transform: `rotate(${tilt} 300 300)`, class: "orbit" }));
  const agents = (d.agents || []).slice(0, 8), marks = agents.flatMap((a, i) => {
    const angle = (-135 + i * 360 / agents.length) * Math.PI / 180, x = 300 + 262 * Math.cos(angle), y = 300 + 248 * Math.sin(angle), down = a.status === "active" ? "" : " down";
    return [shape("path", { d: `M${x} ${y - 13}l13 13-13 13-13-13z`, class: `halo${down}` }), shape("path", { d: `M${x} ${y - 6}l6 6-6 6-6-6z`, class: `node${down}` }),
      shape("text", { x, y: y + (y < 300 ? -22 : 34), "text-anchor": "middle", class: "name" }, a.name)];
  });
  $("orbits").replaceChildren(...orbits, ...marks);
  const figure = (value, label) => el("div", {}, el("dt", {}, label), el("dd", {}, value ?? "—"));
  $("figures").replaceChildren(figure(d.findings && noisy(d.findings.day), "Alerts, 24 h"), figure(d.logins?.total, "Failed logins, 24 h"), figure(d.vulnerabilities?.levels.critical, "Critical vulnerabilities"));
}

function drawAccess(d) {
  const l = d.logins;
  if (!l) return $("access-body").replaceChildren(empty("Login data is unavailable"));
  const top = Math.max(1, ...l.hours.map(h => h.count));
  $("access-body").replaceChildren(
    el("div", { class: "lead" }, el("p", { class: "big" }, el("b", {}, l.total), "in 24 hours"),
      el("div", { class: "columns" }, ...l.hours.map(h => el("div", { class: "column", tip: `${time(h.time, { hour: "numeric", weekday: "short" })}\n${plural(h.count, "failed login")}` },
        h.count ? el("i", { css: { height: `${h.count / top * 100}%` } }) : null)))),
    l.sources.length ? el("div", { class: "list sources" }, ...l.sources.slice(0, 4).map(s => el("div", { title: `Tried: ${s.users.join(", ") || "no username recorded"}` },
      el("b", {}, s.ip), el("b", {}, s.count), el("span", {}, `on ${s.hosts.join(", ")} as ${s.users.join(", ") || "unknown"}`)))) : empty("No failed logins in the last 24 hours"));
}

function drawVulnerabilities(d) {
  const v = d.vulnerabilities;
  if (!v) return $("vulns-body").replaceChildren(empty("Vulnerability data is unavailable"));
  if (!v.total) return $("vulns-body").replaceChildren(empty("No known vulnerabilities found"));
  const top = Math.max(1, ...Object.values(v.levels));
  $("vulns-body").replaceChildren(
    el("p", { class: "big" }, el("b", {}, v.total), `across ${plural(Object.keys(v.agents).length, "machine")}${v.unrated ? `, ${num(v.unrated)} not rated yet` : ""}`),
    el("div", { class: "bars" }, ...LEVELS.map(l => el("div", { class: "bar", tip: `${title(l)}: ${num(v.levels[l])}\n${Object.entries(v.agents).map(([n, c]) => `${n}: ${num(c[l])}`).join("\n")}` },
      el("span", {}, title(l)), el("div", {}, v.levels[l] ? el("i", { class: `l-${l}`, css: { width: `${Math.max(1, v.levels[l] / top * 100)}%` } }) : null), el("b", {}, v.levels[l])))),
    el("div", { class: "list packages" }, ...v.packages.slice(0, 4).map(p => el("div", {}, el("b", {}, p.name),
      el("span", {}, p.critical ? `${num(p.critical)} critical, ` : "", p.high ? `${num(p.high)} high, ` : "", `${num(p.total)} total`)))));
}

function drawTrend(d) {
  const points = d.findings?.trend[view.span];
  if (!points?.length) return $("trend-body").replaceChildren(empty("Alert history is unavailable"));
  const day = view.span === "24h", label = t => time(t, day ? { hour: "numeric", weekday: "short" } : { hour: "numeric", weekday: "short", month: "short", day: "numeric" });
  if (view.table) {
    return $("trend-body").replaceChildren(el("div", { class: "sheet", tabindex: 0 }, el("table", {}, el("thead", {}, el("tr", {}, el("th", {}, "From"), ...LEVELS.map(l => el("th", {}, title(l))))),
      el("tbody", {}, ...points.toReversed().map(p => el("tr", {}, el("td", {}, label(p.time)), ...LEVELS.map(l => el("td", {}, p[l]))))))));
  }
  const peak = Math.max(...points.map(noisy)), step = 10 ** Math.floor(Math.log10(Math.max(peak, 1))), top = Math.max(2, [1, 2, 4, 6, 10].map(m => m * step).find(m => m >= peak));
  const ends = [points[0], points[points.length >> 1], points.at(-1)].map(p => el("span", {}, time(p.time, day ? { hour: "numeric" } : { month: "short", day: "numeric" })));
  $("trend-body").replaceChildren(
    el("div", { class: "plot" }, el("div", { class: "y" }, ...[top, top / 2, 0].map(n => el("span", {}, n))),
      el("div", { class: "columns" }, ...points.map(p => {
        const total = noisy(p);
        return el("div", { class: "column", tip: `${label(p.time)}\n${breakdown(p)}` }, ...LEVELS.toReversed().filter(l => p[l]).map(l => el("i", { class: `l-${l}`, css: { height: `${p[l] / top * 100}%` } })),
          p.critical ? el("span", { class: "flag", css: { bottom: `calc(${Math.min(94, total / top * 100)}% + 8px)` } }) : null);
      })), el("div", { class: "x" }, ...ends)),
    el("ul", { class: "legend" }, ...LEVELS.map(l => el("li", {}, el("i", { class: `l-${l}` }), title(l)))));
}

function drawFeed(d) {
  if (!d.feed) return $("feed-body").replaceChildren(el("tr", {}, el("td", { colspan: 5 }, "The alert list is unavailable")));
  const rows = d.feed.filter(f => (RANK[f.level] ?? 0) >= RANK[view.floor]), fresh = view.seen && new Set(d.feed.map(f => f.id).filter(id => !view.seen.has(id)));
  $("feed-note").textContent = `Last 7 days, newest ${num(rows.length)}`;
  $("feed-body").replaceChildren(...(rows.length ? rows.map(f => el("tr", { class: fresh?.has(f.id) ? "new" : "" },
    el("td", {}, time(f.time, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })), el("td", {}, el("span", { class: "level" }, el("i", { class: `l-${f.level}` }), f.level || "unknown")),
    el("td", {}, f.agent || "—"), el("td", {}, f.title), el("td", {}, f.technique || "—"))) : [el("tr", {}, el("td", { colspan: 5 }, "Nothing at this level in the newest alerts"))]));
}

function draw() {
  const d = view.data;
  if (!d) return;
  const open = document.activeElement?.closest?.(".column, .bar, .split") ? null : undefined;
  if (open === null) return; // keep keyboard focus on a chart while someone is reading it
  const old = Date.now() - d.generated > 180000;
  drawFleet(d); drawSky(d, old ? { state: "unknown", label: "Unknown", reasons: [`Last update was ${ago(d.generated)}`] } : assess(d));
  drawAccess(d); drawVulnerabilities(d); drawTrend(d); drawFeed(d);
  $("fresh").textContent = old ? `Data is stale, from ${ago(d.generated)}` : d.errors.length ? `Missing: ${d.errors.join(", ")}` : `Updated ${time(d.generated, { hour: "numeric", minute: "2-digit", second: "2-digit" })}`;
  $("fresh").classList.toggle("stale", old || d.errors.length > 0);
}

async function refresh() {
  try {
    if (options.demo) view.data = window.demoSummary();
    else {
      const reply = await fetch("/api/summary", { cache: "no-store" });
      if (reply.status === 401) return location.reload();
      if (!reply.ok) throw new Error(reply.status);
      const data = await reply.json();
      if (!data) { $("fresh").textContent = "Reading from Wazuh for the first time"; return setTimeout(refresh, 3000); }
      view.data = data;
    }
    draw();
    if (view.data.feed) view.seen = new Set(view.data.feed.map(f => f.id));
  } catch {
    if (view.data) draw();
    $("fresh").textContent = "The dashboard server did not answer";
    $("fresh").classList.add("stale");
  }
  setTimeout(refresh, 15000);
}

function press(button) { for (const b of button.parentElement.children) if (!b.dataset.view) b.setAttribute("aria-pressed", b === button); }
document.addEventListener("click", event => {
  const b = event.target.closest(".switch button");
  if (!b) return;
  if (b.dataset.view) { view.table = !view.table; b.setAttribute("aria-pressed", view.table); } else press(b);
  if (b.dataset.span) view.span = b.dataset.span;
  if (b.dataset.floor) view.floor = b.dataset.floor;
  draw();
});

const tip = $("tip");
function showTip(target) {
  const mark = target.closest?.("[data-tip]");
  tip.hidden = !mark;
  if (!mark) return;
  tip.textContent = mark.dataset.tip;
  const box = mark.getBoundingClientRect(), width = tip.offsetWidth, height = tip.offsetHeight;
  tip.style.left = `${Math.max(8, Math.min(innerWidth - width - 8, box.x + box.width / 2 - width / 2))}px`;
  tip.style.top = `${box.y - height - 8 > 0 ? box.y - height - 8 : box.bottom + 8}px`;
}
document.addEventListener("pointerover", e => showTip(e.target));
document.addEventListener("focusin", e => showTip(e.target));
document.addEventListener("focusout", () => { tip.hidden = true; });
document.addEventListener("keydown", e => { if (e.key === "Escape") tip.hidden = true; });

function still(on) {
  document.body.classList.toggle("still", on);
  on ? $("core").pause() : $("core").play().catch(() => {});
  $("motion").setAttribute("aria-pressed", on);
  $("motion").title = on ? "Resume motion" : "Pause motion";
  $("motion").setAttribute("aria-label", $("motion").title);
  $("motion").querySelector("use").setAttribute("href", on ? "#i-play" : "#i-pause");
}
$("motion").addEventListener("click", () => still(!document.body.classList.contains("still")));
$("full").addEventListener("click", () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}));
$("out").addEventListener("click", async () => { await fetch("/api/logout", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }); location.reload(); });
$("demo").hidden = !options.demo;
$("out").hidden = !!options.demo;
if (matchMedia("(prefers-reduced-motion: reduce)").matches) still(true);
function clock() {
  $("date").textContent = time(Date.now(), { weekday: "short", month: "short", day: "numeric" });
  $("clock").textContent = new Date().toLocaleTimeString("en-US", { hour12: false });
}
clock(); setInterval(clock, 1000); refresh();
