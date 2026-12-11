const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const D=__dirname, FD=path.resolve(D,'../fonts');
const ff=(fam,file,w,st='normal')=>`@font-face{font-family:'${fam}';src:url('file://${FD}/${file}') format('woff2');font-weight:${w};font-style:${st}}`;
const fonts=[ff('Playfair Display','fontsource-playfair-display/files/playfair-display-latin-400-normal.woff2',400),ff('Playfair Display','fontsource-playfair-display/files/playfair-display-latin-700-normal.woff2',700),ff('Playfair Display','fontsource-playfair-display/files/playfair-display-latin-400-italic.woff2',400,'italic'),
 ...[300,400,500,600,700,800].map(w=>ff('Inter',`fontsource-inter/files/inter-latin-${w}-normal.woff2`,w))].join('');
const logo='file://'+D+'/logo.svg';
const dots=[[110,210],[300,120],[520,330],[800,170],[930,520],[160,700],[640,900],[960,1100],[420,1180],[70,1500],[860,1420],[260,1700],[700,1760]];
const lines=[[0,1],[1,2],[2,3],[3,4],[4,6],[6,7],[6,8],[5,6],[8,9],[7,10],[10,12],[11,12]];
const bg=`<div class="bg"></div><svg class="net" viewBox="0 0 1080 1920"><g stroke="rgba(255,255,255,.07)" stroke-width="2">${lines.map(([a,b])=>`<line x1="${dots[a][0]}" y1="${dots[a][1]}" x2="${dots[b][0]}" y2="${dots[b][1]}"/>`).join('')}</g><g fill="rgba(147,197,253,.25)">${dots.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${3+i%3*1.5}"/>`).join('')}</g></svg>`;
const css=`${fonts}*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;position:relative;overflow:hidden;font-family:Inter;color:#fff;background:#0a1f44}
.bg{position:absolute;inset:0;background:radial-gradient(ellipse at 60% 35%,rgba(37,99,235,.38),transparent 62%),radial-gradient(ellipse at 15% 85%,rgba(96,165,250,.16),transparent 55%),linear-gradient(160deg,#0a1f44 0%,#0f2d5a 45%,#1a3c7a 100%)}
.net{position:absolute;inset:0}
.wrap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
.mini{position:absolute;top:150px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:22px;font-family:'Playfair Display';font-weight:700;font-size:46px;letter-spacing:.14em}
.b{border-radius:50%;background:#fff;overflow:hidden;display:flex;align-items:center;justify-content:center}.b img{width:100%;height:100%;object-fit:contain}
.mini .b{width:92px;height:92px}
.pre{font-weight:300;font-size:60px;color:rgba(255,255,255,.9)}
.big{font-family:'Playfair Display';font-weight:700;font-size:92px;line-height:1.1;margin:26px 0 10px;letter-spacing:.01em}
.rule{width:150px;height:6px;border-radius:3px;background:linear-gradient(90deg,#3b82f6,#60a5fa);margin:40px auto}
.post{font-weight:500;font-size:54px;line-height:1.3;color:#bfdbfe}
.lbl{font-size:30px;letter-spacing:.32em;color:#93c5fd;font-weight:600;text-transform:uppercase}
.proj{max-width:860px;font-family:'Playfair Display';font-style:italic;font-size:48px;line-height:1.3;margin:22px 0 0;color:#eaf2ff}
.cr{margin-top:58px}.cr .n{font-family:'Playfair Display';font-weight:700;font-size:68px;margin-top:12px;line-height:1.1}
.foot{position:absolute;bottom:150px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:14px}
.foot .h{font-weight:600;font-size:44px;color:#60a5fa}.foot .u{font-size:26px;letter-spacing:.3em;color:rgba(255,255,255,.6)}`;
const page=inner=>`<html><head><style>${css}</style></head><body>${bg}${inner}</body></html>`;
const mini=`<div class="mini"><div class="b"><img src="${logo}"></div>OBUNTU</div>`;
const P={
 bg:page(''),
 q:page(`${mini}<div class="wrap"><div class="pre">O que é um</div><div class="big">OBSERVATÓRIO<br>INTERDISCIPLINAR</div><div class="rule"></div><div class="post">em situações de<br>conflitos territoriais?</div></div>`),
 t:page(`${mini}<div class="wrap"><div class="pre">Mas como atua o</div><div class="big">PROJETO<br>OBUNTU</div><div class="rule"></div><div class="post">dentro dessa proposta de<br>observatório interdisciplinar?</div></div>`),
 credits:page(`<div class="wrap" style="justify-content:flex-start;padding-top:190px">
   <div class="lbl">Ficha técnica</div>
   <div class="proj">Projeto “O que é um observatório interdisciplinar em situações de conflitos territoriais?”</div>
   <div class="rule" style="margin:48px auto 0"></div>
   <div class="cr"><div class="lbl">Roteiro e produção</div><div class="n">Jonh Falcão</div></div>
   <div class="cr"><div class="lbl">Edição</div><div class="n">Jonh Falcão</div></div>
   <div class="cr"><div class="lbl">Narração</div><div class="n">Fernanda Cristina</div></div>
   <div class="cr"><div class="lbl">Fotos e vídeos</div><div class="n">Acervo pessoal do Obuntu</div></div>
 </div><div class="foot"><div class="b" style="width:130px;height:130px"><img src="${logo}"></div><div class="h">@obuntu.ufpb</div><div class="u">UFPB · DCJ</div></div>`),
};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const [k,h] of Object.entries(P)){const f=path.join(D,k+'.html');fs.writeFileSync(f,h);await p.goto('file://'+f,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(250);
 const st=await p.evaluate(()=>[...document.fonts].filter(x=>x.status==='loaded').map(x=>x.family+x.weight).join(','));console.log(k,st);await p.screenshot({path:path.join(D,k+'.png')});}
await b.close()})();
