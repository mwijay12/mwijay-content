import { P, INK, E, clamp, lerp, rr, fillRR, bean, head, shadow } from './bean.js';
export const W=1080, H=1920;

function sky(c){
  const g=c.createLinearGradient(0,0,0,H*0.62);
  g.addColorStop(0,P.sky2);g.addColorStop(1,P.sky);
  c.fillStyle=g;c.fillRect(0,0,W,H);
}
function cloud(c,x,y,s){
  c.fillStyle='#fff';
  [[0,0,1],[0.55,-0.18,0.78],[-0.55,-0.12,0.72],[0.22,0.18,0.6]].forEach(([dx,dy,k])=>{
    c.beginPath();c.arc(x+dx*90*s,y+dy*70*s,46*s*k,0,7);c.fill();
  });
}
function tree(c,x,y,s,hue){
  c.fillStyle='#8B5A34';c.fillRect(x-14*s,y-90*s,28*s,110*s);
  c.fillStyle=hue||P.grass2;
  [[-60,-150,64],[10,-190,78],[70,-146,58],[0,-120,72]].forEach(([dx,dy,r])=>{
    c.beginPath();c.arc(x+dx*s,y+dy*s,r*s,0,7);c.fill();
  });
}
function bench(c,x,y,s){
  shadow(c,x,y+120*s,290*s,24*s);
  c.fillStyle=P.wood2;
  [-1,1].forEach(k=>{c.fillRect(x+k*236*s,y-34*s,26*s,150*s);});
  // seat
  for(let i=0;i<3;i++) fillRR(c,x-266*s,y-4*s+i*30*s,532*s,24*s,11*s,P.wood);
  // back
  for(let i=0;i<2;i++) fillRR(c,x-266*s,y-170*s+i*44*s,532*s,32*s,10*s,P.wood);
  c.fillStyle=P.wood2;c.fillRect(x-266*s,y-176*s,532*s,10*s);
  c.fillStyle='rgba(20,22,27,.14)';c.fillRect(x-266*s,y+86*s,532*s,7*s);
  // arm rests
  c.fillStyle=P.wood2;
  [-1,1].forEach(k=>fillRR(c,x+k*248*s-14*s,y-120*s,26*s,120*s,8*s,P.wood2));
}
export function bgPark(c,f,t){
  sky(c);
  c.fillStyle='#FFF3B0';c.beginPath();c.arc(890,300,96,0,7);c.fill();
  cloud(c,210,268,1.05);cloud(c,700,196,0.8);cloud(c,470,398,0.55);
  c.fillStyle='#C8DDE8';
  [[70,760,120,260],[210,700,96,320],[330,780,110,240],[930,740,110,280],[1030,700,90,320]].forEach(([x,y,w,h])=>c.fillRect(x,y,w,h));
  c.fillStyle='#A9C8D6';
  [[120,800,30,26],[260,760,26,26],[380,820,28,24],[975,790,28,24]].forEach(([x,y,w,h])=>c.fillRect(x,y,w,h));
  c.fillStyle=P.grass;c.fillRect(0,1010,W,910);
  c.fillStyle=P.grass2;c.beginPath();c.moveTo(0,1010);c.quadraticCurveTo(540,900,W,1010);c.lineTo(W,1120);c.quadraticCurveTo(540,1010,0,1120);c.closePath();c.fill();
  c.fillStyle='#E7D7BE';c.beginPath();c.moveTo(250,1920);c.lineTo(700,1920);c.lineTo(620,1150);c.lineTo(400,1150);c.closePath();c.fill();
  // fountain, behind the bench
  c.fillStyle='#B9D9E6';c.beginPath();c.ellipse(540,1075,180,40,0,0,7);c.fill();
  c.fillStyle='#9AC9DC';c.fillRect(505,1000,18,75);c.fillRect(558,1000,18,75);
  const jet=5+12*Math.abs(Math.sin(t*3.1));
  c.strokeStyle='#BFE6F5';c.lineWidth=8;c.lineCap='round';
  c.beginPath();c.moveTo(540,996);c.quadraticCurveTo(500-jet,930,478,1036);c.stroke();
  c.beginPath();c.moveTo(540,996);c.quadraticCurveTo(580+jet,930,602,1036);c.stroke();
  tree(c,95,1230,1.45);tree(c,985,1200,1.7,'#4C9A5A');tree(c,760,1030,0.85,'#68B77A');
}
export function bgRoom(c,f,t){
  c.fillStyle=P.cream;c.fillRect(0,0,W,H);
  c.fillStyle='#EADCC9';c.fillRect(0,0,W,240);
  const g=c.createLinearGradient(900,0,200,1600);
  g.addColorStop(0,'rgba(255,232,170,.55)');g.addColorStop(1,'rgba(255,232,170,0)');
  c.fillStyle=g;c.beginPath();c.moveTo(690,120);c.lineTo(1080,120);c.lineTo(760,1620);c.lineTo(320,1620);c.closePath();c.fill();
  c.fillStyle='#D9C3A4';c.fillRect(0,1420,W,500);
  for(let i=0;i<7;i++){c.strokeStyle='rgba(120,90,60,.16)';c.lineWidth=4;c.beginPath();c.moveTo(i*180,1420);c.lineTo(i*180-120,1920);c.stroke();}
  // bed, right
  c.fillStyle='#C9AE8C';c.fillRect(790,1310,300,110);
  c.fillStyle=P.paper;fillRR(c,800,1180,290,180,24,P.paper);
  c.fillStyle='#E9D7BE';fillRR(c,800,1180,290,62,24,'#E9D7BE');
  c.fillStyle=P.white;fillRR(c,818,1204,112,70,18,P.white);
  // wall art
  c.fillStyle='#B08A5E';fillRR(c,120,360,180,230,12,'#B08A5E');
  c.fillStyle='#EFE3D2';c.fillRect(136,376,148,198);
  c.fillStyle=P.orange;c.beginPath();c.arc(210,452,36,0,7);c.fill();
  // rug
  c.fillStyle='#CBE3D0';c.beginPath();c.ellipse(420,1700,300,80,0,0,7);c.fill();
}
export function mirrorGlass(c,x,y,w,h){
  c.save();
  c.fillStyle='#A9793F';fillRR(c,x-w/2-20,y-h/2-20,w+40,h+40,26,'#A9793F');
  c.fillStyle='#8E5F2C';fillRR(c,x-w/2-20,y-h/2-20,w+40,16,10,'#8E5F2C');
  const g=c.createLinearGradient(x-w/2,y-h/2,x+w/2,y+h/2);
  g.addColorStop(0,'#DBEAF1');g.addColorStop(0.55,'#C3DAE6');g.addColorStop(1,'#E7F1F6');
  c.fillStyle=g;fillRR(c,x-w/2,y-h/2,w,h,16,g);
  c.restore();
}
export function bgClass(c,f,t){
  c.fillStyle='#E4F3EA';c.fillRect(0,0,W,1250);
  c.fillStyle=P.mint;c.fillRect(0,1250,W,700);
  // board
  c.fillStyle='#8E5F2C';fillRR(c,100,230,870,540,16,'#8E5F2C');
  c.fillStyle=P.board;c.fillRect(120,250,830,500);
  c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=7;c.lineCap='round';
  c.beginPath();c.moveTo(180,340);c.lineTo(430,340);c.stroke();
  c.beginPath();c.moveTo(180,410);c.lineTo(520,410);c.stroke();
  c.beginPath();c.moveTo(180,480);c.lineTo(360,480);c.stroke();
  c.strokeStyle='rgba(255,210,63,.9)';c.lineWidth=6;
  c.beginPath();c.arc(770,400,64,0,7);c.stroke();
  c.beginPath();c.moveTo(770,336);c.lineTo(770,464);c.stroke();
  c.beginPath();c.moveTo(700,404);c.lineTo(840,404);c.stroke();
  c.fillStyle='#6E4526';c.fillRect(120,750,830,20);
  // clock
  c.fillStyle=P.white;c.strokeStyle=INK;c.lineWidth=7;
  c.beginPath();c.arc(1000,330,52,0,7);c.fill();c.stroke();
  c.beginPath();c.moveTo(1000,330);c.lineTo(1000,296);c.moveTo(1000,330);c.lineTo(1028,342);c.stroke();
}
export function desk(c,x,y,s){
  c.fillStyle='#C99A63';fillRR(c,x-152*s,y,304*s,34*s,10*s,'#C99A63');
  c.fillStyle='#E3C08E';c.fillRect(x-152*s,y,304*s,10*s);
  c.fillStyle='#A97B45';c.fillRect(x-140*s,y+32*s,18*s,150*s);c.fillRect(x+122*s,y+32*s,18*s,150*s);
  c.fillStyle='#F3E7D3';c.fillRect(x-56*s,y-10*s,112*s,10*s);
  c.fillStyle='#B9C8D8';fillRR(c,x-66*s,y-28*s,100*s,26*s,4*s,'#B9C8D8');
}
export const BG={park:bgPark,room:bgRoom,class:bgClass};

