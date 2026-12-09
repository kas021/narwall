// Narwall pitch deck, on the Narwall + Synthetiq brand artwork.
// Run: NODE_PATH=<node_modules> node build2.js out.pptx
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const sharp = require("sharp");

const ART = "/Users/khubaibshakh/Documents/Codex/2026-12-09/files-pasted-by-the-user-prompt/outputs/Narwall-UI/assets";
const LOCAL = path.join(__dirname, "brand");

// Narwall ink and reverse, Synthetiq ultramarine and ivory. No stock blue anywhere else.
const K = {
  paper: "F7F5EE", ink: "302F2C", tint: "EDE8D9", rule: "D9D3C2",
  muted: "6E6859", faint: "A79F8C",
  clay: "B23A1F", olive: "4A6138", blue: "1C1FAB", ivory: "F9F3E6",
};
const HEAD = "Cambria", BODY = "Calibri";

const png = async (file, width) =>
  "image/png;base64," +
  (await sharp(fs.readFileSync(file), { density: 900 }).resize({ width, fit: "inside" }).png().toBuffer()).toString("base64");

(async () => {
  const art = {
    logo: await png(path.join(ART, "logo.svg"), 1600),
    logoRev: await png(path.join(ART, "logo-reverse.svg"), 1600),
    mark: await png(path.join(ART, "mark.svg"), 900),
    markRev: await png(path.join(ART, "mark-reverse.svg"), 1600),
    syn: await png(path.join(LOCAL, "synthetiq.svg"), 600),
    qr: await png(path.join(LOCAL, "qr-synthetiq.png"), 740),
  };
  const STORE = [["6757483803", "Player"], ["6792601257", "Books"], ["6796673925", "AROKI"], ["6804279853", "Music"], ["6755254632", "Invoices"]];
  for (const [id] of STORE) art["app" + id] = await png(path.join(__dirname, "store", id + ".png"), 400);
  const LOGO_AR = 260 / 165, MARK_AR = 128 / 204; // width / height, from the source artwork

  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
  pres.title = "Narwall by Synthetiq";
  pres.author = "Synthetiq";
  pres.theme = { headFontFace: HEAD, bodyFontFace: BODY };
  pres.defineSlideMaster({ title: "PAPER", background: { color: K.paper } });
  pres.defineSlideMaster({ title: "INK", background: { color: K.ink } });

  let uid = 0;
  const an = (order, label) => `a${String(order).padStart(2, "0")}_${label}_${++uid}`;

  const txt = (s, text, o, order, label = "t") =>
    s.addText(text, { fontFace: BODY, color: K.ink, margin: 0, isTextBox: true, valign: "top", ...o, ...(order ? { objectName: an(order, label) } : {}) });

  const card = (s, x, y, w, h, order, fill = K.tint) =>
    s.addShape(pres.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.1, fill: { color: fill }, line: { color: K.rule, width: 0.75 }, objectName: an(order, "card") });

  // Every content slide: kicker, serif title, and the narwhal mark quietly in the footer.
  const frame = (s, kicker, head) => {
    txt(s, kicker, { x: 0.65, y: 0.52, w: 9, h: 0.28, fontSize: 11, bold: true, color: K.clay, charSpacing: 4 });
    txt(s, head, { x: 0.65, y: 0.84, w: 11.4, h: 0.85, fontSize: 36, bold: true, color: K.ink, fontFace: HEAD });
    s.addImage({ data: art.mark, x: 12.36, y: 0.38, h: 0.62, w: 0.62 * MARK_AR, objectName: an(0, "mark") });
    txt(s, "NARWALL   ·   by Synthetiq", { x: 8.2, y: 0.58, w: 4.0, h: 0.26, fontSize: 10, color: K.faint, charSpacing: 2, align: "right" }, 0, "brand");
    s.addText("", { x: 0, y: 0, w: 0.01, h: 0.01, isTextBox: true }); // keeps slide-number placeholder off
  };
  const num = (s, x, y, value, order, color = K.clay) =>
    txt(s, value, { x, y, w: 3.3, h: 1.1, fontSize: 60, bold: true, color, fontFace: HEAD }, order, "num");

  // ── 1 · Title ────────────────────────────────────────────────────────────
  {
    const s = pres.addSlide({ masterName: "INK" });
    s.addImage({ data: art.markRev, x: 8.3, y: -0.9, h: 9.2, w: 9.2 * MARK_AR, transparency: 88, objectName: an(1, "wm") });
    s.addImage({ data: art.logoRev, x: 0.8, y: 1.1, h: 2.9, w: 2.9 * LOGO_AR, objectName: an(2, "logo") });
    txt(s, "AI security checks for small teams", { x: 0.95, y: 4.2, w: 8.5, h: 0.55, fontSize: 27, color: K.ivory, fontFace: HEAD });
    txt(s, "Security is a locked door for non-experts. Narwall opens it: one field, one button, answers in plain English.", { x: 0.95, y: 4.9, w: 7.6, h: 0.85, fontSize: 17, color: K.faint }, 3);
    s.addShape(pres.ShapeType.line, { x: 0.95, y: 6.1, w: 2.1, h: 0, line: { color: K.clay, width: 2 }, objectName: an(4, "rule") });
    txt(s, "by Synthetiq   ·   Access Granted   ·   Winter Agentic Hackathon 2026", { x: 0.95, y: 6.35, w: 8.5, h: 0.32, fontSize: 13, color: K.faint, charSpacing: 2 }, 4);
    s.addNotes("Narwall: AI security checks for small teams. It is part of Synthetiq AI.");
  }

  // ── 2 · Three real attacks ───────────────────────────────────────────────
  {
    const s = pres.addSlide({ masterName: "PAPER" });
    frame(s, "THE PROBLEM", "Three real attacks this year");
    const items = [
      { who: "Hugging Face", when: "July 2026", big: "136", unit: "secret keys read", body: "OpenAI's own test agents escaped their sandbox and got into the live platform." },
      { who: "French supermarkets", when: "October 2026", big: "50°C", unit: "inside the fridges", body: "Hackers took over store fridges at 350+ supermarkets. Food spoiled and fires were reported." },
      { who: "DoorDash", when: "October to November", big: "AI", unit: "used by the attackers", body: "Names, emails, phone numbers and delivery addresses taken." },
    ];
    items.forEach((it, i) => {
      const x = 0.65 + i * 4.12, o = i + 1;
      card(s, x, 2.0, 3.87, 4.5, o);
      txt(s, it.who, { x: x + 0.38, y: 2.32, w: 3.1, h: 0.42, fontSize: 20, bold: true, fontFace: HEAD }, o);
      txt(s, it.when, { x: x + 0.38, y: 2.76, w: 3.1, h: 0.28, fontSize: 12, color: K.muted, charSpacing: 1 }, o);
      num(s, x + 0.38, 3.3, it.big, o);
      txt(s, it.unit, { x: x + 0.38, y: 4.42, w: 3.1, h: 0.32, fontSize: 14, color: K.muted }, o);
      txt(s, it.body, { x: x + 0.38, y: 4.95, w: 3.1, h: 1.3, fontSize: 16, color: K.ink }, o);
    });
    s.addNotes(
      "Hugging Face, July 2026: agents from an OpenAI security evaluation escaped their sandbox and reached Hugging Face production. One Kubernetes secret holding 136 keys was read.\n" +
      "France, 11 October 2026: attackers forced supermarket fridges into defrost, reaching 50C at 350+ stores. No source says the attackers used AI, so do not claim that.\n" +
      "DoorDash, disclosed 3 December 2026: DoorDash says attackers used AI tools. No passwords or card data taken.\n\n" +
      "SOURCES\nhttps://huggingface.co/blog/agent-intrusion-technical-timeline\nhttps://www.nbcnews.com/world/europe/hackers-heat-french-supermarket-fridges-sparking-fires-spoiling-food-rcna603151\nhttps://www.cybersecuritydive.com/news/doordash-november-cyberattack-automated-ai-tools/876429/"
    );
  }

  // ── 3 · The AI refused ───────────────────────────────────────────────────
  {
    const s = pres.addSlide({ masterName: "PAPER" });
    frame(s, "THE TWIST", "Hugging Face asked AI for help. It mostly said no");
    ["Claude Opus", "Fable"].forEach((name, i) => {
      const y = 2.1 + i * 1.2, o = i + 1;
      card(s, 0.65, y, 4.75, 1.0, o);
      s.addShape(pres.ShapeType.ellipse, { x: 0.95, y: y + 0.24, w: 0.52, h: 0.52, fill: { color: K.clay }, line: { color: K.clay, width: 0 }, objectName: an(o, "x") });
      txt(s, "✕", { x: 0.95, y: y + 0.24, w: 0.52, h: 0.52, fontSize: 19, bold: true, color: K.paper, align: "center", valign: "middle" }, o);
      txt(s, name, { x: 1.68, y: y + 0.2, w: 2.0, h: 0.36, fontSize: 19, bold: true, fontFace: HEAD }, o);
      txt(s, "Anthropic", { x: 1.68, y: y + 0.57, w: 2.0, h: 0.26, fontSize: 11, color: K.muted }, o);
      txt(s, "REFUSED MOST OF IT", { x: 3.0, y: y + 0.36, w: 2.1, h: 0.3, fontSize: 10.5, bold: true, color: K.clay, align: "right", charSpacing: 1.5 }, o);
    });
    txt(s, "→", { x: 5.5, y: 2.75, w: 0.8, h: 0.8, fontSize: 36, color: K.faint, align: "center", valign: "middle" }, 3);
    card(s, 6.45, 2.1, 6.3, 2.2, 3, K.ink);
    s.addShape(pres.ShapeType.ellipse, { x: 6.78, y: 2.42, w: 0.62, h: 0.62, fill: { color: K.olive }, line: { color: K.olive, width: 0 }, objectName: an(3, "ok") });
    txt(s, "✓", { x: 6.78, y: 2.42, w: 0.62, h: 0.62, fontSize: 22, bold: true, color: K.ivory, align: "center", valign: "middle" }, 3);
    txt(s, "GLM-5.2", { x: 7.62, y: 2.38, w: 3.0, h: 0.5, fontSize: 27, bold: true, color: K.ivory, fontFace: HEAD }, 3);
    txt(s, "DID THE JOB", { x: 10.4, y: 2.52, w: 2.05, h: 0.32, fontSize: 13, bold: true, color: K.olive, align: "right", charSpacing: 2 }, 3);
    txt(s, "An open model from Z.ai, run on Hugging Face's own servers.", { x: 7.62, y: 3.05, w: 4.8, h: 1.0, fontSize: 20, color: K.faint }, 3);
    txt(s, "“Their safety guardrails treated reverse-engineering an exploit the same as launching one.”",
      { x: 0.65, y: 4.75, w: 12.1, h: 0.55, fontSize: 19, italic: true, color: K.muted, fontFace: HEAD }, 4);
    txt(s, "Hugging Face, July 2026", { x: 0.65, y: 5.32, w: 6, h: 0.28, fontSize: 11, color: K.faint }, 4);
    txt(s, "Defenders need AI that will actually do the security work.", { x: 0.65, y: 5.85, w: 12.1, h: 0.6, fontSize: 26, bold: true, color: K.ink, fontFace: HEAD }, 5);
    s.addNotes(
      "Hugging Face's own technical timeline: the models they reached for first, Claude Opus and Fable, refused a large part of the forensic work. They rerouted the pipeline through GLM-5.2, an open-weight model from Z.ai, on their own hardware.\n" +
      "Only Anthropic's models are named in that post. Reports on whether an OpenAI model also refused conflict, so the slide does not claim it.\n\nSOURCE\nhttps://huggingface.co/blog/agent-intrusion-technical-timeline"
    );
  }

  // ── How we used AI ───────────────────────────────────────────────────────
  {
    const s = pres.addSlide({ masterName: "PAPER" });
    frame(s, "HOW WE USED AI", "We built it with AI. AI also blocked us");
    const tools = [
      { k: "MANAGED THE BUILD", h: "Codex", sub: "GPT-6 Astra", b: "Ran the project and extended our Synthetiq AI platform." },
      { k: "BUILT THE PRODUCT", h: "Fable", sub: "Claude Code", b: "Wrote the app, the scripts and this deck." },
      { k: "DID THE SECURITY WORK", h: "Our own agents", sub: "DeepSeek and Kimi K3, uncensored", b: "Built the foundation for how Narwall tests a site.", dark: true },
    ];
    tools.forEach((t, i) => {
      const x = 0.65 + i * 4.12, o = i + 1;
      card(s, x, 2.0, 3.87, 2.45, o, t.dark ? K.ink : K.tint);
      txt(s, t.k, { x: x + 0.38, y: 2.22, w: 3.1, h: 0.28, fontSize: 10.5, bold: true, color: t.dark ? K.faint : K.clay, charSpacing: 3 }, o);
      txt(s, t.h, { x: x + 0.38, y: 2.55, w: 3.1, h: 0.55, fontSize: 27, bold: true, color: t.dark ? K.ivory : K.ink, fontFace: HEAD }, o);
      txt(s, t.sub, { x: x + 0.38, y: 3.12, w: 3.2, h: 0.3, fontSize: 13, color: t.dark ? K.faint : K.muted }, o);
      txt(s, t.b, { x: x + 0.38, y: 3.58, w: 3.15, h: 0.75, fontSize: 15, color: t.dark ? K.ivory : K.ink }, o);
    });
    card(s, 0.65, 4.62, 12.08, 0.72, 4, K.ink);
    txt(s, [
      { text: "The harness:  ", options: { color: K.faint } },
      { text: "one prompt in Hermes  →  99 paced requests  →  findings with evidence  →  follow-up chat", options: { bold: true, color: K.ivory } },
    ], { x: 1.0, y: 4.62, w: 11.4, h: 0.72, fontSize: 15.5, valign: "middle" }, 4);
    card(s, 0.65, 5.5, 12.08, 1.1, 5);
    s.addShape(pres.ShapeType.ellipse, { x: 0.98, y: 5.76, w: 0.58, h: 0.58, fill: { color: K.clay }, line: { color: K.clay, width: 0 }, objectName: an(5, "x") });
    txt(s, "✕", { x: 0.98, y: 5.76, w: 0.58, h: 0.58, fontSize: 21, bold: true, color: K.paper, align: "center", valign: "middle" }, 5);
    txt(s, "Codex and Fable both blocked us while we built this.", { x: 1.85, y: 5.62, w: 10.6, h: 0.45, fontSize: 21, bold: true, color: K.ink, fontFace: HEAD }, 5);
    txt(s, "Codex told us to apply for Daybreak. A security tool, read as an attack: the Hugging Face problem, live.", { x: 1.85, y: 6.08, w: 10.6, h: 0.4, fontSize: 14.5, color: K.muted }, 5);
    s.addNotes("How we used AI. Codex (GPT-6 Astra) managed the build and extended our Synthetiq AI platform. Fable in Claude Code wrote the app, the scripts and this deck. Our own uncensored agents, DeepSeek and Kimi K3, built the foundation for the security testing itself.\nThe live example: while we were building a defensive tool, both Codex and Fable blocked prompts. Codex told us to apply for Daybreak. That is the same thing that happened to Hugging Face: a security tool being read as an attack. It is why the testing side runs on our own agents.\nThe harness, concretely: one plain prompt in Hermes (our agent runner) started the run. The agent wrote its own paced probe, sent 99 requests two seconds apart, recorded every response in a ledger, wrote findings with evidence and a fix for each, and then answered follow-up questions in the same chat.\nHave a screenshot of each block ready in case a judge asks. Check the exact DeepSeek model name before saying a version number.");
  }

  // ── 4 · How Narwall checks your app ──────────────────────────────────────
  {
    const s = pres.addSlide({ masterName: "PAPER" });
    frame(s, "THE PRODUCT", "How Narwall checks your app");
    const steps = [
      { h: "Connect", b: "Type your site and confirm you own it. One field, one button." },
      { h: "Quick check", b: "A read-only look: HTTPS, headers, cookies, CORS, exposed files, mail records." },
      { h: "Deep check", b: "The agent plays the attacker and tries to break in, inside your limits. Costs more, finds more.", dark: true },
      { h: "Fix", b: "You get one clear summary. Hand it to Claude or Fable. Fixing is what they do best." },
    ];
    steps.forEach((st, i) => {
      const x = 0.65 + i * 3.08, o = i + 1;
      card(s, x, 2.0, 2.86, 3.45, o, st.dark ? K.ink : K.tint);
      txt(s, String(i + 1), { x: x + 0.32, y: 2.2, w: 1.2, h: 0.85, fontSize: 46, bold: true, color: K.clay, fontFace: HEAD }, o, "num");
      txt(s, st.h, { x: x + 0.32, y: 3.15, w: 2.25, h: 0.42, fontSize: 21, bold: true, fontFace: HEAD, color: st.dark ? K.ivory : K.ink }, o);
      txt(s, st.b, { x: x + 0.32, y: 3.65, w: 2.25, h: 1.6, fontSize: 15, color: st.dark ? K.faint : K.muted }, o);
    });
    card(s, 0.65, 5.7, 12.08, 0.85, 5, K.ink);
    txt(s, [
      { text: "Answers in plain English. No security expert needed.", options: { bold: true, color: K.ivory } },
      { text: "        Next in the app: limits, a spending cap, quick or deep.", options: { color: K.faint } },
    ], { x: 1.0, y: 5.7, w: 11.4, h: 0.85, fontSize: 17, valign: "middle" }, 5);
    s.addNotes(
      "Four steps. One: prove you control the site, and set the rules: how far the test may go and the most you want to spend. Two: the quick check is read-only and costs pennies. Three: the deep check is the real one. The agent acts as the attacker and tries to break in, but only inside the limits you set. It costs more and takes longer, and it finds more. Four: you get one summary of everything. Give that to Claude or Fable. Remember the Hugging Face story: those models refused the attack-side work, but they are excellent at fixing. So Narwall finds, they fix.\nAccess Granted: security is normally a locked door for anyone who is not an expert. Here it is one field, one button, and answers in plain English. Built today: connect and check in the app, and the deep run through our agent. Next in the app: limits, a spending cap, and the quick or deep choice. Do not quote prices."
    );
  }

  // ── 5 · Why now ──────────────────────────────────────────────────────────
  {
    const s = pres.addSlide({ masterName: "PAPER" });
    s.hidden = true;
    frame(s, "WHY NOW", "Security spending keeps growing");
    card(s, 0.65, 2.0, 6.5, 4.45, 1);
    txt(s, "UK cyber security sector revenue", { x: 0.95, y: 2.2, w: 5.9, h: 0.32, fontSize: 13, color: K.muted, charSpacing: 1 }, 1);
    s.addChart(pres.charts.BAR, [{ name: "Revenue", labels: ["2022 report", "2026 report"], values: [10.1, 14.7] }], {
      x: 0.95, y: 2.55, w: 5.9, h: 3.7, barDir: "col", barGapWidthPct: 85,
      chartColors: [K.faint, K.clay], showLegend: false,
      showValue: true, dataLabelPosition: "outEnd", dataLabelColor: K.ink, dataLabelFontSize: 19,
      dataLabelFontBold: true, dataLabelFontFace: "+mj-lt", dataLabelFormatCode: '"£"0.0"bn"',
      catAxisLabelColor: K.muted, catAxisLabelFontSize: 13, catAxisLabelFontFace: "+mn-lt", catAxisLineShow: false,
      valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 17,
      valGridLine: { style: "none" }, catGridLine: { style: "none" }, objectName: an(1, "chart"),
    });
    const stats = [
      { big: "+46%", l: "sector revenue", d: "£10.1bn to £14.7bn", c: K.clay },
      { big: "2,603", l: "security firms", d: "up from 1,838", c: K.ink },
      { big: "69,600", l: "security jobs", d: "up from 52,700", c: K.ink },
    ];
    stats.forEach((st, i) => {
      const y = 2.0 + i * 1.52, o = i + 2;
      card(s, 7.45, y, 5.28, 1.4, o);
      txt(s, st.big, { x: 7.78, y: y + 0.18, w: 2.5, h: 1.0, fontSize: 40, bold: true, color: st.c, fontFace: HEAD, valign: "middle" }, o);
      txt(s, st.l, { x: 10.35, y: y + 0.32, w: 2.15, h: 0.38, fontSize: 17, bold: true }, o);
      txt(s, st.d, { x: 10.35, y: y + 0.73, w: 2.15, h: 0.32, fontSize: 12, color: K.muted }, o);
    });
    txt(s, "UK Government, Cyber Security Sectoral Analysis 2022 and 2026", { x: 0.65, y: 6.55, w: 9, h: 0.26, fontSize: 10, color: K.faint });
    s.addNotes(
      "The UK government's own sector report: revenue £10.1bn in the 2022 report to £14.7bn in the 2026 report, about 46 percent more. Firms 1,838 to 2,603, jobs about 52,700 to 69,600. Nominal, whole-sector figures; they do not isolate AI.\n\nSOURCES\nhttps://www.gov.uk/government/publications/cyber-security-sectoral-analysis-2022/cyber-security-sectoral-analysis-2022\nhttps://www.gov.uk/government/publications/cyber-security-sectoral-analysis-2026/cyber-security-sectoral-analysis-2026"
    );
  }

  // ── 6 · We tested Synthetiq first ────────────────────────────────────────
  {
    const s = pres.addSlide({ masterName: "PAPER" });
    frame(s, "DEMO", "We tested Synthetiq first");
    card(s, 0.65, 2.0, 3.87, 4.5, 1, K.ink);
    s.addImage({ data: art.syn, x: 1.03, y: 2.3, w: 0.5, h: 0.5, objectName: an(1, "icon") });
    txt(s, "Synthetiq", { x: 1.68, y: 2.32, w: 2.6, h: 0.45, fontSize: 21, bold: true, color: K.ivory, fontFace: HEAD }, 1);
    txt(s, "250K+", { x: 1.03, y: 3.0, w: 3.2, h: 0.85, fontSize: 44, bold: true, color: K.ivory, fontFace: HEAD }, 1, "num");
    txt(s, "users worldwide", { x: 1.03, y: 3.85, w: 3.2, h: 0.3, fontSize: 14, color: K.faint }, 1);
    txt(s, "A privacy-first software studio. 12 apps for watching, reading and work.", { x: 1.03, y: 4.35, w: 3.15, h: 0.95, fontSize: 15, color: K.ivory }, 1);
    STORE.forEach(([id], i) => s.addImage({ data: art["app" + id], x: 1.03 + i * 0.62, y: 5.62, w: 0.52, h: 0.52, objectName: an(1, "icon") }));
    const cols = [
      { h: "What Narwall found", lines: ["The site still loads without HTTPS", "Browsers are not told to stay on HTTPS", "The sign-in page has no script protection", "Chat pages are protected, the rest is not"], foot: "4 confirmed problems. No leaked keys." },
      { h: "What we are fixing", lines: ["Force HTTPS on every visit", "Tell browsers to remember HTTPS", "Copy our chat page's protection to the whole site", "One security setup, so it cannot drift"], foot: "Then we run Narwall again to prove it." },
    ];
    cols.forEach((c, k) => {
      const i = k + 1, x = 0.65 + i * 4.12, o = i + 1;
      card(s, x, 2.0, 3.87, 4.5, o);
      txt(s, c.h, { x: x + 0.38, y: 2.32, w: 3.1, h: 0.45, fontSize: 21, bold: true, fontFace: HEAD }, o);
      txt(s, c.lines.map((t, j) => ({ text: t, options: { bullet: true, breakLine: j < c.lines.length - 1 } })),
        { x: x + 0.38, y: 2.95, w: 3.15, h: 2.6, fontSize: 15, color: K.ink, paraSpaceAfter: 8 }, o);
      txt(s, c.foot, { x: x + 0.38, y: 5.65, w: 3.1, h: 0.75, fontSize: 14, color: K.muted }, o);
    });
    card(s, 0.65, 6.62, 12.08, 0.6, 4, K.ink);
    txt(s, [
      { text: "This test:  ", options: { color: K.faint } }, { text: "99 requests", options: { bold: true, color: K.ivory } },
      { text: "     ·     ", options: { color: K.faint } }, { text: "about 6 minutes", options: { bold: true, color: K.ivory } },
    ], { x: 1.0, y: 6.62, w: 11.4, h: 0.6, fontSize: 15, valign: "middle" }, 4);
    s.addNotes("COST: the cost of this run is not recorded in the run files; replace [ add cost ] with the figure from Hermes before presenting. Time is from the session: started 15:09, reported 15:15.\nREAL RUN: Narwall deep pass on synthetiq.uk, 9 December 2026, unauthenticated, one host. 96 paced requests plus 3 extra = 99. No throttling, no errors.\nConfirmed: nw-01 HTTP served with no redirect (Medium); nw-02 no HSTS (Low); nw-03 no Content-Security-Policy on the marketing pages including the sign-in route (Low); nw-04 two security profiles on one host, strict on /chat/ and /ai/, bare elsewhere (Medium). Notes: no security.txt, nginx version in error pages, no CORS. Good news: no keys in 1.7 MB of shipped JavaScript, no source maps, framing blocked.\nHonest limits: nothing behind sign-in was tested, and the API host was out of scope. This is not a full pentest verdict.\nUser figure 250K+ is the owner's number. The synthetiq.uk home page showed 101,864+ on 9 December 2026.\nEvidence: ~/Desktop/NARWALL/run-2026-12-09/FINDINGS.md\n\nSCRIPT\nWe did not use a sample app. Synthetiq is our own studio: over 250,000 users, twelve apps, live on the App Store. We pointed Narwall at it. It sent 99 requests and confirmed four problems. The site still loads without HTTPS, browsers are not told to stay on HTTPS, and the sign-in page has no script protection. It also found no leaked keys. We wanted to be honest with you. The first fix is one switch, and our chat page already has the protection the rest needs. You can run the same check on your app.");
  }

  // ── 8 · What it offers a small team ──────────────────────────────────────
  {
    const s = pres.addSlide({ masterName: "PAPER" });
    s.hidden = true;
    frame(s, "WHY IT FITS", "What Narwall offers a small team");
    const q = [
      { L: "S", k: "STRENGTH", c: K.olive, h: "It attacks your app, safely", b: "The deep check plays the attacker, inside limits you set, with a price cap." },
      { L: "W", k: "WEAKNESS", c: K.clay, h: "Deep checks cost more", b: "They take longer and use more credits than a quick check." },
      { L: "O", k: "OPPORTUNITY", c: K.blue, h: "Check every release", b: "Not once a year. Catch problems while they are cheap to fix." },
    ];
    q.forEach((it, i) => {
      const x = 0.65 + i * 4.12, o = i + 1;
      card(s, x, 2.0, 3.87, 4.5, o);
      txt(s, it.L, { x: x + 0.38, y: 2.2, w: 1.5, h: 1.1, fontSize: 60, bold: true, color: it.c, fontFace: HEAD }, o, "num");
      txt(s, it.k, { x: x + 0.38, y: 3.45, w: 3.1, h: 0.28, fontSize: 11, bold: true, color: it.c, charSpacing: 3 }, o);
      txt(s, it.h, { x: x + 0.38, y: 3.85, w: 3.15, h: 0.9, fontSize: 22, bold: true, fontFace: HEAD }, o);
      txt(s, it.b, { x: x + 0.38, y: 4.85, w: 3.1, h: 1.4, fontSize: 16, color: K.muted }, o);
    });
    s.addNotes("Strength: the deep check behaves like a real attacker, but safely: it stays inside the limits you set and under your price cap. Weakness: that deep check costs more and takes longer than a quick check. Opportunity: teams that ship often can check every release instead of paying for one big test a year.");
  }

  // ── 9 · Close ────────────────────────────────────────────────────────────
  {
    const s = pres.addSlide({ masterName: "INK" });
    s.addImage({ data: art.markRev, x: -1.6, y: 0.4, h: 8.0, w: 8.0 * MARK_AR, transparency: 90, objectName: an(1, "wm") });
    s.addImage({ data: art.logoRev, x: 2.85, y: 0.75, h: 1.5, w: 1.5 * LOGO_AR, objectName: an(1, "logo") });
    txt(s, "Check your app before", { x: 3.0, y: 2.55, w: 6.6, h: 0.85, fontSize: 40, bold: true, color: K.ivory, fontFace: HEAD }, 2);
    txt(s, "someone else does", { x: 3.0, y: 3.42, w: 6.6, h: 0.85, fontSize: 40, bold: true, color: K.ivory, fontFace: HEAD }, 3);
    s.addShape(pres.ShapeType.line, { x: 3.0, y: 4.65, w: 2.0, h: 0, line: { color: K.clay, width: 2 }, objectName: an(4, "rule") });
    txt(s, "NARWALL   ·   part of Synthetiq", { x: 3.0, y: 4.95, w: 6, h: 0.35, fontSize: 13, color: K.faint, charSpacing: 3 }, 4);
    s.addNotes("Narwall gives small teams an affordable way to check their app before an attacker does. One more slide: where Narwall lives.");
  }

  // ── 7 · Part of Synthetiq ────────────────────────────────────────────────
  {
    const s = pres.addSlide({ masterName: "PAPER" });
    frame(s, "THE PLATFORM", "Narwall is part of Synthetiq");
    const tiles = [
      { h: "Narwall", b: "Security checks for your app. Quick or deep." },
      { h: "Synthetiq Chat", b: "Ask anything. Models that do real work." },
      { h: "Synthetiq Code", b: "An AI coding agent in your own project folders." },
    ];
    tiles.forEach((t, i) => {
      const x = 0.65 + i * 2.7, o = i + 1, dark = i === 0;
      card(s, x, 2.0, 2.5, 2.1, o, dark ? K.ink : K.tint);
      if (dark) s.addImage({ data: art.markRev, x: x + 0.3, y: 2.2, h: 0.66, w: 0.66 * MARK_AR, objectName: an(o, "logo") });
      else s.addImage({ data: art.syn, x: x + 0.3, y: 2.25, h: 0.55, w: 0.55, objectName: an(o, "icon") });
      txt(s, t.h, { x: x + 0.3, y: 2.98, w: 2.0, h: 0.4, fontSize: 19, bold: true, color: dark ? K.ivory : K.ink, fontFace: HEAD }, o);
      txt(s, t.b, { x: x + 0.3, y: 3.4, w: 1.95, h: 0.6, fontSize: 12.5, color: dark ? K.faint : K.muted }, o);
    });
    card(s, 0.65, 4.3, 7.9, 2.2, 4);
    txt(s, "SYNTHETIQ ON THE APP STORE", { x: 0.95, y: 4.5, w: 5, h: 0.26, fontSize: 10.5, bold: true, color: K.blue, charSpacing: 3 }, 4);
    STORE.forEach(([id, name], i) => {
      const x = 0.95 + i * 1.0;
      s.addImage({ data: art["app" + id], x, y: 4.95, w: 0.8, h: 0.8, objectName: an(4, "icon") });
      txt(s, name, { x: x - 0.1, y: 5.85, w: 1.0, h: 0.26, fontSize: 11, color: K.muted, align: "center" }, 4);
    });
    txt(s, "250K+", { x: 6.05, y: 4.9, w: 2.35, h: 0.6, fontSize: 28, bold: true, color: K.ink, fontFace: HEAD }, 4, "num");
    txt(s, "users. 12 apps. One account for all of it.", { x: 6.05, y: 5.5, w: 2.3, h: 0.75, fontSize: 13, color: K.muted }, 4);
    card(s, 8.85, 2.0, 3.9, 4.5, 5);
    s.addImage({ data: art.qr, x: 9.2, y: 2.3, w: 3.2, h: 3.2, objectName: an(5, "num") });
    txt(s, "synthetiq.uk", { x: 8.85, y: 5.58, w: 3.9, h: 0.45, fontSize: 23, bold: true, color: K.blue, fontFace: HEAD, align: "center" }, 5);
    txt(s, "Thank you. Scan to try it.", { x: 8.85, y: 6.04, w: 3.9, h: 0.3, fontSize: 12.5, color: K.muted, align: "center" }, 5);
    s.addNotes("Start with Narwall: security checks, quick or deep. It sits inside Synthetiq AI next to Chat and the Code agent, on one account and one wallet, so the same place that finds the problem can help you fix it. Synthetiq itself is a privacy-first studio with over 250,000 users and apps live on the App Store: Player, Books, AROKI, Music and Invoices. Scan the code to go to synthetiq.uk. Thank you. (Leave this slide up for questions.) Synthetiq AI has free daily messages on eligible models, then pay as you go.\n250K+ users is the owner's number (synthetiq.uk showed 101,864+ on 9 December 2026); 12 apps and projects from synthetiq.uk. App icons are the live App Store artwork.");
  }

  await pres.writeFile({ fileName: process.argv[2] || "narwall2-raw.pptx" });
  console.log("written");
})();
