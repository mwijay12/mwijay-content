import { P, W, H, clamp, lerp, E, rr, fillRR, card, txt, sunburst, halftone, stick, plane, pin, route, badge, chip, eyebrow } from './kit.js';

const BG=(c,col)=>{c.fillStyle=col;c.fillRect(0,0,W,H);};
function pathPoint(pts,p){
  const n=pts.length-1, g=clamp(p)*n, i=Math.min(n-1,Math.floor(g)), u=g-i;
  const a=pts[i], b=pts[i+1], cx=(a[0]+b[0])/2, cy=(a[1]+b[1])/2-70;
  return [(1-u)*(1-u)*a[0]+2*(1-u)*u*cx+u*u*b[0],(1-u)*(1-u)*a[1]+2*(1-u)*u*cy+u*u*b[1]];
}
const TZ=[[-200,-70],[-150,-190],[-40,-245],[50,-230],[130,-150],[190,-60],[180,40],[90,120],[10,200],[-80,170],[-150,90],[-200,0]];
function tzPoly(c,x,y,s,fill,stroke){
  c.save();c.translate(x,y);c.scale(s,s);c.beginPath();
  TZ.forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py));
  c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=9/s*1.0;c.lineJoin='round';c.stroke();
  c.restore();
}

// 1 — HOOK: Mwanza -> Dar -> London
export function s01(c,f,t){
  BG(c,P.cream);
  sunburst(c,540,800,1150,28,-0.35+f*0.0035,P.yellow,0.5);
  halftone(c,40,1250,1000,360,44,P.teal,0.12);
  eyebrow(c,'STORI ZISIZOSIMULIWA');
  badge(c,'1982 · AIR TANZANIA',P.red,P.white);
  const pop=E.outBack(clamp(t/0.22));
  c.save();c.translate(540,800);c.scale(pop,pop);c.translate(-540,-800);
  tzPoly(c,540,800,1.05,P.teal,P.ink);
  c.fillStyle=P.cobalt;c.beginPath();c.ellipse(500,640,62,38,-0.3,0,7);c.fill();
  c.restore();
  const mz=[440,690], dar=[636,826];
  const path=[mz,dar,[760,700],[820,470]];
  route(c,[mz,dar],clamp(t/0.45),P.ink,8,26);
  pin(c,mz[0],mz[1],1.0,P.red,'MWANZA');
  pin(c,dar[0],dar[1],0.95,P.cobalt,'DAR');
  if(t>0.4){
    route(c,[dar,[760,700],[820,470]],clamp((t-0.4)/0.3),P.red,8,26);
    pin(c,820,470,1.1,P.magenta,'LONDON');
  }
  if(t>0.15){
    const pos=pathPoint(path,clamp((t-0.15)/0.8));
    plane(c,pos[0],pos[1],240,-24+Math.sin(f*0.1)*2,P.white,P.red);
  }
  if(t>0.62){
    const a=clamp(E.outBack(clamp((t-0.62)/0.2)));
    c.save();c.globalAlpha=a;
    txt(c,'NDEGE MOJA · NCHI TATU',540,1210,56,P.ink,{stroke:P.cream,sw:14});
    c.restore();
  }
}

// 2 — OPEN LOOP: locked box
export function s02(c,f,t){
  BG(c,P.yellow);
  sunburst(c,540,860,1150,30,f*0.004,P.orange,0.5);
  halftone(c,0,1300,1080,340,40,P.red,0.10);
  eyebrow(c,'OPEN LOOP');
  badge(c,'SILAHA ZAO …',P.ink,P.yellow);
  const pop=E.outBack(clamp(t/0.24));
  c.save();c.translate(540,800);c.scale(pop,pop);c.translate(-540,-800);
  card(c,300,560,480,380,26,P.ink,'rgba(20,24,58,.3)',18);
  fillRR(c,300,560,480,74,26,P.red);
  c.fillStyle=P.red;c.fillRect(300,600,480,34);
  txt(c,'SILAHA?',540,600,46,P.white);
  txt(c,'?',540,790,210,P.yellow);
  // padlock on lower edge
  fillRR(c,470,880,140,130,22,P.yellow);
  c.strokeStyle=P.ink;c.lineWidth=15;
  c.beginPath();c.arc(540,884,38,Math.PI,0);c.stroke();
  fillRR(c,512,930,56,52,12,P.ink);
  c.fillStyle=P.ink;c.beginPath();c.arc(540,950,10,0,7);c.fill();
  c.fillRect(536,954,8,16);
  c.restore();
  for(let i=0;i<3;i++){
    const a=Math.sin(f*0.09+i*2)*0.5+0.5;
    c.save();c.globalAlpha=0.30+0.35*a;
    txt(c,'?',250+i*290,420+Math.sin(f*0.07+i)*18,96,P.ink);
    c.restore();
  }
  txt(c,'HAWA …',540,1230,104,P.ink,{stroke:P.cream,sw:20});
}

