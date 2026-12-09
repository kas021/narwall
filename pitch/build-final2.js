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
    frame(s, "THE TWIST", "Hugging Face asked AI for help. It said no");
    ["Claude Opus", "Fable"].forEach((name, i) => {
      const y = 2.1 + i * 1.2, o = i + 1;
      card(s, 0.65, y, 4.75, 1.0, o);
      s.addShape(pres.ShapeType.ellipse, { x: 0.95, y: y + 0.24, w: 0.52, h: 0.52, fill: { color: K.clay }, line: { color: K.clay, width: 0 }, objectName: an(o, "x") });
      txt(s, "✕", { x: 0.95, y: y + 0.24, w: 0.52, h: 0.52, fontSize: 19, bold: true, color: K.paper, align: "center", valign: "middle" }, o);
      txt(s, name, { x: 1.68, y: y + 0.2, w: 2.0, h: 0.36, fontSize: 19, bold: true, fontFace: HEAD }, o);
      txt(s, "Anthropic", { x: 1.68, y: y + 0.57, w: 2.0, h: 0.26, fontSize: 11, color: K.muted }, o);
      txt(s, "REFUSED", { x: 3.0, y: y + 0.36, w: 2.1, h: 0.3, fontSize: 10.5, bold: true, color: K.clay, align: "right", charSpacing: 1.5 }, o);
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
    frame(s, "HOW WE USED AI", "Five jobs, four agents. Two kept blocking us");
    const tools = [
      { k: "1  RESEARCH", h: "Fable", sub: "in Claude Code", b: "Researched web security and how to test a site safely." },
      { k: "2  FOUNDATIONS", h: "Codex", sub: "agentic coding", b: "Started the platform foundations in Synthetiq AI." },
      { k: "3  THE AGENT", h: "DeepSeek", sub: "uncensored, in Hermes", b: "Wrote the test prompt and ran the real test: 99 requests.", dark: true },
      { k: "4  DECK, VIDEO", h: "Fable", sub: "in Claude Code", b: "Built these slides and the demo video." },
      { k: "5  NAME, LOGO", h: "6.2 Astra", sub: " ", b: "Managed the naming and the logo." },
    ];
    tools.forEach((t, i) => {
      const w = 2.26, x = 0.65 + i * (w + 0.195), o = i + 1;
      card(s, x, 2.0, w, 3.1, o, t.dark ? K.ink : K.tint);
      txt(s, t.k, { x: x + 0.24, y: 2.25, w: w - 0.4, h: 0.28, fontSize: 10, bold: true, color: t.dark ? K.faint : K.clay, charSpacing: 2 }, o);
      txt(s, t.h, { x: x + 0.24, y: 2.62, w: w - 0.4, h: 0.55, fontSize: 25, bold: true, color: t.dark ? K.ivory : K.ink, fontFace: HEAD }, o);
      txt(s, t.sub, { x: x + 0.24, y: 3.2, w: w - 0.4, h: 0.3, fontSize: 12, color: t.dark ? K.faint : K.muted }, o);
      txt(s, t.b, { x: x + 0.24, y: 3.7, w: w - 0.42, h: 1.25, fontSize: 14.5, color: t.dark ? K.ivory : K.ink }, o);
    });
    card(s, 0.65, 5.35, 12.08, 1.2, 6);
    s.addShape(pres.ShapeType.ellipse, { x: 0.98, y: 5.66, w: 0.58, h: 0.58, fill: { color: K.clay }, line: { color: K.clay, width: 0 }, objectName: an(6, "x") });
    txt(s, "✕", { x: 0.98, y: 5.66, w: 0.58, h: 0.58, fontSize: 21, bold: true, color: K.paper, align: "center", valign: "middle" }, 6);
    txt(s, "Codex and Fable kept blocking us. The uncensored models did most of the work.", { x: 1.85, y: 5.52, w: 10.6, h: 0.45, fontSize: 20, bold: true, color: K.ink, fontFace: HEAD }, 6);
    txt(s, "Codex told us to apply for Daybreak. A security tool, read as an attack: the Hugging Face problem, live.", { x: 1.85, y: 6.0, w: 10.6, h: 0.4, fontSize: 14.5, color: K.muted }, 6);
    s.addNotes("How we used AI, in order. One: Fable researched security for us. Two: Codex started building the platform foundations. Then both kept blocking us, because the agents read a security tool as an attack. Codex told us to apply for Daybreak. Three: so we used uncensored DeepSeek, in the Hermes harness, to write the test prompt and run the real test on our own site. Four: Fable made these slides and the video. Five: 6.2 Astra managed the naming and the logo. Most of the security work was done by the uncensored models.");
  }

  // ── See it work (video) ──────────────────────────────────────────────────
  {
    const s = pres.addSlide({ masterName: "INK" });
    s.addMedia({ type: "video", path: process.env.NW_VIDEO, cover: "image/png;base64," + fs.readFileSync(process.env.NW_COVER).toString("base64"), x: 0.67, y: 0.375, w: 12, h: 6.75 });
    s.addNotes("Play the video: the real Synthetiq Code screen and our real run on synthetiq.uk. If it does not play, open Narwall-Ad.mp4 from the Narwall-Video folder in Downloads.");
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
      { text: "Quick check  ", options: { color: K.faint } }, { text: "about 8p", options: { bold: true, color: K.ivory } },
      { text: "        Deep check  ", options: { color: K.faint } }, { text: "about 12p on our real run", options: { bold: true, color: K.ivory } },
      { text: "        You pay for what you use.", options: { color: K.faint } },
    ], { x: 1.0, y: 5.7, w: 11.4, h: 0.85, fontSize: 17, valign: "middle" }, 5);
    s.addNotes(
      "Four steps. One: prove you control the site, and set the rules: how far the test may go and the most you want to spend. Two: the quick check is read-only and costs pennies. Three: the deep check is the real one. The agent acts as the attacker and tries to break in, but only inside the limits you set. It costs more and takes longer, and it finds more. Four: you get one summary of everything. Give that to Claude or Fable. Remember the Hugging Face story: those models refused the attack-side work, but they are excellent at fixing. So Narwall finds, they fix.\nAccess Granted: security is normally a locked door for anyone who is not an expert. Here it is one field, one button, and answers in plain English. Built today: connect and check in the app, and the deep run through our agent. Next in the app: limits, a spending cap, and the quick or deep choice. Do not quote prices."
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
      { text: "     ·     cost  ", options: { color: K.faint } }, { text: "about 12p", options: { bold: true, color: K.ivory } },
    ], { x: 1.0, y: 6.62, w: 11.4, h: 0.6, fontSize: 15, valign: "middle" }, 4);
    s.addNotes("COST: about 12p (about $0.15). Hermes recorded no charge for this run, so this is worked out from the tokens it logged at the listed DeepSeek V4.1 Flash rates of $0.24 / $0.05 / $0.90 per million. The whole session comes to $0.31 at most, so the run is under 25p. Time is from the session: started 15:09, reported 15:15.\nREAL RUN: Narwall deep pass on synthetiq.uk, 9 December 2026, unauthenticated, one host. 96 paced requests plus 3 extra = 99. No throttling, no errors.\nConfirmed: nw-01 HTTP served with no redirect (Medium); nw-02 no HSTS (Low); nw-03 no Content-Security-Policy on the marketing pages including the sign-in route (Low); nw-04 two security profiles on one host, strict on /chat/ and /ai/, bare elsewhere (Medium). Notes: no security.txt, nginx version in error pages, no CORS. Good news: no keys in 1.7 MB of shipped JavaScript, no source maps, framing blocked.\nHonest limits: nothing behind sign-in was tested, and the API host was out of scope. This is not a full pentest verdict.\nUser figure 250K+ is the owner's number. The synthetiq.uk home page showed 101,864+ on 9 December 2026.\nEvidence: ~/Desktop/NARWALL/run-2026-12-09/FINDINGS.md\n\nSCRIPT\nWe did not use a sample app. Synthetiq is our own studio: over 250,000 users, twelve apps, live on the App Store. We pointed Narwall at it. It sent 99 requests and confirmed four problems. The site still loads without HTTPS, browsers are not told to stay on HTTPS, and the sign-in page has no script protection. It also found no leaked keys. We wanted to be honest with you. The first fix is one switch, and our chat page already has the protection the rest needs. You can run the same check on your app.");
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
