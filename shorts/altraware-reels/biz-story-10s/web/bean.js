// bean-head cartoon cast — original flat-vector characters
export const INK = '#14161B';
export const P = {
  ink:INK, paper:'#FFF9F0', cream:'#F6EBDD', white:'#FFFFFF',
  red:'#E9453B', black:'#2A2D34', denim:'#3C5A99', skin:'#FFFFFF',
  grass:'#7CC576', grass2:'#5EA96A', sky:'#A8DCF5', sky2:'#D9F0FB',
  wood:'#C08048', wood2:'#8E5628', mint:'#CFE9D9', board:'#2F6B4F',
  yellow:'#FFD23F', blue:'#4A7BD6', brown:'#8B5A34', hair:'#1D1F26',
  pink:'#F7A8B8', orange:'#F58B3C', teal:'#23A6A6', shade:'rgba(20,22,27,.10)',
};
export const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const E={
  out: t=>1-Math.pow(1-t,3),
  in: t=>t*t*t,
  inOut: t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,
  back: t=>{const c1=1.9,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2);},
  outBack: t=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2);},
};
export function rr(c,x,y,w,h,r){
  r=Math.min(r,Math.abs(w)/2,Math.abs(h)/2);
  c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
  c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
}
export function fillRR(c,x,y,w,h,r,fill){rr(c,x,y,w,h,r);c.fillStyle=fill;c.fill();}
function limb(c,ax,ay,bx,by,bend,w,col){
  const mx=(ax+bx)/2,my=(ay+by)/2,dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy)||1;
  const nx=-dy/len,ny=dx/len;
  c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';
  c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(mx+nx*bend,my+ny*bend,bx,by);c.stroke();
}
function eye(c,x,y,r,look,mood){
  c.fillStyle=P.white;c.strokeStyle=INK;c.lineWidth=7;
  c.beginPath();c.ellipse(x,y,r*0.92,r,0,0,7);c.fill();c.stroke();
  const px=x+look[0]*r*0.26, py=y+look[1]*r*0.26;
  c.fillStyle=INK;c.beginPath();c.arc(px,py,r*0.38,0,7);c.fill();
  c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(px-r*0.12,py-r*0.14,r*0.10,0,7);c.fill();
}
function brow(c,x,y,r,mood){
  c.strokeStyle=INK;c.lineWidth=13;c.lineCap='round';
  c.beginPath();
  if(mood==='angry'){c.moveTo(x-r*0.7,y-8);c.lineTo(x+r*0.55,y+12);}
  else if(mood==='up'){c.moveTo(x-r*0.7,y+6);c.lineTo(x+r*0.6,y-16);}
  else {c.moveTo(x-r*0.7,y+2);c.lineTo(x+r*0.6,y-4);}
  c.stroke();
}
export function head(c,x,y,R,o={}){
  const look=o.look||[0,0], mood=o.mood||'happy', mouth=o.mouth||'smile', talk=o.talk||0;
  c.save();c.translate(x,y);
  if(o.flip)c.scale(-1,1);
  // ears
  c.fillStyle=P.white;c.strokeStyle=INK;c.lineWidth=8;
  [-1,1].forEach(s=>{c.beginPath();c.arc(s*R*0.96,R*0.05,R*0.17,0,7);c.fill();c.stroke();});
  // head
  c.beginPath();c.ellipse(0,0,R,R*1.03,0,0,7);c.fillStyle=P.white;c.fill();c.stroke();
  // hair
  const h=o.hair||'spiky', col=o.hairCol||P.hair;
  c.fillStyle=col;
  if(h==='spiky'){
    c.save();c.beginPath();c.ellipse(0,0,R,R*1.03,0,0,7);c.clip();
    c.beginPath();c.ellipse(0,-R*0.26,R*1.0,R*0.76,0,Math.PI,0);c.fill();
    c.restore();
    for(let i=0;i<5;i++){
      const bx=(-0.60+i*0.30)*R, tipx=bx+(i%2?0.12:-0.12)*R, tipy=(-1.30-(i%2?0.10:0.0))*R;
      c.beginPath();c.moveTo(bx-R*0.22,-R*0.30);c.quadraticCurveTo(bx-R*0.05,-R*0.95,tipx,tipy);
      c.quadraticCurveTo(bx+R*0.10,-R*0.90,bx+R*0.22,-R*0.30);c.closePath();c.fill();
    }
  } else if(h==='cap'){
    c.save();c.beginPath();c.ellipse(0,0,R,R*1.03,0,0,7);c.clip();
    c.beginPath();c.ellipse(0,-R*0.46,R*1.02,R*0.62,0,Math.PI,0);c.fill();c.restore();
    c.beginPath();c.ellipse(R*0.58,-R*0.50,R*0.70,R*0.16,-0.10,0,7);c.fill();
    c.fillStyle='#6E4526';c.beginPath();c.arc(R*0.05,-R*0.94,R*0.10,0,7);c.fill();
    c.fillStyle=col;
  } else if(h==='flat'){
    c.save();c.beginPath();c.ellipse(0,0,R,R*1.03,0,0,7);c.clip();
    c.beginPath();c.ellipse(0,-R*0.55,R*1.0,R*0.62,0,Math.PI,0);c.fill();c.restore();
  }
  // eyes + brows
  const ey=-R*0.02, ex=R*0.40, er=R*0.34;
  eye(c,-ex,ey,er,look,mood);eye(c,ex,ey,er,look,mood);
  brow(c,-ex,ey-er*1.22,er,mood);brow(c,ex,ey-er*1.22,er,mood);
  // mouth
  const my=R*0.44;
  c.strokeStyle=INK;c.lineWidth=10;c.lineCap='round';c.fillStyle=INK;
  if(mouth==='grin'||mouth==='talk'){
    const open=(mouth==='talk'?0.45+0.55*Math.abs(Math.sin(talk*Math.PI)):0.9);
    c.beginPath();c.ellipse(0,my,R*0.30,R*0.16+R*0.16*open,0,0,7);c.fill();
    c.fillStyle=P.pink;c.beginPath();c.ellipse(0,my+R*0.09*open,R*0.16,R*0.07*open,0,0,7);c.fill();
  } else if(mouth==='flat'){
    c.beginPath();c.moveTo(-R*0.20,my);c.lineTo(R*0.20,my);c.stroke();
  } else if(mouth==='smirk'){
    c.beginPath();c.moveTo(-R*0.16,my+R*0.03);c.quadraticCurveTo(R*0.10,my+R*0.16,R*0.30,my-R*0.04);c.stroke();
  } else {
    c.beginPath();c.moveTo(-R*0.26,my-R*0.02);c.quadraticCurveTo(0,my+R*0.24,R*0.26,my-R*0.02);c.stroke();
  }
  c.restore();
}
export function bean(c,x,feet,s,o={}){
  const R=118*s;
  const flip=!!o.flip;
  const hipY=o.hipY!=null?o.hipY:feet-206*s;
  const shoulderY=hipY-196*s;
  const headY=shoulderY-R*0.98;
  const pose=o.pose||'idle';
  const armCol=o.skin||INK, legCol=o.skin||INK;
  const ux=flip?-1:1;
  // legs
  const legs=[];
  if(o.sit){
    const kneeY=hipY+120*s, footY=feet;
    legs.push([[x-30*s,hipY],[x+96*s,hipY+96*s],[x+118*s,footY]]);
    legs.push([[x+30*s,hipY],[x+166*s,hipY+96*s],[x+196*s,footY]]);
  } else {
    const spread=pose==='wide'?128*s:74*s;
    legs.push([[x-32*s,hipY],[x-spread,feet]]);
    legs.push([[x+32*s,hipY],[x+spread,feet]]);
  }
  legs.forEach((L,i)=>{
    const a=L[0],b=L[L.length-1];
    const bend=(i?1:-1)*16*s*(o.sit?2.2:1);
    if(L.length===3){
      const k=L[1];
      limb(c,a[0],a[1],k[0],k[1],(i?1:-1)*26*s,30*s,legCol);
      limb(c,k[0],k[1],b[0],b[1],(i?-1:1)*8*s,30*s,legCol);
    } else {
      limb(c,a[0],a[1],b[0],b[1],bend,30*s,legCol);
    }
    // shoe
    c.save();c.translate(b[0]+10*s*ux,b[1]);c.rotate(o.sit?0.15:0);
    c.fillStyle=o.shoe||P.white;c.strokeStyle=INK;c.lineWidth=8*s;
    c.beginPath();c.ellipse(0,0,40*s,20*s,0,0,7);c.fill();c.stroke();
    c.strokeStyle='rgba(20,22,27,.25)';c.lineWidth=4*s;
    c.beginPath();c.moveTo(-16*s,-4*s);c.lineTo(10*s,-4*s);c.stroke();
    c.restore();
  });
  // torso
  const tw=196*s, collar=o.collar||o.shirt;
  c.save();
  fillRR(c,x-tw/2,shoulderY-6*s,tw,hipY-shoulderY+54*s,44*s,o.shirt||P.red);
  c.restore();
  if(o.pants){
    fillRR(c,x-tw/2+6*s,hipY-10*s,tw-12*s,64*s,26*s,o.pants);
  }
  // arms
  const sh=[x-tw*0.40*s+0,shoulderY+22*s];
  const shx=x+tw*0.40*s;
  const A=[shx,shoulderY+22*s];
  const targets={
    idle:[x+150*s,hipY-6*s],
    point:[x+286*s,headY+46*s],
    up:[x+236*s,headY-268*s],
    hips:[x+112*s,hipY-26*s],
    shrug:[x+188*s,shoulderY+16*s],
    wave:[x+208*s,headY-170*s],
    reach:[x+250*s,shoulderY+70*s],
  };
  const H=targets[pose]||targets.idle;
  // back arm
  const Bk=[x-tw*0.40*s,shoulderY+26*s];
  const Hb=[x-tw*0.40*s-58*s,hipY-10*s];
  limb(c,Bk[0],Bk[1],Hb[0],Hb[1],20*s,26*s,armCol);
  c.beginPath();c.arc(Hb[0],Hb[1],17*s,0,7);c.fill();
  // head
  head(c,x,headY,R,{hair:o.hair,mood:o.mood,mouth:o.mouth,talk:o.talk,look:o.look,flip:flip,hairCol:o.hairCol});
  if(pose==='up'){
    const ex=x+150*s, ey=shoulderY-40*s;
    limb(c,A[0],A[1],ex,ey,-18*s,26*s,armCol);
    limb(c,ex,ey,H[0],H[1],10*s,26*s,armCol);
    c.fillStyle=armCol;c.beginPath();c.arc(H[0],H[1],17*s,0,7);c.fill();
    c.strokeStyle=armCol;c.lineWidth=11*s;c.lineCap='round';
    for(let k=-1;k<=1;k++){
      c.beginPath();c.moveTo(H[0],H[1]);c.lineTo(H[0]+k*16*s,H[1]-30*s);c.stroke();
    }
  } else {
    limb(c,A[0],A[1],H[0],H[1],-34*s,26*s,armCol);
    c.fillStyle=armCol;c.beginPath();c.arc(H[0],H[1],17*s,0,7);c.fill();
  }
  return {headY,R,hipY,shoulderY};
}
export function shadow(c,x,y,w,h){
  c.fillStyle='rgba(20,22,27,.13)';c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill();
}