// 3 — CALENDAR Feb 1982
export function s03(c,f,t){
  BG(c,P.teal);
  sunburst(c,540,780,1000,26,0.2-f*0.003,P.cream,0.16);
  eyebrow(c,'FEBRUARI 1982');
  badge(c,'MWAKA 1982',P.cream,P.teal);
  const pop=E.outBack(clamp(t/0.2));
  c.save();c.translate(540,720);c.scale(pop,pop);c.translate(-540,-720);
  card(c,250,500,580,470,30,P.cream,'rgba(6,30,40,.28)',18);
  fillRR(c,250,500,580,110,30,P.red);
  c.fillStyle=P.red;c.fillRect(250,570,580,40);
  txt(c,'FEB 1982',540,556,62,P.white);
  c.fillStyle=P.ink;c.globalAlpha=0.14;
  for(let r=0;r<4;r++)for(let k=0;k<7;k++){c.beginPath();c.arc(330+k*65,670+r*72,17,0,7);c.fill();}
  c.globalAlpha=1;
  c.fillStyle=P.cobalt;c.beginPath();c.arc(330+3*65,670+1*72,26,0,7);c.fill();
  txt(c,'14',330+3*65,672+1*72,26,P.white);
  c.restore();
  const a=E.outBack(clamp((t-0.3)/0.25));
  if(a>0){
    c.save();c.globalAlpha=clamp(a);c.translate(540,1120);c.scale(0.7+0.3*a,0.7+0.3*a);
    txt(c,'1981',-170,0,80,P.cream,{stroke:P.ink,sw:14});
    txt(c,'→',0,0,80,P.yellow,{stroke:P.ink,sw:12});
    txt(c,'1982',170,0,80,P.yellow,{stroke:P.ink,sw:14});
    c.restore();
  }
  if(t>0.6){
    c.save();c.globalAlpha=clamp((t-0.6)/0.2);
    txt(c,'ABIRIA ~100',540,1300,84,P.white,{stroke:P.ink,sw:16});
    c.restore();
  }
}

// 4 — CABIN: five hijackers stand up
export function s04(c,f,t){
  BG(c,P.cobalt);
  sunburst(c,540,700,1000,22,0.1,P.cream,0.10);
  eyebrow(c,'NDANI YA NDEGE');
  badge(c,'ABIRIA KARIBU 100',P.yellow,P.ink);
  fillRR(c,80,400,920,1000,120,P.ink2);
  fillRR(c,108,430,864,940,100,'#1B2E63');
  // overhead bins
  fillRR(c,150,470,780,86,34,'#16224A');
  txt(c,'BIN · 1982',540,516,34,'rgba(255,255,255,.45)',{w:700});
  // windows
  for(let i=0;i<4;i++){
    [[142,620+i*180],[938,620+i*180]].forEach(([x,y])=>{
      c.fillStyle=P.sky;c.beginPath();c.ellipse(x,y,34,44,0,0,7);c.fill();
      c.strokeStyle='#16224A';c.lineWidth=8;c.stroke();
    });
  }
  // seats
  for(let r=0;r<3;r++)for(let s=0;s<3;s++){
    const x=280+s*260, y=770+r*150;
    fillRR(c,x-74,y-46,148,92,20,'#2C4C9B');
    c.fillStyle='#3E63BD';c.beginPath();c.arc(x,y-10,26,0,7);c.fill();
  }
  const xs=[230,375,520,665,810];
  xs.forEach((x,i)=>{
    const a=E.outBack(clamp((t-(0.14+i*0.06))/0.24));
    if(a<=0)return;
    c.save();c.translate(x,1290);c.scale(a,a);c.translate(-x,-1290);
    stick(c,x,1290,245,i%2?'gun':'point',{coat:i%2?P.red:P.ink,skin:P.skin2,band:true,gun:true});
    c.restore();
  });
  if(t>0.68){
    c.save();c.globalAlpha=clamp((t-0.68)/0.2);
    chip(c,540,1450,520,88,'VITAMBAA VYEKUNDU',P.red,P.white,38);
    c.restore();
  }
}

