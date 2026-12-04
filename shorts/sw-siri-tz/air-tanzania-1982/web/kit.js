// Altraware flat-vector kit — bright editorial palette, crisp canvas drawing
export const W = 1080, H = 1920;
export const P = {
  cream:'#FFF6E6', paper:'#FFEFD2', ink:'#14183A', ink2:'#24305E',
  yellow:'#FFD23F', red:'#EF3E36', teal:'#00A6A6', cobalt:'#2D5BFF',
  magenta:'#E23B8F', orange:'#FF7A1A', green:'#12B76A', violet:'#7C3AED',
  sky:'#BFE3FF', navy:'#0E1B3D', white:'#FFFFFF', skin:'#8A5A3B', skin2:'#6B4226',
};
export const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const seg=(f,a,b)=>clamp((f-a)/Math.max(1,b-a));
export const E={
  outCubic:p=>1-(1-p)**3,
  outQuint:p=>1-(1-p)**5,
  outExpo:p=>p>=1?1:1-2**(-10*p),
  inOut:p=>p<.5?2*p*p:1-((-2*p+2)**2)/2,
  outBack:(p,k=1.6)=>1+((p-1)**2)*((k+1)*(p-1)+k),
  outElastic:p=>p<=0?0:p>=1?1:(2**(-10*p))*Math.sin((p*10-0.75)*(2*Math.PI/3))+1,
};
export function rr(c,x,y,w,h,r){
  r=Math.min(r,Math.abs(w)/2,Math.abs(h)/2);
  c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
  c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
}
export function fillRR(c,x,y,w,h,r,col){rr(c,x,y,w,h,r);c.fillStyle=col;c.fill();}
export function card(c,x,y,w,h,r,col,shade='rgba(20,24,58,.18)',dy=14){
  c.save();c.shadowColor=shade;c.shadowBlur=34;c.shadowOffsetY=dy;
  fillRR(c,x,y,w,h,r,col);c.restore();
}
export function txt(c,str,x,y,size,col,o={}){
  c.save();
  c.font=`${o.w||900} ${size}px ${o.font||"'Arial Black','Segoe UI Black',sans-serif"}`;
  c.textAlign=o.align||'center';c.textBaseline=o.base||'middle';
  if(o.stroke&&o.sw){c.lineWidth=o.sw;c.strokeStyle=o.stroke;c.lineJoin='round';c.strokeText(str,x,y);}
  c.fillStyle=col;c.fillText(str,x,y);c.restore();
}
export function sunburst(c,cx,cy,R,n,rot,col,alpha=1){
  c.save();c.translate(cx,cy);c.rotate(rot);c.globalAlpha=alpha;c.fillStyle=col;
  for(let i=0;i<n;i+=2){c.beginPath();c.moveTo(0,0);c.arc(0,0,R,i*2*Math.PI/n,(i+1)*2*Math.PI/n);c.closePath();c.fill();}
  c.restore();
}
export function halftone(c,x,y,w,h,step,col,alpha=0.16,r=3.4){
  c.save();c.globalAlpha=alpha;c.fillStyle=col;
  for(let yy=y;yy<y+h;yy+=step)for(let xx=x;xx<x+w;xx+=step){c.beginPath();c.arc(xx+(yy/step%2?step/2:0),yy,r,0,7);c.fill();}
  c.restore();
}
export function gridFloor(c,f,horizon,col,alpha=0.35,pulse=0){
  c.save();c.globalAlpha=alpha;c.strokeStyle=col;c.lineWidth=3;
  const vx=W/2, vy=horizon;
  for(let i=-9;i<=9;i++){c.beginPath();c.moveTo(vx+i*54,vy);c.lineTo(vx+i*430,H+80);c.stroke();}
  for(let k=0;k<14;k++){
    const p=((k/14)+(f*0.0026))%1; const y=vy+(H-vy)*(p*p);
    c.globalAlpha=alpha*(0.25+0.75*p);
    c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();
  }
  if(pulse>0){c.globalAlpha=alpha*pulse;c.beginPath();c.moveTo(0,H*0.62);c.lineTo(W,H*0.62);c.stroke();}
  c.restore();
}
// ---------- stick figure ----------
function limb(c,x,y,a1,l1,a2,l2,w,col){
  const r1=a1*Math.PI/180, x1=x+Math.sin(r1)*l1, y1=y+Math.cos(r1)*l1;
  const r2=(a1+a2)*Math.PI/180, x2=x1+Math.sin(r2)*l2, y2=y1+Math.cos(r2)*l2;
  c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';
  c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.lineTo(x2,y2);c.stroke();
  return [x2,y2];
}
const POSE = {
  stand:{al:[14,-8],ar:[-14,8],ll:[10,-6],lr:[-10,6],lean:0,hip:-0.44},
  point:{al:[18,-14],ar:[-64,-26],ll:[9,-5],lr:[-11,7],lean:-2,hip:-0.44},
  wave :{al:[18,-12],ar:[-138,-34],ll:[8,-4],lr:[-9,5],lean:0,hip:-0.44},
  gun  :{al:[-46,-40],ar:[-66,-26],ll:[12,-6],lr:[-14,8],lean:-4,hip:-0.44},
  up   :{al:[152,-14],ar:[-152,14],ll:[10,-5],lr:[-12,6],lean:0,hip:-0.44},
  shock:{al:[62,-30],ar:[-62,30],ll:[14,-8],lr:[-16,8],lean:-7,hip:-0.44},
  sit  :{al:[46,-52],ar:[-42,48],ll:[86,-88],lr:[80,-84],lean:0,hip:-0.34,dx:0.10},
  crouch:{al:[34,34],ar:[-34,-34],ll:[62,-104],lr:[-58,96],lean:-10,hip:-0.30},
};
function gunProp(c,x,y,rot){
  c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=P.ink;
  c.fillRect(-0.03,-0.035,0.21,0.055);c.fillRect(0.02,0.005,0.055,0.115);c.restore();
}
export function stick(c,x,y,s,pose='stand',o={}){
  const q=POSE[pose]||POSE.stand;
  const coat=o.coat||P.cobalt, skin=o.skin||P.skin, ink=o.ink||P.ink;
  const band=o.band!==false;
  c.save();c.translate(x,y);c.scale(s,s);
  c.rotate((q.lean+(o.lean||0))*Math.PI/180);
  const w=0.075, lw=w*1.02;
  const hipY=q.hip, shY=-0.74, headY=-0.855, headR=0.082;
  // back leg + arm
  limb(c,0,hipY,q.ll[0],0.23,q.ll[1],0.22,lw,'#1B2540');
  limb(c,0,shY+0.06,q.al[0],0.17,q.al[1],0.16,lw,'#1B2540');
  // torso
  c.strokeStyle=coat;c.lineWidth=0.15;c.lineCap='round';
  c.beginPath();c.moveTo(0,hipY);c.lineTo(0,shY);c.stroke();
  // front leg
  limb(c,0,hipY,q.lr[0],0.23,q.lr[1],0.22,lw,ink);
  // front arm
  const hand=limb(c,0,shY+0.06,q.ar[0],0.17,q.ar[1],0.16,lw,skin);
  c.fillStyle=skin;c.beginPath();c.arc(hand[0],hand[1],0.045,0,7);c.fill();
  if(o.gun)gunProp(c,hand[0],hand[1],(q.ar[0]+q.ar[1]-10)*Math.PI/180);
  // head
  c.fillStyle=skin;c.beginPath();c.arc(0,headY,headR,0,7);c.fill();
  c.strokeStyle=ink;c.lineWidth=0.022;c.stroke();
  if(band){c.fillStyle=P.red;c.fillRect(-headR*1.02,headY-headR*0.62,headR*2.04,headR*0.46);}
  else {c.fillStyle='#1a1218';c.beginPath();c.arc(0,headY-headR*0.30,headR*0.9,Math.PI,Math.PI*2);c.fill();}
  // eyes
  c.fillStyle='#0B1024';
  c.beginPath();c.arc(headR*0.30,headY-0.004,0.011,0,7);c.fill();
  c.beginPath();c.arc(headR*0.30,headY-0.03,0.011,0,7);c.fill();
  c.restore();
  return hand;
}
// ---------- props ----------
export function plane(c,x,y,s,rot,col=P.white,acc=P.red){
  c.save();c.translate(x,y);c.rotate(rot*Math.PI/180);c.scale(s/1.35,s/1.35);
  c.fillStyle=col;c.strokeStyle=P.ink;c.lineWidth=0.035;
  c.beginPath();
  c.moveTo(-0.62,0.02);c.quadraticCurveTo(-0.68,-0.10,-0.50,-0.12);
  c.lineTo(0.42,-0.12);c.quadraticCurveTo(0.66,-0.10,0.66,0.0);
  c.quadraticCurveTo(0.64,0.10,0.44,0.12);c.lineTo(-0.50,0.12);
  c.quadraticCurveTo(-0.68,0.10,-0.62,0.02);c.closePath();c.fill();c.stroke();
  c.beginPath();c.moveTo(-0.10,-0.10);c.lineTo(0.10,-0.46);c.lineTo(0.26,-0.46);c.lineTo(0.10,-0.10);c.closePath();c.fillStyle=acc;c.fill();c.stroke();
  c.beginPath();c.moveTo(-0.10,0.10);c.lineTo(0.06,0.40);c.lineTo(0.22,0.40);c.lineTo(0.10,0.10);c.closePath();c.fill();c.stroke();
  c.beginPath();c.moveTo(-0.52,-0.06);c.lineTo(-0.60,-0.34);c.lineTo(-0.50,-0.34);c.lineTo(-0.44,-0.06);c.closePath();c.fill();c.stroke();
  c.fillStyle=P.cobalt;
  for(let i=0;i<4;i++){c.beginPath();c.arc(-0.20+i*0.14,-0.03,0.032,0,7);c.fill();}
  c.restore();
}
export function pin(c,x,y,s,col,label){
  c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-0.34,-0.62,0,-0.70);c.quadraticCurveTo(0.34,-0.62,0,0);c.closePath();c.fill();
  c.fillStyle=P.white;c.beginPath();c.arc(0,-0.50,0.13,0,7);c.fill();
  c.restore();
  if(label)txt(c,label,x,y-58*s,30,P.ink,{stroke:P.white,sw:10});
}
export function route(c,pts,p,col,width=9,dash=26){
  if(p<=0)return;
  c.save();c.lineCap='round';c.setLineDash([dash,dash*0.9]);c.lineDashOffset=-p*260;
  c.strokeStyle=col;c.lineWidth=width;
  c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
  for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];c.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2-70,b[0],b[1]);}
  c.stroke();c.restore();
}
export function badge(c,label,col=P.yellow,fg=P.ink,top=178){
  c.save();c.font=`900 40px 'Arial Black',sans-serif`;
  const w=c.measureText(label).width+86;
  card(c,W/2-w/2,top,w,96,48,col,'rgba(10,14,40,.28)',12);
  txt(c,label,W/2,top+50,40,fg);
  c.restore();
}
export function chip(c,x,y,w,h,label,col,fg=P.ink,size=34){
  fillRR(c,x-w/2,y-h/2,w,h,h/2,col);
  txt(c,label,x,y+2,size,fg);
}
export function eyebrow(c,text,y=150,col='rgba(20,24,58,.55)'){
  txt(c,'ALTRAWARE  •  '+text,W/2,y,30,col,{w:800});
}
export function emojiDot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill();}