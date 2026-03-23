// ============================================
// ⚠️  PASTE YOUR API KEY HERE
// Get FREE key → openweathermap.org/api
// ============================================
const API_KEY = "80401abd9daace86b5542c4fbdaa661f";
const BASE    = "https://api.openweathermap.org/data/2.5";

// ============================================
// CANVAS WEATHER PARTICLE SYSTEM
// ============================================
class WeatherCanvas {
  constructor() {
    this.canvas  = document.getElementById("weatherCanvas");
    this.ctx     = this.canvas.getContext("2d");
    this.ptcls   = [];
    this.type    = "clear";
    this.ltTimer = 0;
    this.ltOverlay = document.getElementById("lightningOverlay");
    this.resize();
    window.addEventListener("resize", () => this.resize());
    this.loop();
  }

  resize() {
    this.canvas.width  = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  setType(weatherMain) {
    this.type = weatherMain.toLowerCase();
    this.buildParticles();
  }

  buildParticles() {
    this.ptcls = [];
    const W = this.canvas.width, H = this.canvas.height;
    const make = (fn, count) => { for (let i = 0; i < count; i++) this.ptcls.push(fn(W, H)); };

    if (this.type.includes("thunderstorm")) {
      make(heavyRain, 280);
    } else if (this.type.includes("rain")) {
      make(normalRain, 200);
    } else if (this.type.includes("drizzle")) {
      make(lightRain, 90);
    } else if (this.type.includes("snow")) {
      make(snowFlake, 140);
    } else if (this.type.includes("mist") || this.type.includes("fog") || this.type.includes("haze")) {
      make(fogParticle, 60);
    } else {
      // clear / clouds → floating dust
      make(dustParticle, 50);
    }
  }

  update() {
    const W = this.canvas.width, H = this.canvas.height;
    for (const p of this.ptcls) {
      if (p.kind === "rain" || p.kind === "heavyrain") {
        p.y += p.speed; p.x += p.slant;
        if (p.y > H) { p.y = -p.len; p.x = Math.random() * W; }
        if (p.x > W)  p.x = 0;
      } else if (p.kind === "snow") {
        p.y  += p.speed;
        p.x  += Math.sin(p.angle) * p.drift;
        p.angle += p.angleSpeed;
        if (p.y > H + 10) { p.y = -8; p.x = Math.random() * W; }
        if (p.x > W) p.x = 0; if (p.x < 0) p.x = W;
      } else {
        p.y -= p.speed; p.x += p.drift;
        if (p.y < -5) { p.y = H; p.x = Math.random() * W; }
        if (p.x > W) p.x = 0; if (p.x < 0) p.x = W;
      }
    }
    // Lightning for thunderstorm
    if (this.type.includes("thunderstorm")) {
      this.ltTimer--;
      if (this.ltTimer <= 0) {
        this.ltTimer = 100 + Math.random() * 200;
        this.flashLightning();
      }
    }
  }

  flashLightning() {
    const ol = this.ltOverlay;
    ol.style.opacity = "0.7";
    setTimeout(() => ol.style.opacity = "0",   50);
    setTimeout(() => ol.style.opacity = "0.45", 80);
    setTimeout(() => ol.style.opacity = "0",   150);
  }

  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for (const p of this.ptcls) {
      this.ctx.save();
      this.ctx.globalAlpha = p.opacity;
      if (p.kind === "rain" || p.kind === "heavyrain") {
        this.ctx.strokeStyle = p.color;
        this.ctx.lineWidth   = p.width;
        this.ctx.beginPath();
        this.ctx.moveTo(p.x, p.y);
        this.ctx.lineTo(p.x + p.slant * (p.len / p.speed), p.y + p.len);
        this.ctx.stroke();
      } else if (p.kind === "snow") {
        this.ctx.fillStyle = "#c8e6f7";
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fill();
      } else if (p.kind === "fog") {
        this.ctx.fillStyle = "#ffffff";
        this.ctx.beginPath();
        this.ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
        this.ctx.fill();
      } else {
        this.ctx.fillStyle = "#ffffff";
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fill();
      }
      this.ctx.restore();
    }
  }

  loop() {
    this.update();
    this.draw();
    requestAnimationFrame(() => this.loop());
  }
}