// 5 — DEMAND bubble
export function s05(c,f,t){
  BG(c,P.magenta);
  sunburst(c,540,820,1100,28,f*0.004,P.orange,0.35);
  halftone(c,0,120,1080,280,38,P.white,0.10);
  eyebrow(c,'MADAI');
  badge(c,'TAARIFA YA WATEKAJI',P.yellow,P.ink);
  const pop=E.outBack(clamp(t/0.22));
  c.save();c.translate(540,720);c.scale(pop,pop);c.translate(-540,-720);
  c.save();c.shadowColor='rgba(6,10,30,.35)';c.shadowBlur=40;c.shadowOffsetY=18;
  fillRR(c,150,500,780,330,46,P.cream);c.restore();
  c.fillStyle=P.cream;c.beginPath();c.moveTo(360,826);c.lineTo(430,930);c.lineTo(520,826);c.closePath();c.fill();
  txt(c,'NYERERE',540,570,44,P.ink2,{w:800});
  txt(c,'AJIUZULU!',540,680,104,P.red);
  c.restore();
  route(c,[[170,1260],[420,1180],[700,1260],[910,1170]],clamp((t-0.3)/0.5),P.cream,10,30);
  const px=540+Math.sin(f*0.05)*10;
  c.save();c.translate(px,1120);c.rotate(Math.sin(f*0.06)*0.05);
  plane(c,0,0,250,-8,P.white,P.red);c.restore();
}

// 6 — four stops
export function s06(c,f,t){
  BG(c,P.cream);
  c.save();c.fillStyle='#DCEDF8';
  [[230,1250,190,130,-0.2],[540,900,210,120,0.15],[770,600,170,100,0.1]].forEach(([x,y,rx,ry,rot])=>{
    c.beginPath();c.ellipse(x,y,rx,ry,rot,0,7);c.fill();
  });c.restore();
  halftone(c,60,1050,960,320,46,P.teal,0.08);
  eyebrow(c,'NJIA YA NDEGE');
  badge(c,'KITUO CHA MAFUTA',P.teal,P.white);
  const stops=[['NAIROBI',340,1150],['JEDDAH',740,910],['ATHENS',340,690],['STANSTED',740,470]];
  const pts=stops.map(([,x,y])=>[x,y]);
  route(c,pts,clamp((t-0.08)/0.82),P.cobalt,10,30);
  const pos=pathPoint(pts,clamp((t-0.04)/0.9));
  plane(c,pos[0],pos[1]-58,215,-26,P.white,P.red);
  stops.forEach(([n,x,y],i)=>{
    const a=E.outBack(clamp((t-(0.05+i*0.14))/0.22));
    if(a<=0)return;
    c.save();c.translate(x,y);c.scale(a,a);c.translate(-x,-y);
    chip(c,x,y,300,86,n,i===3?P.magenta:P.cobalt,P.white,34);
    c.restore();
  });
}

