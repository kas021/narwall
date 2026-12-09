const pptxgen=require("pptxgenjs"), path=require("path");
const K={paper:"F7F5EE",ink:"302F2C",tint:"EDE8D9",rule:"D9D3C2",muted:"6E6859",faint:"A79F8C",clay:"B23A1F"};
const C=[
 ["Title","Open",["We are Synthetiq: a small studio with 250K+ users.","We built Narwall because we needed it for our own apps.","In the next few minutes: the problem, the product, and what it found on our own site."],"Don't explain the product yet. Go straight to the attacks."],
 ["Three real attacks this year","The problem",["Hugging Face: the agents came from an OpenAI security test, not from criminals. They still escaped.","France, 11 October: food spoiled and fires were reported. We do not know if AI was used, so don't say it was.","DoorDash: disclosed 3 December. No passwords or cards were taken.","The point: these companies have security teams. Most small teams have nobody."],"Ask the room: who here has had their app tested?"],
 ["Hugging Face asked AI for help. It said no","The twist",["This comes from Hugging Face's own write-up, not from us.","Be exact: the models refused a large part of the forensic work.","They switched to an open model on their own servers to finish the job.","Do not say an OpenAI model refused. Only Claude Opus and Fable are named.","Lesson: rules that can't tell a defender from an attacker leave the defender stuck."],"Bridge: so we built the tool that does that work."],
 ["How Narwall checks your app","The product",["Ownership proof is the safety lock. You cannot point it at someone else's site.","You set the limits before it starts. The agent stays inside them.","Quick check only looks. Deep check actually tries.","Tie back to the last slide: the models that refused to investigate are great at fixing. Narwall finds, they fix.","Prices are our estimates, not final."],"If short on time, skip the price strip."],
 ["We built it with AI. AI also blocked us","How we used AI",["Codex with GPT-6 Astra managed the build and extended our Synthetiq AI platform.","Fable in Claude Code wrote the app, the scripts and this deck.","The security testing itself runs on our own uncensored agents: DeepSeek and Kimi K3.","Tell the story: we asked Codex to help build a defence tool and it blocked us and said apply for Daybreak. Fable blocked us too.","That is the Hugging Face problem happening to us, live."],"Have a screenshot of each block ready."],
 ["Security spending keeps growing","Why now",["These are UK government figures, not ours.","They cover the whole security sector, not only AI.","More firms and more jobs means demand is rising.","Small teams are the ones left out: a manual test is priced for big companies."],"Keep this one short. One breath, then the demo."],
 ["We tested Synthetiq first","Demo",["This is our live site, not a sample app.","Say the limit before they ask: one site, not signed in, so not a full pentest.","The first fix is a single switch in Cloudflare.","Our chat page already had the right protection. The gap was that the rest of the site did not match.","Give the time and the cost of the run. Fill in the cost first."],"Check: has the HTTPS fix been switched on yet? If yes, say 'already fixed'."],
 ["What Narwall offers a small team","Why it fits",["Strength: it behaves like a real attacker, but inside your rules.","Weakness: be honest, the deep check costs more and takes longer.","Opportunity: test every release, not once a year.","If asked about threats: free tools, bigger players, depending on one model, misuse, trust in a small team."],"Threats are in your head, not on the slide."],
 ["Check your app before someone else does","Closing line",["Pause after the line.","'All three of those companies found out from an attacker. We found out from Narwall.'","One more slide: where Narwall lives."],"Don't say thank you yet."],
 ["Narwall is part of Synthetiq","Platform and questions",["Narwall sits next to Synthetiq Chat and Synthetiq Code. One account, one wallet.","Our apps are live on the App Store today: Player, Books, AROKI, Music, Invoices.","Scan the code to try it. Thank you.","Likely questions: How do you stop misuse? What if it breaks something? Which model runs the deep check?"],"Leave this slide up for questions."],
];
(async()=>{
 const p=new pptxgen(); p.layout="LAYOUT_WIDE"; p.title="Narwall speaker cards"; p.theme={headFontFace:"Cambria",bodyFontFace:"Calibri"};
 C.forEach(([title,section,pts,cue],i)=>{
  const s=p.addSlide(); s.background={color:K.paper};
  s.addText(`SLIDE ${i+1} OF ${C.length}   ·   ${section.toUpperCase()}`,{x:0.6,y:0.45,w:9,h:0.3,fontSize:12,bold:true,color:K.clay,charSpacing:3,margin:0,isTextBox:true});
  s.addText(title,{x:0.6,y:0.8,w:12.1,h:0.7,fontSize:30,bold:true,color:K.ink,fontFace:"Cambria",margin:0,isTextBox:true});
  s.addImage({path:path.join(__dirname,"render10",`s-${i+1}.png`),x:0.6,y:1.85,w:5.2,h:2.925});
  s.addShape(p.ShapeType.rect,{x:0.6,y:1.85,w:5.2,h:2.925,fill:{type:"none"},line:{color:K.rule,width:1}});
  s.addShape(p.ShapeType.roundRect,{x:0.6,y:5.1,w:5.2,h:1.75,rectRadius:0.08,fill:{color:K.ink},line:{color:K.ink,width:0}});
  s.addText("CUE",{x:0.85,y:5.25,w:4.7,h:0.25,fontSize:10,bold:true,color:K.faint,charSpacing:3,margin:0,isTextBox:true});
  s.addText(cue,{x:0.85,y:5.55,w:4.7,h:1.15,fontSize:16,color:K.paper,margin:0,isTextBox:true,valign:"top"});
  s.addText("SAY (not on the slide)",{x:6.2,y:1.85,w:6.5,h:0.28,fontSize:10.5,bold:true,color:K.muted,charSpacing:3,margin:0,isTextBox:true});
  s.addText(pts.map((t,j)=>({text:t,options:{bullet:true,breakLine:j<pts.length-1}})),{x:6.2,y:2.25,w:6.5,h:4.6,fontSize:18,color:K.ink,margin:0,isTextBox:true,valign:"top",paraSpaceAfter:12});
 });
 await p.writeFile({fileName:"speaker-cards.pptx"}); console.log("ok");
})();