// --- Particle factories ---
function normalRain(W, H) {
  return { kind:"rain", x:Math.random()*W, y:Math.random()*H,
    speed:9+Math.random()*7, len:18+Math.random()*16,
    slant:2+Math.random()*2, width:1+Math.random()*0.8,
    opacity:0.22+Math.random()*0.28, color:"#a8d8f0" };
}
function heavyRain(W, H) {
  return { kind:"heavyrain", x:Math.random()*W, y:Math.random()*H,
    speed:14+Math.random()*10, len:22+Math.random()*18,
    slant:3+Math.random()*3, width:1.2+Math.random(),
    opacity:0.28+Math.random()*0.35, color:"#b0d0e8" };
}
function lightRain(W, H) {
  return { kind:"rain", x:Math.random()*W, y:Math.random()*H,
    speed:5+Math.random()*4, len:10+Math.random()*8,
    slant:1+Math.random(), width:0.8+Math.random()*0.5,
    opacity:0.12+Math.random()*0.18, color:"#c8e8f5" };
}
function snowFlake(W, H) {
  return { kind:"snow", x:Math.random()*W, y:Math.random()*H,
    speed:0.5+Math.random()*1.5, size:2+Math.random()*3.5,
    opacity:0.5+Math.random()*0.5,
    drift:0.4+Math.random()*0.8, angle:Math.random()*Math.PI*2,
    angleSpeed:(Math.random()-0.5)*0.025 };
}
function fogParticle(W, H) {
  return { kind:"fog", x:Math.random()*W, y:Math.random()*H,
    speed:0.15+Math.random()*0.25,
    rx:30+Math.random()*60, ry:10+Math.random()*20,
    drift:(Math.random()-0.5)*0.5,
    opacity:0.02+Math.random()*0.05 };
}
function dustParticle(W, H) {
  return { kind:"dust", x:Math.random()*W, y:Math.random()*H,
    speed:0.15+Math.random()*0.35, size:1+Math.random()*1.5,
    drift:(Math.random()-0.5)*0.4,
    opacity:0.04+Math.random()*0.1 };
}

// ============================================
// INIT CANVAS
// ============================================
const weatherCanvas = new WeatherCanvas();

// ============================================
// DOM REFS
// ============================================
const $ = id => document.getElementById(id);
const cityInput    = $("cityInput");
const searchBtn    = $("searchBtn");
const locationBtn  = $("locationBtn");
const themeBtn     = $("themeBtn");
const errorMsg     = $("errorMsg");
const loaderEl     = $("loader");
const weatherContent = $("weatherContent");

// ============================================
// THEME TOGGLE
// ============================================
themeBtn.addEventListener("click", () => {
  const html = document.documentElement;
  const isDark = html.getAttribute("data-theme") === "dark";
  html.setAttribute("data-theme", isDark ? "light" : "dark");
  themeBtn.textContent = isDark ? "🌙" : "☀️";
});

// ============================================
// SEARCH
// ============================================
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (!city) { showError("Please enter a city name!"); return; }
  fetchByCity(city);
});
cityInput.addEventListener("keydown", e => { if (e.key === "Enter") searchBtn.click(); });

// ============================================
// AUTO LOCATION
// ============================================
locationBtn.addEventListener("click", () => {
  if (!navigator.geolocation) { showError("Geolocation not supported!"); return; }
  showLoader();
  navigator.geolocation.getCurrentPosition(
    pos => fetchByCoords(pos.coords.latitude, pos.coords.longitude),
    ()  => { hideLoader(); showError("Unable to get your location."); }
  );
});

// ============================================
// FETCH FUNCTIONS
// ============================================
async function fetchByCity(city) {
  showLoader();
  clearError();
  try {
    const [weather, forecast] = await Promise.all([
      fetch(`${BASE}/weather?q=${city}&appid=${API_KEY}&units=metric`).then(r => { if (!r.ok) throw new Error(); return r.json(); }),
      fetch(`${BASE}/forecast?q=${city}&appid=${API_KEY}&units=metric`).then(r => r.ok ? r.json() : null)
    ]);
    displayAll(weather, forecast);
  } catch {
    hideLoader();
    showError("❌ City not found! Check the spelling.");
  }
}

async function fetchByCoords(lat, lon) {
  clearError();
  try {
    const [weather, forecast] = await Promise.all([
      fetch(`${BASE}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`).then(r => r.json()),
      fetch(`${BASE}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`).then(r => r.json())
    ]);
    displayAll(weather, forecast);
  } catch {
    hideLoader();
    showError("❌ Failed to fetch weather.");
  }
}