// 7 — UK rain / Stansted
export function s07(c,f,t){
  BG(c,'#9CCBF0');
  for(let i=0;i<5;i++){
    const cx=((i*280+f*1.2)%1400)-160, cy=380+i%2*90;
    c.fillStyle='rgba(255,255,255,.85)';
    c.beginPath();c.arc(cx,cy,90,0,7);c.arc(cx+80,cy+14,70,0,7);c.arc(cx-78,cy+16,64,0,7);c.fill();
  }
  // skyline with windows
  for(let i=0;i<9;i++){
    const x=i*130-40,h=180+((i*53)%140),y=1120-h;
    c.fillStyle=P.ink2;c.fillRect(x,y,110,h);
    c.fillStyle='rgba(255,214,120,.55)';
    for(let wy=y+24;wy<1110;wy+=44)for(let wx=x+18;wx<x+96;wx+=36)c.fillRect(wx,wy,18,22);
  }
  c.fillStyle=P.ink;c.fillRect(0,1120,1080,58);
  fillRR(c,90,1200,900,240,18,'#3B4569');
  for(let i=0;i<7;i++)fillRR(c,150+i*120,1310,70,16,8,P.yellow);
  // rain
  c.save();c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=6;c.lineCap='round';
  for(let i=0;i<70;i++){
    const x=(i*137+((i*57)%23))%1080, y=((i*211+f*16)%1900);
    c.beginPath();c.moveTo(x,y);c.lineTo(x-14,y+52);c.stroke();
  }c.restore();
  const pos=pathPoint([[910,300],[830,470],[770,620]],clamp(t/0.7));
  if(t<0.82)plane(c,pos[0],pos[1],240,-38+Math.sin(f*0.12)*2,P.white,P.red);
  eyebrow(c,'UINGEREZA');
  badge(c,'STANSTED · MVUA',P.cobalt,P.white);
}

// 8 — clock + police
export function s08(c,f,t){
  BG(c,P.orange);
  sunburst(c,540,740,1050,26,-0.4+f*0.004,P.yellow,0.5);
  eyebrow(c,'KUSUBIRI');
  badge(c,'POLISI WAMEZUNGUKA',P.ink,P.yellow);
  const pop=E.outBack(clamp(t/0.2));
  c.save();c.translate(540,720);c.scale(pop,pop);
  c.fillStyle=P.cream;c.beginPath();c.arc(0,0,200,0,7);c.fill();
  c.strokeStyle=P.ink;c.lineWidth=18;c.stroke();
  for(let i=0;i<12;i++){const a=i*Math.PI/6;c.beginPath();c.moveTo(Math.sin(a)*160,-Math.cos(a)*160);c.lineTo(Math.sin(a)*184,-Math.cos(a)*184);c.stroke();}
  const ang=f*0.22;
  c.strokeStyle=P.red;c.lineWidth=16;c.lineCap='round';
  c.beginPath();c.moveTo(0,0);c.lineTo(Math.sin(ang)*112,-Math.cos(ang)*112);c.stroke();
  c.strokeStyle=P.ink;c.lineWidth=12;c.beginPath();c.moveTo(0,0);c.lineTo(Math.sin(ang/12)*144,-Math.cos(ang/12)*144);c.stroke();
  c.fillStyle=P.ink;c.beginPath();c.arc(0,0,14,0,7);c.fill();
  c.restore();
  [[210,1400],[540,1430],[870,1400]].forEach(([x,y],i)=>{
    const a=E.outBack(clamp((t-(0.22+i*0.08))/0.24));
    if(a<=0)return;
    c.save();c.translate(x,y);c.scale(a,a);c.translate(-x,-y);
    stick(c,x,y,215,i%2?'stand':'point',{coat:P.cobalt,skin:P.skin,band:false});
    c.restore();
  });
}

// 9 — Kambona
export function s09(c,f,t){
  BG(c,P.teal);
  sunburst(c,540,760,1000,24,0.25,P.cream,0.16);
  eyebrow(c,'JINA LILILOTAJWA');
  badge(c,'MAZUNGUMZO',P.yellow,P.ink);
  const pop=E.outBack(clamp(t/0.22));
  c.save();c.translate(540,700);c.scale(pop,pop);c.translate(-540,-700);
  card(c,150,500,780,390,34,P.ink,'rgba(4,20,26,.35)',20);
  txt(c,'OSCAR',540,615,92,P.white);
  txt(c,'KAMBONA',540,715,92,P.yellow);
  c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=4;
  c.beginPath();c.moveTo(230,775);c.lineTo(850,775);c.stroke();
  txt(c,'MWANASIASA · UHAMISHONI',540,830,32,'rgba(255,255,255,.8)',{w:700});
  c.restore();
  if(t>0.42){
    const a=E.outBack(clamp((t-0.42)/0.2));
    c.save();c.globalAlpha=clamp(a);c.translate(540,1040);c.scale(a,a);
    fillRR(c,-220,-58,440,116,58,P.cream);
    txt(c,'AONGEE NAYE',0,0,46,P.ink);
    c.restore();
  }
  [[300,1390],[770,1390]].forEach(([x,y],i)=>{
    const a=E.outBack(clamp((t-(0.55+i*0.08))/0.2));
    if(a<=0)return;
    c.save();c.translate(x,y);c.scale(a,a);c.translate(-x,-y);
    stick(c,x,y,205,i?'gun':'point',{coat:i?P.ink:P.red,skin:P.skin2,band:true,gun:true});
    c.restore();
  });
}

