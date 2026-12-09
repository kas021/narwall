const QR=require("./qrtools/node_modules/qrcode"), jsQR=require("./qrtools/node_modules/jsqr");
const sharp=require("sharp"), fs=require("fs");
const ART="/Users/khubaibshakh/Documents/Codex/2026-12-09/files-pasted-by-the-user-prompt/outputs/Narwall-UI/assets";
(async()=>{
  const q=QR.create("https://synthetiq.uk",{errorCorrectionLevel:"H"}), n=q.modules.size, d=q.modules.data;
  const C=20, M=4*C, S=n*C+2*M, INK="#302F2C", PAPER="#F7F5EE";
  const on=(r,c)=>d[r*n+c];
  const inFinder=(r,c)=>(r<7&&c<7)||(r<7&&c>=n-7)||(r>=n-7&&c<7);
  const hole=Math.round(n*0.22), h0=Math.floor((n-hole)/2), h1=h0+hole; // centre clear zone for the mark
  let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}"><rect width="${S}" height="${S}" rx="${C*2}" fill="${PAPER}"/>`;
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){ if(!on(r,c)||inFinder(r,c)) continue; if(r>=h0&&r<h1&&c>=h0&&c<h1) continue;
    s+=`<circle cx="${M+c*C+C/2}" cy="${M+r*C+C/2}" r="${C*0.5}" fill="${INK}"/>`; }
  for(const [r,c] of [[0,0],[0,n-7],[n-7,0]]){ const x=M+c*C,y=M+r*C;
    s+=`<rect x="${x}" y="${y}" width="${7*C}" height="${7*C}" rx="${C*2}" fill="${INK}"/><rect x="${x+C}" y="${y+C}" width="${5*C}" height="${5*C}" rx="${C*1.3}" fill="${PAPER}"/><rect x="${x+2*C}" y="${y+2*C}" width="${3*C}" height="${3*C}" rx="${C*0.8}" fill="${INK}"/>`; }
  s+="</svg>";
  const base=await sharp(Buffer.from(s)).png().toBuffer();
  const hp=hole*C, mh=Math.round(hp*0.92);
  const mark=await sharp(fs.readFileSync(ART+"/mark.svg"),{density:900}).resize({height:mh,fit:"inside"}).png().toBuffer();
  const mm=await sharp(mark).metadata();
  const out=await sharp(base).composite([{input:mark,left:Math.round((S-mm.width)/2),top:Math.round((S-mm.height)/2)}]).png().toBuffer();
  fs.writeFileSync("brand/qr-synthetiq.png",out);
  for(const w of [S,500,300,200,150]){ const {data,info}=await sharp(out).resize(w).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    const r=jsQR(new Uint8ClampedArray(data),info.width,info.height); console.log("decode@",w,r&&r.data); }
  // rounded App Store icons
  for(const f of fs.readdirSync("store").filter(f=>f.endsWith(".jpg"))){
    const mask=Buffer.from(`<svg width="512" height="512"><rect width="512" height="512" rx="114" /></svg>`);
    await sharp("store/"+f).resize(512,512).composite([{input:mask,blend:"dest-in"}]).png().toFile("store/"+f.replace(".jpg",".png")); }
  const ids=["6757483803","6792601257","6796673925","6804279853","6755254632"];
  await sharp({create:{width:5*260,height:260,channels:4,background:"#F7F5EE"}}).composite(await Promise.all(ids.map(async(id,i)=>({input:await sharp(`store/${id}.png`).resize(240).toBuffer(),left:i*260+10,top:10})))).png().toFile("store/sheet.png");
})();