// ============================================
// DISPLAY ALL
// ============================================
function displayAll(w, forecast) {
  hideLoader();

  // Apply weather theme to body
  const mainCondition = w.weather[0].main;
  document.body.setAttribute("data-weather", mainCondition);

  // Canvas animation
  weatherCanvas.setType(mainCondition);

  // Hero
  $("cityName").textContent    = w.name;
  $("countryName").textContent = w.sys.country;
  $("dateStr").textContent     = getDateStr();
  $("condLabel").textContent   = w.weather[0].description;
  $("feelsLike").textContent   = Math.round(w.main.feels_like);
  $("hiTemp").textContent      = Math.round(w.main.temp_max);
  $("loTemp").textContent      = Math.round(w.main.temp_min);

  // Weather icon
  $("weatherIcon").src = `https://openweathermap.org/img/wn/${w.weather[0].icon}@2x.png`;

  // Animated count-up for temperature
  countUp($("bigTemp"), Math.round(w.main.temp), 1400);

  // Humidity gauge
  const hum = w.main.humidity;
  countUp($("humNum"), hum, 1600);
  animateGauge($("humGaugeFill"), hum, 100, 289);
  $("humStatus").textContent = hum > 80 ? "Very Humid 🌫️" : hum > 60 ? "Humid 💧" : hum > 40 ? "Comfortable ✅" : "Dry 🌵";
  spawnDrops(hum);

  // Wind compass
  const windKmh = Math.round(w.wind.speed * 3.6);
  const windDeg = w.wind.deg || 0;
  countUp($("windSpd"), windKmh, 1400);
  $("needleWrap").style.transform = `rotate(${windDeg}deg)`;
  $("windDirLabel").textContent   = degToDir(windDeg) + ` · ${windKmh} km/h`;
  spawnWindLines(windKmh);

  // Pressure
  const pres = w.main.pressure;
  const presRange = Math.min(Math.max((pres - 970) / 80, 0), 1);
  $("presVal").textContent = pres;
  $("presStatus").textContent = pres < 1000 ? "Low ↓" : pres > 1025 ? "High ↑" : "Normal ✓";
  animatePressureArc(presRange);

  // Visibility & dew point
  $("vis").textContent = w.visibility ? `${(w.visibility / 1000).toFixed(1)} km` : "N/A";
  const dewPoint = Math.round(w.main.temp - ((100 - hum) / 5));
  $("dew").textContent = `${dewPoint}°C`;

  // Sunrise & Sunset
  const sr = new Date(w.sys.sunrise * 1000);
  const ss = new Date(w.sys.sunset  * 1000);
  const srStr = fmtTime(sr), ssStr = fmtTime(ss);
  $("sunrise").textContent = srStr;
  $("sunset").textContent  = ssStr;

  // Sun arc
  animateSunArc(w.sys.sunrise, w.sys.sunset);
  $("sunriseLabel").textContent = srStr;
  $("sunsetLabel").textContent  = ssStr;
  const dayHrs = ((w.sys.sunset - w.sys.sunrise) / 3600).toFixed(1);
  $("dayDuration").textContent = `${dayHrs} hrs daylight`;

  // Forecast
  if (forecast) {
    buildHourly(forecast.list);
    buildDaily(forecast.list);
  }

  // Show content
  weatherContent.classList.add("visible");
}

// ============================================
// ANIMATED GAUGE (SVG circular)
// ============================================
function animateGauge(el, value, max, circumference) {
  const pct    = value / max;
  const offset = circumference - pct * circumference;
  el.style.strokeDashoffset = offset;
}

// ============================================
// PRESSURE ARC ANIMATION
// ============================================
// Arc: M 10 65 A 50 50 0 0 1 110 65 → half circle, center(60,65), r=50
// Arc length ≈ π*50 = 157
function animatePressureArc(pct) {
  const len    = 157;
  const offset = len - pct * len;
  $("presFill").style.strokeDashoffset = offset;

  // Move dot along the arc
  const angle  = Math.PI - pct * Math.PI;
  const cx     = 60 + 50 * Math.cos(angle);
  const cy     = 65 - 50 * Math.sin(angle);
  const dot    = $("presDot");
  setTimeout(() => { dot.setAttribute("cx", cx.toFixed(2)); dot.setAttribute("cy", cy.toFixed(2)); }, 50);
}

// ============================================
// SUN ARC ANIMATION
// Semicircle: center(150,145), r=130, from (20,145) to (280,145) going up
// Arc length ≈ π*130 = 408
// ============================================
function animateSunArc(sunriseUnix, sunsetUnix) {
  const now  = Date.now() / 1000;
  let   pct  = (now - sunriseUnix) / (sunsetUnix - sunriseUnix);
  pct        = Math.min(Math.max(pct, 0), 1);

  const len    = 408;
  const offset = len - pct * len;
  $("sunProgress").style.strokeDashoffset = offset;

  // Sun dot position
  const angle = Math.PI - pct * Math.PI;
  const cx    = 150 + 130 * Math.cos(angle);
  const cy    = 145 - 130 * Math.sin(angle);
  setTimeout(() => {
    $("sunOrb").setAttribute("cx",  cx.toFixed(2));
    $("sunOrb").setAttribute("cy",  cy.toFixed(2));
    $("sunGlow").setAttribute("cx", cx.toFixed(2));
    $("sunGlow").setAttribute("cy", cy.toFixed(2));
  }, 100);
}