// 10 — handover
export function s10(c,f,t){
  BG(c,'#F6C445');
  sunburst(c,540,1000,1150,28,f*0.003,P.cream,0.35);
  eyebrow(c,'MAKABIDHIANO');
  badge(c,'SAA 8 USIKU',P.ink,P.yellow);
  ['BILA RISASI','BILA KIFO','BILA DAMU'].forEach((s,i)=>{
    const aa=E.outBack(clamp((t-(0.05+i*0.10))/0.22));
    if(aa<=0)return;
    c.save();c.globalAlpha=clamp(aa);c.translate(540,450+i*130);c.scale(aa,aa);
    fillRR(c,-320,-52,640,104,52,i===2?P.red:P.cream);
    txt(c,s,0,4,50,i===2?P.white:P.ink);
    c.restore();
  });
  // floor + table
  c.fillStyle='rgba(20,24,58,.10)';c.beginPath();c.ellipse(540,1500,430,66,0,0,7);c.fill();
  fillRR(c,300,1330,480,26,13,P.ink);
  stick(c,360,1440,290,'point',{coat:P.ink,skin:P.skin2,band:true});
  stick(c,745,1440,290,'stand',{coat:P.cobalt,skin:P.skin,band:false,lean:6});
  const a=E.outBack(clamp((t-0.16)/0.3));
  c.save();c.translate(540,1300);c.scale(a,a);
  card(c,-120,-70,240,150,16,P.cream,'rgba(60,30,0,.3)',12);
  fillRR(c,-120,-70,240,42,16,P.red);
  txt(c,'SILAHA',0,64,34,P.ink);
  c.restore();
}

// 11 — torch reveal
export function s11(c,f,t){
  BG(c,P.navy);
  c.save();c.globalAlpha=0.55;
  for(let r=0;r<3;r++)for(let s=0;s<4;s++)fillRR(c,150+s*200,1000+r*150,130,90,14,'#16224A');
  c.restore();
  const cx=540+Math.sin(f*0.05)*130, cy=980+Math.cos(f*0.04)*70;
  const g=c.createRadialGradient(cx,cy,40,cx,cy,440);
  g.addColorStop(0,'rgba(255,246,200,.95)');g.addColorStop(0.45,'rgba(255,214,120,.55)');g.addColorStop(1,'rgba(255,214,120,0)');
  c.save();c.globalCompositeOperation='lighter';c.fillStyle=g;c.beginPath();c.arc(cx,cy,440,0,7);c.fill();c.restore();
  stick(c,cx,1300,240,'gun',{coat:P.red,skin:P.skin,band:true,gun:true});
  c.save();c.translate(cx-250,cy+40);c.rotate(-0.5);
  fillRR(c,-30,-26,120,52,20,P.ink);fillRR(c,70,-34,40,68,14,P.yellow);
  c.restore();
  eyebrow(c,'GIZA',150,'rgba(255,255,255,.5)');
  badge(c,'TOCHI INAMULIKA',P.yellow,P.ink);
}