// --- SCENE 1: park bench, 0.00-3.40s ---
export function s01(c,f,t){
  bgPark(c,f,t);
  bench(c,540,1300,1.5);
  const talkA=Math.sin(t*13.0)+0.6*Math.sin(t*7.3);
  // friend, listening, leaning back
  bean(c,772,1630,1.0,{sit:true,hipY:1294,shirt:P.black,pants:'#31507F',hair:'cap',
    pose:'idle',mouth:'smile',mood:'happy',look:[-0.8,-0.05],flip:true});
  // hero, talking, arm out
  bean(c,338,1630,1.02,{sit:true,hipY:1288,shirt:P.red,pants:P.denim,hair:'spiky',
    pose:'point',mouth:'talk',talk:t*6.4,mood:'happy',look:[0.55,-0.05]});
  // idea bulb
  const pop=E.outBack(clamp((t-0.55)/0.38));
  if(pop>0.01){
    c.save();c.translate(330,646);c.scale(pop,pop);
    c.fillStyle='rgba(255,210,63,.20)';c.beginPath();c.arc(0,-30,116,0,7);c.fill();
    c.fillStyle=P.yellow;c.strokeStyle=INK;c.lineWidth=9;
    c.beginPath();c.arc(0,-66,52,0,7);c.fill();c.stroke();
    c.fillStyle='#C9C2B4';fillRR(c,-20,-6,40,34,8,'#C9C2B4');
    c.strokeStyle=INK;c.lineWidth=7;c.strokeRect(-20,-6,40,34);
    c.lineWidth=6;c.beginPath();c.moveTo(-14,40);c.lineTo(14,40);c.stroke();
    c.restore();
  }
}