// ============================================
// COUNT-UP ANIMATION
// ============================================
function countUp(el, target, duration = 1400) {
  const start = parseInt(el.textContent) || 0;
  const t0    = performance.now();
  function step(t) {
    const pct = Math.min((t - t0) / duration, 1);
    const ease = 1 - Math.pow(1 - pct, 3);
    el.textContent = Math.round(start + (target - start) * ease);
    if (pct < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ============================================
// WATER DROP ANIMATION (Humidity)
// ============================================
function spawnDrops(humidity) {
  const container = $("dropsContainer");
  container.innerHTML = "";
  const count = Math.round(humidity / 14); // 0-7 drops
  for (let i = 0; i < count; i++) {
    const d = document.createElement("div");
    d.className = "drop";
    d.style.setProperty("--dur",   (1.5 + Math.random() * 1.5) + "s");
    d.style.setProperty("--delay", (Math.random() * 2) + "s");
    container.appendChild(d);
  }
}

// ============================================
// WIND LINES ANIMATION
// ============================================
function spawnWindLines(windKmh) {
  const container = $("windLines");
  container.innerHTML = "";
  const count = Math.min(Math.round(windKmh / 10), 8);
  for (let i = 0; i < count; i++) {
    const l = document.createElement("div");
    l.className = "wl";
    l.style.top    = (10 + Math.random() * 80) + "%";
    l.style.left   = (Math.random() * 60) + "%";
    l.style.width  = (20 + Math.random() * 30) + "px";
    l.style.setProperty("--wdur",  (0.9 + Math.random() * 0.8) + "s");
    l.style.setProperty("--wdel",  (Math.random() * 1.2) + "s");
    container.appendChild(l);
  }
}

// ============================================
// HOURLY FORECAST
// ============================================
function buildHourly(list) {
  const el   = $("hourlyScroll");
  el.innerHTML = "";
  list.slice(0, 8).forEach(item => {
    const t    = new Date(item.dt_txt);
    const time = t.toLocaleTimeString("en-US", { hour:"2-digit", minute:"2-digit", hour12:true });
    const icon = item.weather[0].icon;
    const temp = Math.round(item.main.temp);
    el.innerHTML += `
      <div class="hour-card">
        <div class="hour-time">${time}</div>
        <img class="hour-icon" src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="">
        <div class="hour-temp">${temp}°</div>
      </div>`;
  });
}

// ============================================
// 5-DAY FORECAST
// ============================================
function buildDaily(list) {
  const el   = $("dailyGrid");
  el.innerHTML = "";
  const daily = list.filter(i => i.dt_txt.includes("12:00:00")).slice(0, 5);
  daily.forEach((item, idx) => {
    const d    = new Date(item.dt_txt);
    const day  = d.toLocaleDateString("en-US", { weekday:"short" });
    const icon = item.weather[0].icon;
    const desc = item.weather[0].description;
    const hi   = Math.round(item.main.temp_max);
    const lo   = Math.round(item.main.temp_min);
    const card = document.createElement("div");
    card.className = "day-card";
    card.style.animationDelay = idx * 0.08 + "s";
    card.innerHTML = `
      <div class="day-name">${day}</div>
      <img class="day-icon" src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="">
      <div class="day-desc">${desc}</div>
      <div class="day-hi">${hi}°</div>
      <div class="day-lo">${lo}°</div>`;
    el.appendChild(card);
  });
}

// ============================================
// HELPERS
// ============================================
function getDateStr() {
  return new Date().toLocaleDateString("en-US", {
    weekday:"long", year:"numeric", month:"long", day:"numeric"
  });
}

function fmtTime(date) {
  return date.toLocaleTimeString("en-US", { hour:"2-digit", minute:"2-digit", hour12:true });
}

function degToDir(deg) {
  const dirs = ["N","NE","E","SE","S","SW","W","NW"];
  return dirs[Math.round(deg / 45) % 8];
}

function showLoader() {
  loaderEl.classList.add("active");
  weatherContent.classList.remove("visible");
}
function hideLoader() { loaderEl.classList.remove("active"); }
function showError(msg) { errorMsg.textContent = msg; }
function clearError()   { errorMsg.textContent = ""; }

// ============================================
// LOAD DEFAULT CITY ON START
// ============================================
fetchByCity("Delhi");