// 12 — wooden guns
export function s12(c,f,t){
  BG(c,P.cream);
  sunburst(c,540,780,1050,30,f*0.005,P.yellow,0.55);
  eyebrow(c,'UKAGUZI');
  badge(c,'SILAHA ZOTE NI …',P.ink,P.yellow);
  const pop=E.outBack(clamp(t/0.25));
  c.save();c.translate(540,820);c.scale(pop,pop);
  card(c,-440,-260,880,520,40,P.paper,'rgba(60,30,10,.28)',20);
  c.translate(0,30);c.rotate(-0.10);
  // wooden pistol: barrel + grip
  c.fillStyle='#C08A45';c.strokeStyle=P.ink;c.lineWidth=10;c.lineJoin='round';
  c.beginPath();
  c.moveTo(-250,-54);c.lineTo(158,-54);c.lineTo(182,-8);c.lineTo(70,-8);
  c.lineTo(52,96);c.lineTo(-30,104);c.lineTo(-6,-8);c.lineTo(-250,2);
  c.closePath();c.fill();c.stroke();
  c.strokeStyle='rgba(90,50,10,.40)';c.lineWidth=6;
  for(let i=0;i<4;i++){c.beginPath();c.moveTo(-220,-34+i*20);c.lineTo(120,-34+i*20);c.stroke();}
  // trigger guard
  c.strokeStyle=P.ink;c.lineWidth=12;
  c.beginPath();c.arc(8,46,52,-0.15,2.5);c.stroke();
  c.fillStyle=P.ink;c.fillRect(150,-72,16,22);
  c.restore();
  txt(c,'MBAO!',540,1180,168,P.red,{stroke:P.cream,sw:22});
  stick(c,845,1530,295,'shock',{coat:P.cobalt,skin:P.skin,band:false});
  if(t>0.3){
    c.save();c.globalAlpha=clamp((t-0.3)/0.2);
    chip(c,250,1332,300,100,'?!',P.yellow,P.ink,64);
    c.restore();
  }
}

// 13 — candles
export function s13(c,f,t){
  BG(c,P.violet);
  sunburst(c,540,820,1000,26,f*0.004,P.magenta,0.35);
  eyebrow(c,'BARUTI?');
  badge(c,'SIKO LA KEKI',P.yellow,P.ink);
  const pop=E.outBack(clamp(t/0.22));
  c.save();c.translate(540,1050);c.scale(pop,pop);
  // three-tier cake
  fillRR(c,-250,40,500,150,26,P.cream);
  fillRR(c,-250,40,500,44,26,P.magenta);
  fillRR(c,-190,-36,380,86,24,'#FFF1F7');
  fillRR(c,-190,-36,380,34,24,P.teal);
  fillRR(c,-130,-104,260,76,22,P.cream);
  fillRR(c,-130,-104,260,30,22,P.orange);
  c.restore();
  for(let i=0;i<5;i++){
    const x=540-104+i*52, base=946;
    const on=clamp((t-0.2-i*0.05)/0.15);
    if(on<=0)continue;
    fillRR(c,x-9,base-90,18,90,6,i%2?P.yellow:P.teal);
    const fl=1+Math.sin(f*0.6+i)*0.18;
    c.save();c.translate(x,base-96);c.scale(fl,fl);
    c.fillStyle='#FFE57F';c.beginPath();c.ellipse(0,-16,13,26,0,0,7);c.fill();
    c.fillStyle=P.white;c.beginPath();c.ellipse(0,-12,6,14,0,0,7);c.fill();
    c.restore();
  }
  txt(c,'MISHUMAA!',540,1270,126,P.yellow,{stroke:P.ink,sw:18});
  if(t>0.5){
    c.save();c.globalAlpha=clamp((t-0.5)/0.2);
    txt(c,'YA KEKI YA KUZALIWA',540,1362,42,P.white,{stroke:P.ink,sw:12});
    c.restore();
  }
}

// 14 — recap 4/6/100/0
export function s14(c,f,t){
  BG(c,P.ink);
  sunburst(c,540,760,1000,24,f*0.003,P.cobalt,0.30);
  eyebrow(c,'MUHTASARI',150,'rgba(255,255,255,.55)');
  badge(c,'HESABU YA MWISHO',P.yellow,P.ink);
  const items=[['4','NCHI',P.yellow],['6','SIKU',P.teal],['100','ABIRIA',P.orange],['0','WALIOKUFA',P.green]];
  items.forEach(([n,l,col],i)=>{
    const a=E.outBack(clamp((t-(0.05+i*0.08))/0.26));
    if(a<=0)return;
    const x=270+(i%2)*540, y=470+Math.floor(i/2)*300;
    c.save();c.translate(x,y);c.scale(a,a);
    fillRR(c,-232,-124,464,248,32,i===3?'#0F3B2A':'rgba(255,255,255,.05)');
    c.strokeStyle=i===3?P.green:'rgba(255,255,255,.16)';c.lineWidth=4;rr(c,-232,-124,464,248,32);c.stroke();
    txt(c,n,0,-34,i===3?190:150,i===3?P.green:col);
    txt(c,l,0,86,38,'rgba(255,255,255,.92)',{w:800});
    c.restore();
  });
  if(t>0.55){
    c.save();c.globalAlpha=clamp((t-0.55)/0.2);
    txt(c,'SIKU SITA · HAKUNA DAMU',540,1250,48,P.yellow,{stroke:P.ink,sw:12});
    c.restore();
  }
}

