/* Puts the words from content.js on the page. You should not need to edit this file. */
{
const $ = s => document.querySelector(s), all = s => document.querySelectorAll(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const wa = t => "https://wa.me/" + SITE.whatsapp + (t ? "?text=" + encodeURIComponent(t) : "");
const mail = (s, t) => "mailto:" + SITE.email + (s ? "?subject=" + encodeURIComponent(s) + "&body=" + encodeURIComponent(t) : "");

all("[data-wa]").forEach(a => { a.href = wa(); const t = a.querySelector("span"); if (t) t.textContent = SITE.whatsappShown; });
all("[data-mail]").forEach(a => { a.href = mail(); const t = a.querySelector("span"); if (t) t.textContent = SITE.email; });
all("[data-li]").forEach(a => { a.href = SITE.linkedin; });

if ($("#tools-list")) $("#tools-list").innerHTML = SITE.tools.map(t => `<li>${esc(t)}</li>`).join("");

/* Small pictures drawn from squares, like the A in the logo. # is white, o is cyan. */
const pix = rows => { const w = rows[0].length, h = rows.length; let r = "";
  rows.forEach((l, y) => [...l].forEach((ch, x) => { if (ch !== ".") r += `<rect x="${x + .06}" y="${y + .06}" width=".88" height=".88" class="${ch === "o" ? "px-c" : "px"}"/>`; }));
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${r}</svg>`; };
const ICONS = {
  cube: ["...###...",".##...##.","#..###..#","###...###","#..###..#","#...o...#","#...o...#",".##.o.##.","...###..."],
  flask: ["..#####..","...#.#...","...#.#...","...#.#...","..#...#..",".#.....#.",".#ooooo#.","#ooooooo#","#########"],
  arm: ["...####..","..##..##.","..#....o.",".##....#.",".#....#.#","##.......","##.......","#####....","#####...."],
  eye: ["#########","#.......#","#..###..#","#.#.o.#.#","#.#ooo#.#","#.#.o.#.#","#..###..#","#.......#","#########"],
  chip: ["..#.#.#..",".#######.","##.....##",".#.ooo.#.","##.ooo.##",".#.ooo.#.","##.....##",".#######.","..#.#.#.."],
  page: ["######...","#....##..","#....###.","#.oo...#.","#......#.","#.####.#.","#.####.#.","#......#.","########."]
};
const LETTERS = { A:[".###.","#...#","#...#","#####","#...#","#...#","#...#"], B:["####.","#...#","#...#","####.","#...#","#...#","####."], C:[".####","#....","#....","#....","#....","#....",".####"], D:["####.","#...#","#...#","#...#","#...#","#...#","####."], E:["#####","#....","#....","####.","#....","#....","#####"], F:["#####","#....","#....","####.","#....","#....","#...."], G:[".####","#....","#....","#..##","#...#","#...#",".####"], H:["#...#","#...#","#...#","#####","#...#","#...#","#...#"], J:["..###","....#","....#","....#","#...#","#...#",".###."], K:["#...#","#..#.","#.#..","##...","#.#..","#..#.","#...#"], L:["#....","#....","#....","#....","#....","#....","#####"], M:["#...#","##.##","#.#.#","#...#","#...#","#...#","#...#"], N:["#...#","##..#","#.#.#","#..##","#...#","#...#","#...#"], P:["####.","#...#","#...#","####.","#....","#....","#...."], R:["####.","#...#","#...#","####.","#.#..","#..#.","#...#"], S:[".####","#....","#....",".###.","....#","....#","####."], T:["#####","..#..","..#..","..#..","..#..","..#..","..#.."], O:[".###.","#...#","#...#","#...#","#...#","#...#",".###."] };
const initials = n => { const w = n.trim().split(/\s+/), a = LETTERS[w[0][0].toUpperCase()] || LETTERS.A, b = LETTERS[w[w.length-1][0].toUpperCase()] || LETTERS.A;
  return w.length < 2 ? pix(a) : pix(a.map((l, i) => l + "." + b[i].replace(/#/g, "o"))); };

if ($("#services-list")) $("#services-list").innerHTML = SITE.services.map(s =>
  `<li><a href="#start" data-pick="${esc(s.name)}">${pix(ICONS[s.icon] || ICONS.cube)}<h3>${esc(s.name)}</h3><span>${esc(s.text)}</span></a></li>`).join("");

if ($("#team-list")) $("#team-list").innerHTML = SITE.team.map(t =>
  `<li class="col"><div class="panel"><div class="face">${t.photo ? `<img src="${esc(t.photo)}" alt="${esc(t.name)}" loading="lazy">` : initials(t.name)}</div><div><h3>${esc(t.name)}</h3><p>${esc(t.role)}</p></div>${t.about ? `<p class="about">${esc(t.about)}</p>` : ""}</div></li>`).join("");

const card = w => `<article><div class="pic"><img src="${esc(w.photo)}" srcset="${esc(w.small)} ${Math.min(480, w.size)}w${w.small === w.photo ? "" : `,${esc(w.photo)} ${w.size}w`}" sizes="(max-width:940px) 94vw,560px" loading="lazy" style="object-position:${esc(w.focus || "50% 50%")}" alt="${esc(w.alt)}"></div>
  <div><p class="kind">${esc(w.kind)}</p><h3>${esc(w.title)}</h3><p>${esc(w.text)}</p>${w.note ? `<p class="note2">${esc(w.note)}</p>` : ""}</div></article>`;
const solo = w => `<article class="solo"><div class="pic"><img src="${esc(w.photo)}" srcset="${esc(w.small)} 480w,${esc(w.photo)} ${w.size}w" sizes="(max-width:940px) 94vw,600px" loading="lazy" style="object-position:${esc(w.focus || "50% 50%")}" alt="${esc(w.alt)}"></div>
  <div class="tell"><p class="kind">${esc(w.kind)}</p><h3>${esc(w.title)}</h3><p>${esc(w.text)}</p>${w.points ? `<ul>${w.points.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${w.note ? `<p class="note2">${esc(w.note)}</p>` : ""}</div>
  ${w.photo2 ? `<div class="pic two"><img src="${esc(w.photo2)}" srcset="${esc(w.small2)} 480w,${esc(w.photo2)} 820w" sizes="(max-width:940px) 94vw,640px" loading="lazy" alt="${esc(w.alt2)}"></div>` : ""}</article>`;
for (const k of ["prototypes", "research"]) { const box = $(`#${k}-list`), list = SITE[k];
  if (box) { box.innerHTML = list.length === 1 ? solo(list[0]) : list.map(card).join(""); box.hidden = !list.length; } }
if (SITE.prototypes.length) all("[data-proto]").forEach(e => e.hidden = false);
if (SITE.research.length) all("[data-research]").forEach(e => e.hidden = false);

if ($("#ask")) {
  const who = $("#who"), what = $("#what"), more = $("#more");
  what.innerHTML = [...SITE.services.map(s => s.name), "Internship", "Outreach or school visit", "Something else"].map(n => `<option>${esc(n)}</option>`).join("");
  const sync = () => {
    const text = `Hello Axial Robotics,${who.value.trim() ? "\nName: " + who.value.trim() : ""}\nI need: ${what.value}${more.value.trim() ? "\n\n" + more.value.trim() : ""}`;
    $("#send-wa").href = wa(text);
    $("#send-mail").href = mail("Project request: " + what.value, text);
  };
  $("#ask").addEventListener("input", sync);
  $("#ask").addEventListener("submit", e => { e.preventDefault(); $("#send-wa").focus(); });
  all("[data-pick]").forEach(a => a.addEventListener("click", () => { what.value = a.dataset.pick; sync(); }));
  sync();
}
/* Day and night. Starts with the visitor's own phone or computer setting; the button overrides it and is remembered. */
const root = document.documentElement, sys = matchMedia("(prefers-color-scheme: light)"), btn = $("#theme");
const saved = () => { try { return localStorage.getItem("axial-theme"); } catch { return null; } };
const setTheme = t => { root.dataset.bsTheme = t; $("meta[name=theme-color]").content = t === "light" ? "#FFFFFF" : "#07080B";
  if (btn) btn.setAttribute("aria-label", t === "light" ? "Switch to night" : "Switch to day"); dispatchEvent(new Event("axial-theme")); };
setTheme(saved() || (sys.matches ? "light" : "dark"));
sys.addEventListener("change", () => { if (!saved()) setTheme(sys.matches ? "light" : "dark"); });
if (btn) btn.addEventListener("click", () => { const t = root.dataset.bsTheme === "light" ? "dark" : "light"; try { localStorage.setItem("axial-theme", t); } catch {} setTheme(t); });

/* Close the phone menu after a link is tapped */
const menu = $("#menu");
if (menu) menu.addEventListener("click", e => { if (e.target.closest("a") && menu.classList.contains("show")) bootstrap.Collapse.getOrCreateInstance(menu).hide(); });
}
