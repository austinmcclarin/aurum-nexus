const arc = "M25.37 70.63a32 32 0 1 1 45.26 0";
const presets = {Morning:[80,4000], Focus:[100,5200], Evening:[25,2700], Night:[2,2700]};
// Home Assistant conditions without a matching mdi:weather-* icon.
const weatherIcons = {"clear-night":"weather-night", partlycloudy:"weather-partly-cloudy", exceptional:"alert-circle-outline"};
const ticks = Array.from({length:21}, (_,i) =>
  `<path d="M48 7v${i%5 ? 3 : 6}" transform="rotate(${-135+i*13.5} 48 48)"/>`).join("");

function lamp(name,i) {
  return `<div class="lamp">
    <button class="dial" aria-label="Toggle ${name}" data-toggle="${i}">
      <svg viewBox="0 0 96 88" aria-hidden="true">
        ${ticks}<path d="${arc}" stroke-width="2"/>
        <path class="trace" d="${arc}" pathLength="100"/>
      </svg>
      <span></span>
    </button>
    <button class="details" data-info="${i}">${name} ↗</button>
    <input aria-label="${name} brightness" type="range" min="0" max="100">
  </div>`;
}

class AurumHome extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode:"open"});
    root.innerHTML = `
      <link rel="stylesheet" href="/local/aurum/home.css?v=6">
      <main>
        <div class="orb">
          <video muted loop playsinline preload="none" poster="/local/aurum/example.png"
            src="/local/aurum/example.webm" aria-hidden="true"></video>
          <div class="clock">
            <div class="brand">Aurum Nexus</div>
            <time></time><div class="date"></div>
          </div>
        </div>
        <section class="lighting"><h2>Lighting</h2>
          <div class="lamps">${lamp("Lamp A",0)}${lamp("Lamp B",1)}</div>
        </section>
        <section class="weather"><h2>Weather</h2>
          <button class="conditions" data-info="weather">
            <ha-icon></ha-icon><strong></strong><span></span>
          </button>
          <div class="row">Humidity <span id="humidity"></span></div>
          <div class="row">Forecast <button data-info="weather">Daily ↗</button></div>
        </section>
        <section class="controls"><h2>All lights</h2>
          <div class="row"><span id="count"></span><button class="power" data-toggle="light_group" aria-label="Toggle all lights"><ha-icon icon="mdi:power"></ha-icon> <span></span></button></div>
          <label>Brightness <output id="level"></output></label>
          <input type="range" min="0" max="100" aria-label="All lights brightness">
          <label>White temperature <output id="temp"></output></label>
          <input type="range" aria-label="White temperature" min="2700" max="6500" step="50">
        </section>
        <section class="echo"><h2>Echo Show 5</h2>
          <button class="battery" data-info="battery"><ha-icon icon="mdi:battery"></ha-icon>Battery <b></b></button>
          <div class="meter"></div>
          <div class="row">Status <span id="status"></span></div>
          <div class="row">Charger <span id="charger"></span></div>
        </section>
        <nav aria-label="Lighting presets">
          ${[...Object.keys(presets),"All off"].map((name,i)=>`<button data-preset="${name}"><em>0${i+1}</em><em> — </em>${name}</button>`).join("")}
        </nav>
        <footer><span id="health"></span><span id="environment"></span>
          <button id="motion"></button></footer>
        <div role="alert"></div>
      </main>`;
    this.$ = s => root.querySelector(s);
    this.video = this.$("video");
    this.video.muted = true;
    this.motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.$("#motion").onclick = () => {this.motion = !this.motion; this.animateOrb()};
    root.addEventListener("click", event => {
      const el = event.target.closest("button");
      if (!el || !this.ha) return;
      const {info,toggle,preset} = el.dataset;
      if (info) this.dispatchEvent(new CustomEvent("hass-more-info", {
        detail:{entityId:this.idFor(info)}, bubbles:true, composed:true}));
      if (toggle) this.send(this.idFor(toggle), "toggle");
      if (preset) {
        const values = presets[preset];
        this.send(this.config.light_group, values ? "turn_on" : "turn_off",
          values ? {brightness_pct:values[0], color_temp_kelvin:values[1]} : {});
      }
    });
    this.ranges = [...root.querySelectorAll("input")];
    this.ranges.forEach((input,i) => {
      // The newest edit holds the thumb until its command finishes or the drag is abandoned.
      let edits = 0, sent;
      const release = () => {
        delete input.dataset.drag;
        this.update();
      };
      // Browsers skip "change" when a drag is cancelled or ends where it began.
      // pointerup arrives before "change", so check afterwards whether this edit was sent.
      input.onpointerup = () => setTimeout(() => {
        if (input.dataset.drag && input.dataset.drag !== sent) release();
      });
      input.onpointercancel = release;
      input.oninput = () => {
        input.dataset.drag = ++edits;
        this.paint(i, +input.value);
      };
      input.onchange = async () => {
        const value = +input.value, edit = sent = input.dataset.drag;
        await this.send(i<2 ? this.config.lamps[i] : this.config.light_group, value ? "turn_on" : "turn_off",
          value ? {[i===3 ? "color_temp_kelvin" : "brightness_pct"]:value} : {});
        if (input.dataset.drag === edit) release();
      };
    });
  }

  setConfig(config) {
    this.config = config;
    this.$("main").classList.toggle("compact", !!config.compact);
    this.$("#environment").textContent = config.simulation ? "Local simulation" : "Home Assistant";
    if (config.compact) {
      this.motion = false;
      this.$(".brand").textContent = config.simulation ? "Aurum · Lab" : "Aurum Nexus";
      this.$(".power").setAttribute("title", "Toggle all lights");
      this.animateOrb();
    }
    if (config.compact && config.kiosk && !this.$("#chrome")) {
      const toggle = document.createElement("button");
      toggle.id = "chrome";
      toggle.innerHTML = '<ha-icon icon="mdi:fullscreen-exit"></ha-icon>';
      toggle.onclick = () => {
        this.showMenus = !this.showMenus;
        this.syncKiosk();
      };
      this.$("main").append(toggle);
    }
    this.syncKiosk();
    this.update();
  }

  // Limit overrides to this mounted Echo view. Leave native dialogs above the panel.
  syncKiosk() {
    this.kioskStyle?.remove();
    const toggle = this.$("#chrome");
    if (!toggle || !this.isConnected) return;
    const enabled = this.config.compact && this.config.kiosk &&
      /^\/aurum-echo(?:\/|$)/.test(location.pathname);
    toggle.hidden = !enabled;
    const kiosk = enabled && !this.showMenus;
    this.$("main").classList.toggle("kiosk", kiosk);
    const action = kiosk ? "Show Home Assistant menus" : "Hide Home Assistant menus";
    toggle.setAttribute("aria-label", action);
    toggle.title = action;
    toggle.firstElementChild.setAttribute("icon", kiosk ? "mdi:fullscreen-exit" : "mdi:fullscreen");
    if (!kiosk) return;
    for (let node = this; node; node = node.parentElement || node.getRootNode().host) {
      if (node.localName !== "hui-root") continue;
      const root = node.shadowRoot;
      if (!root?.querySelector(".header") || !root.querySelector("#view")) break;
      this.kioskStyle = document.createElement("style");
      this.kioskStyle.textContent = `
        :host { position:fixed!important; inset:0!important; z-index:10; background:black; --header-height:0px!important }
        .header { display:none!important }
        #view { padding-top:0!important; margin-top:0!important }
      `;
      root.append(this.kioskStyle);
      return;
    }
    // Leave standard navigation in place if the Home Assistant layout changes.
    this.$("main").classList.remove("kiosk");
    toggle.hidden = true;
  }
  set hass(ha) {this.ha = ha; this.update()}
  idFor(key) {return key === "0" || key === "1" || typeof key === "number" ? this.config.lamps[key] : this.config[key]}
  connectedCallback() {
    this.syncKiosk();
    this.clock();
    this.timer = setInterval(()=>this.clock(), 10000);
    this.animateOrb();
  }
  disconnectedCallback() {this.kioskStyle?.remove(); clearInterval(this.timer); this.video.pause()}
  animateOrb() {
    if (this.motion) this.video.play().catch(()=>{this.motion=false;this.$("#motion").textContent="Play motion"});
    else this.video.pause();
    this.$("#motion").textContent = this.motion ? "Pause motion" : "Play motion";
  }
  clock() {
    const now = new Date(), zone = {timeZone:this.ha?.config.time_zone || "UTC"};
    this.$("time").textContent = now.toLocaleTimeString("en-US",{...zone,hour:"numeric",minute:"2-digit"});
    this.$(".date").textContent = now.toLocaleDateString("en-US",{...zone,weekday:"short",month:"short",day:"numeric"});
  }
  async send(entity_id, action, data={}) {
    const alert = this.$('[role=alert]');
    alert.textContent = "";
    try {await this.ha.callService("light",action,{entity_id,...data})}
    catch (error) {alert.textContent = error.message || "Light control failed"}
  }
  paint(i,value) {
    const input = this.ranges[i];
    input.value = value;
    const pct = 100*(value-input.min)/(input.max-input.min);
    input.style.setProperty("--fill",pct+"%");
    if (i<2) {
      const dial = input.parentElement.querySelector(".dial");
      dial.querySelector("span").textContent = input.disabled ? "—" : value ? value+"%" : "Off";
      dial.querySelector(".trace").style.strokeDasharray = value+" 100";
    } else this.$(i===2?"#level":"#temp").textContent = input.disabled ? "—" : value+(i===2?"%":" K");
  }
  update() {
    if (!this.ha || !this.config) return;
    const get = key => this.ha.states[this.idFor(key)];
    const ready = obj => obj && !["unavailable","unknown"].includes(obj.state);
    const on = entity => entity?.state==="on";
    const group = get("light_group");
    this.ranges.forEach((input,i)=>{
      const entity = get(i<2 ? i : "light_group");
      input.disabled = !ready(entity);
      if (input.disabled) delete input.dataset.drag;
      if (input.dataset.drag) return;
      const brightness = on(entity) ? Math.max(1,Math.round(entity.attributes.brightness/2.55)||0) : 0;
      this.paint(i,i===3 ? entity?.attributes.color_temp_kelvin || 2700 : brightness);
      if (i===3 && (!on(entity)||!entity.attributes.color_temp_kelvin)) this.$("#temp").textContent="—";
    });
    for (const button of this.shadowRoot.querySelectorAll("[data-toggle]")) {
      const entity = get(button.dataset.toggle);
      button.disabled = !ready(entity);
      button.setAttribute("aria-pressed",on(entity));
    }
    this.$("#count").textContent = [get(0),get(1)].filter(on).length+" of 2 on";
    this.$(".power span").textContent = this.config.compact ? "All lights" :
      !ready(group) ? "—" : on(group) ? "On" : "Off";
    for (const button of this.shadowRoot.querySelectorAll("[data-preset]"))
      button.disabled = !ready(group);
    const weather = get("weather"), attrs = weather?.attributes || {};
    this.$(".conditions strong").textContent = ready(weather) ? attrs.temperature+attrs.temperature_unit : "—";
    this.$(".conditions span").textContent = weather?.state.replace("partlycloudy","partly cloudy").replaceAll("-"," ") || "Unavailable";
    this.$(".conditions ha-icon").setAttribute("icon","mdi:"+
      (!ready(weather) ? "weather-cloudy-alert" : weatherIcons[weather.state] || "weather-"+weather.state));
    this.$("#humidity").textContent = attrs.humidity==null ? "—" : attrs.humidity+"%";
    const battery = get("battery");
    this.$(".battery b").textContent = ready(battery) ? battery.state+"%" : "—";
    this.$(".meter").style.setProperty("--fill",ready(battery)?battery.state+"%":"0%");
    for (const key of ["status","charger"]) this.$("#"+key).textContent = get(key)?.state || "—";
    const entities = [0,1,"light_group","weather","battery","status","charger"].map(get);
    this.$("#health").textContent = entities.filter(ready).length+" / 7 entities online";
  }
}
if (!customElements.get("aurum-home")) customElements.define("aurum-home", AurumHome);