// 15 — stamp / jail
export function s15(c,f,t){
  BG(c,P.cobalt);
  sunburst(c,540,780,1000,26,-0.2+f*0.003,P.cream,0.12);
  eyebrow(c,'MATOKEO');
  badge(c,'NYERERE ALIBAKI',P.cream,P.cobalt);
  c.save();c.globalAlpha=0.22;c.fillStyle=P.ink;
  for(let i=0;i<9;i++)c.fillRect(80+i*115,400,26,1060);
  c.fillRect(80,400,930,26);c.fillRect(80,1434,930,26);
  c.restore();
  const a=E.outBack(clamp((t-0.1)/0.22));
  c.save();c.translate(540,800);c.scale(a,a);c.rotate(-0.16);
  c.strokeStyle=P.red;c.lineWidth=14;
  rr(c,-310,-110,620,220,18);c.stroke();
  txt(c,'AJIUZULU',0,0,104,P.red,{stroke:P.cream,sw:8});
  c.restore();
  stick(c,250,1330,215,'stand',{coat:P.red,skin:P.skin2,band:true});
  stick(c,420,1330,215,'crouch',{coat:P.orange,skin:P.skin,band:true});
  if(t>0.35){
    c.save();c.globalAlpha=clamp((t-0.35)/0.2);
    chip(c,640,1250,560,92,'WAKAENDA JELA',P.cream,P.ink,38);
    c.restore();
  }
}

// 16 — CTA
export function s16(c,f,t){
  BG(c,P.teal);
  sunburst(c,540,700,1100,28,f*0.004,P.yellow,0.30);
  eyebrow(c,'STORI ZISIZOSIMULIWA');
  badge(c,'COMMENT STORI',P.yellow,P.ink);
  const pop=E.outBack(clamp(t/0.22));
  c.save();c.translate(540,720);c.scale(pop,pop);c.translate(-540,-720);
  card(c,190,520,700,380,30,P.cream,'rgba(0,40,40,.3)',18);
  c.fillStyle=P.red;c.fillRect(190,600,700,12);
  txt(c,'SIRI YA',540,660,58,P.ink2);
  txt(c,'1982',540,770,140,P.red);
  txt(c,'UTEAJI WA NDEGE',540,860,34,P.ink2,{w:800});
  c.restore();
  if(t>0.38){
    const a=E.outBack(clamp((t-0.38)/0.2));
    c.save();c.globalAlpha=clamp(a);c.translate(540,1060);c.scale(a,a);
    fillRR(c,-260,-56,520,112,56,P.ink);
    txt(c,'FOLLOW ALTRAWARE',0,4,42,P.yellow);
    c.restore();
  }
  if(t>0.58){
    const a=E.outBack(clamp((t-0.58)/0.2));
    c.save();c.globalAlpha=clamp(a);c.translate(540,1230);c.scale(a,a);
    fillRR(c,-330,-60,660,120,60,P.cream);
    txt(c,'COMMENT: STORI',0,4,48,P.ink);
    c.restore();
  }
  c.save();c.globalAlpha=0.7;c.strokeStyle=P.ink;c.lineWidth=6;c.setLineDash([14,12]);
  c.beginPath();c.arc(540,1370,64,0.2,5.8);c.stroke();
  c.restore();
  txt(c,'0:00',540,1370,30,P.ink);
}

export const DRAW={s01,s02,s03,s04,s05,s06,s07,s08,s09,s10,s11,s12,s13,s14,s15,s16};