// --- SCENE 2: bedroom mirror, 3.40-6.80s ---
export function s02(c,f,t){
  bgRoom(c,f,t);
  const cx=612, cy=812, w=470, h=632;
  mirrorGlass(c,cx,cy,w,h);
  // reflection inside the glass
  c.save();
  rr(c,cx-w/2,cy-h/2,w,h,16);
  c.clip();
  c.fillStyle='#CFE3EC';c.fillRect(cx-w/2,cy-h/2,w,h);
  c.fillStyle='rgba(255,255,255,.55)';c.fillRect(cx-w/2,cy-h/2,w,h*0.34);
  c.save();c.scale(-1,1);
  bean(c,-cx,cy+h/2-6,0.66,{shirt:P.red,pants:P.denim,hair:'spiky',pose:'point',
    mouth:'grin',mood:'happy',look:[-0.15,0.0],talk:t*8});
  c.restore();
  c.fillStyle='rgba(190,220,235,.16)';c.fillRect(cx-w/2,cy-h/2,w,h);
  c.restore();
  // glass shine
  c.save();rr(c,cx-w/2,cy-h/2,w,h,16);c.clip();
  c.fillStyle='rgba(255,255,255,.30)';
  c.beginPath();c.moveTo(cx-w/2,cy+h*0.10);c.lineTo(cx+w/2-40,cy-h/2);c.lineTo(cx+w/2+40,cy-h/2+26);c.lineTo(cx-w/2+120,cy+h*0.52);c.closePath();c.fill();
  c.restore();
  // hero in front, pointing at himself in the glass
  bean(c,252,1640,1.04,{shirt:P.red,pants:P.denim,hair:'spiky',pose:'point',
    mouth:'talk',talk:t*6.2,mood:'happy',look:[0.85,-0.05]});
  // sparkles
  const sp=clamp((t-0.35)/0.5);
  c.strokeStyle='rgba(255,210,63,'+(0.9*sp)+')';c.lineWidth=8;c.lineCap='round';
  [[902,596],[944,664],[874,700]].forEach(([x,y],i)=>{
    c.globalAlpha=0.55+0.45*Math.sin(t*6+i);
    c.beginPath();c.moveTo(x-18,y-18);c.lineTo(x+18,y+18);c.moveTo(x+18,y-18);c.lineTo(x-18,y+18);c.stroke();
  });
  c.globalAlpha=1;
}

// --- SCENE 3: classroom, 6.80-10.0s ---
export function s03(c,f,t){
  bgClass(c,f,t);
  // teacher
  bean(c,252,1310,1.0,{shirt:P.blue,pants:'#2F3B55',hair:'cap',hairCol:'#5C4A3A',
    pose:'point',mouth:'talk',talk:t*7.2,mood:'happy',look:[0.35,0.1]});
  // student A raises hand
  bean(c,690,1700,0.82,{shirt:'#4EA66B',pants:'#3A4A66',hair:'flat',
    pose:'up',mouth:'grin',mood:'happy',look:[-0.45,-0.15],talk:t*9});
  desk(c,690,1516,0.92);
  // student B
  bean(c,930,1730,0.72,{shirt:P.orange,pants:'#3A4A66',hair:'spiky',
    pose:'idle',mouth:'smile',mood:'happy',look:[-0.6,-0.1],flip:true});
  desk(c,930,1580,0.80);
  // emphasis ring on the raised hand
  const hp=clamp((t-0.30)/0.55);
  if(hp>0.01&&hp<1){
    c.strokeStyle='rgba(255,210,63,'+(0.9*(1-hp))+')';c.lineWidth=10;
    c.beginPath();c.arc(733,1010,54+80*hp,0,7);c.stroke();
  }
}

export const DRAW={s01,s02,s03};