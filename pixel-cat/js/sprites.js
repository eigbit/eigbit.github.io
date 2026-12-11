// ===== 像素绘制：猫、家具、场景 =====
const SPR = {
  walk1:["............H..H..","............HHHH..",".T.........HHEHEH.","..T........HHHNHH.","..TTBBBBBBBHHHHH..","...BBBBBBBBBBBB...","...BBBBBBBBBBBB...","...UUUUUUUUUUUU...","...L.L......L.L...","...L.L......L.L..."],
  walk2:["............H..H..","............HHHH..",".T.........HHEHEH.","..T........HHHNHH.","..TTBBBBBBBHHHHH..","...BBBBBBBBBBBB...","...BBBBBBBBBBBB...","...UUUUUUUUUUUU...","....LL.....LL.....","....L.L....L.L...."],
  jump: ["............H..H..","............HHHH..",".T.........HHEHEH.","..T........HHHNHH.","..TTBBBBBBBHHHHH..","...BBBBBBBBBBBB...","...BBBBBBBBBBBB...","...UUUUUUUUUUUU...","..LL.........LL...",".L..............L."],
  sit:  [".........H..H.",".........HHHH.","........HHEHEH","........HHHNHH",".........HHHH.","........BBUUB.",".......BBBUUB.",".......BBBUUB.","......BBBBUUB.",".....BBBBBBBB.","..TTTBBBBBBBB.",".TT...LL.LL..."],
  sleep:["...........H..H.","....BBBBBBBHHHH.","..BBBBBBBBBHCHC.",".BBBBBBBBBBHHNH.","TBBBBBBBBBBBUUU.","TT.UUUUUUUUUUU..",".TTTTTTTTTT....."],
};
const WHITE='#f4f1ea';
function hash2(x,y,s){ let h=(x*374761393+y*668265263+s*982451653)|0; h=(h^(h>>>13))*1274126177|0; return ((h^(h>>>16))>>>0)/4294967296; }

function pixColor(cat,ch,x,y,w,hgt,frame){
  const C=COLORS[cat.color]||COLORS.orange; const p=cat.pattern;
  if(ch==='E'){ if(cat.blink) return '#3a2a2a'; if(cat.eyes==='odd') return x%2? '#4a9be8':'#e0a526'; return EYES[cat.eyes]||'#e0a526'; }
  if(ch==='N') return '#e88a9a';
  if(ch==='C') return '#3a2a2a';
  let base=C.base, dark=C.dark;
  if(p==='calico'){
    if(ch==='U'||ch==='L') return WHITE;
    const v=hash2(x>>1,y>>1,cat.seed||7); return v<0.3?'#e8923a':v<0.55?'#2b2a30':WHITE;
  }
  if(p==='point'){
    if(ch==='T'||ch==='L') return dark;
    if(ch==='H'){ const muzzle = frame==='sleep'? x>=w-4 : (x>=w-5 && y>=2); return muzzle?dark:'#efe3cc'; }
    return '#efe3cc';
  }
  if(p==='tuxedo'){
    if(ch==='U'||ch==='L') return WHITE;
    if(ch==='H' && y>=3 && x>=w-4) return WHITE;
  }
  if(p==='mitt'){ if(ch==='L') return WHITE; }
  if(p==='tabby'){
    if(ch==='B'||ch==='T'||(ch==='H'&&y<2)) return (x%3===0)?dark:base;
    if(ch==='U') return base;
  }
  if(ch==='U' && p==='solid') return base;
  return base;
}

// 绘制猫：x 为中心，y 为脚底
function drawCat(ctx,cat,x,y,frame,face,scale,outline=true){
  const spr=SPR[frame]||SPR.sit; const w=spr[0].length, h=spr.length; const s=scale;
  const x0=Math.round(x-w*s/2), y0=Math.round(y-h*s);
  const cols=[];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){ const ch=spr[j][i]; if(ch==='.')continue;
    const ii= face<0? (w-1-i): i; cols.push([ii,j,ch,i]); }
  if(outline){ ctx.fillStyle='rgba(40,25,20,.75)';
    for(const [ii,j] of cols){ const px=Math.round(x0+ii*s), py=Math.round(y0+j*s), pw=Math.round(x0+(ii+1)*s)-px, ph=Math.round(y0+(j+1)*s)-py;
      ctx.fillRect(px-1,py,pw+2,ph); ctx.fillRect(px,py-1,pw,ph+2); } }
  for(const [ii,j,ch,i] of cols){
    ctx.fillStyle=pixColor(cat,ch,i,j,w,h,frame);
    const px=Math.round(x0+ii*s), py=Math.round(y0+j*s);
    ctx.fillRect(px,py,Math.round(x0+(ii+1)*s)-px,Math.round(y0+(j+1)*s)-py);
  }
  return {x:x0,y:y0,w:w*s,h:h*s};
}

function R(ctx,c,x,y,w,h){ ctx.fillStyle=c; ctx.fillRect(Math.round(x),Math.round(y),w,h); }

// ===== 天空与光照 =====
function hourOf(t){ return (t%MIN_PER_DAY)/60; }
function skyColors(hr){
  if(hr<5||hr>=20.5) return ['#0e1430','#1d2550'];
  if(hr<6.5) return ['#3a3a6e','#e08a6a'];
  if(hr<17) return ['#5fb0e8','#bfe3f5'];
  if(hr<19) return ['#e9895a','#f5c26b'];
  return ['#3b2f5e','#c0607a'];
}
function darkness(hr){
  if(hr>=7&&hr<17) return 0; if(hr>=17&&hr<20) return (hr-17)/3*0.5;
  if(hr>=20||hr<5) return 0.5; return (7-hr)/2*0.5;
}
function drawSky(ctx,x,y,w,h,t){
  const hr=hourOf(t), [a,b]=skyColors(hr); const g=ctx.createLinearGradient(0,y,0,y+h); g.addColorStop(0,a); g.addColorStop(1,b);
  ctx.fillStyle=g; ctx.fillRect(x,y,w,h);
  if(hr<5.5||hr>=20){ for(let i=0;i<w*h/180;i++){ const sx=x+hash2(i,1,3)*w, sy=y+hash2(i,2,3)*h*0.8; const tw=(Math.sin(t*0.3+i)+1)/2;
      R(ctx,'rgba(255,255,230,'+(0.4+tw*0.6)+')',sx,sy,1,1);} R(ctx,'#f7f1c8',x+w*0.75,y+h*0.15,6,6); R(ctx,'#0e1430',x+w*0.75+2,y+h*0.15-1,5,5); }
  else if(hr>=6.5&&hr<19){ R(ctx,'#fff3b0',x+w*(0.15+(hr-6.5)/12*0.7),y+h*0.18,7,7);
    for(let i=0;i<3;i++){ const cx=x+((t*0.05+i*w/3)%(w+30))-15, cy=y+h*(0.2+i*0.15); R(ctx,'rgba(255,255,255,.85)',cx,cy,16,4); R(ctx,'rgba(255,255,255,.85)',cx+4,cy-3,8,3);} }
}

// ===== 室内房间 =====
function drawIndoor(ctx,room,t){
  for(let x=0;x<W;x+=16) R(ctx,(x/16)%2?room.wall:room.wall2,x,0,16,FLOOR);
  if(room.slope){ ctx.fillStyle='#3d2b1f'; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(120,0); ctx.lineTo(0,70); ctx.fill(); ctx.beginPath(); ctx.moveTo(W,0); ctx.lineTo(W-120,0); ctx.lineTo(W,70); ctx.fill(); }
  // 顶角线与护墙板
  R(ctx,'rgba(0,0,0,.18)',0,0,W,6); R(ctx,'rgba(255,240,220,.18)',0,6,W,2); R(ctx,'rgba(0,0,0,.1)',0,8,W,2);
  R(ctx,'rgba(0,0,0,.1)',0,FLOOR-46,W,42); R(ctx,'rgba(255,240,220,.16)',0,FLOOR-48,W,2); R(ctx,'rgba(0,0,0,.18)',0,FLOOR-46,W,1);
  for(let x=8;x<W;x+=48){ R(ctx,'rgba(0,0,0,.08)',x,FLOOR-40,38,1); R(ctx,'rgba(255,240,220,.08)',x,FLOOR-11,38,1); R(ctx,'rgba(0,0,0,.08)',x,FLOOR-40,1,30); R(ctx,'rgba(255,240,220,.07)',x+37,FLOOR-40,1,30); }
  // 窗户
  const wx=150,wy=34,ww=room.glass?150:84,wh=room.glass?100:70; const wx2=room.glass?117:wx;
  R(ctx,'#e9e2d0',wx2-4,wy-4,ww+8,wh+8); drawSky(ctx,wx2,wy,ww,wh,t);
  R(ctx,'#e9e2d0',wx2+ww/2-2,wy,4,wh); R(ctx,'#e9e2d0',wx2,wy+wh/2-2,ww,3); R(ctx,'#cfc6b0',wx2-6,wy+wh+2,ww+12,4);
  // 门
  R(ctx,'#4a3426',6,FLOOR-86,34,86); R(ctx,'#7a5638',9,FLOOR-83,28,83); R(ctx,'#e8c15a',31,FLOOR-44,3,3);
  // 踢脚线与地板
  R(ctx,'#3d2b1f',0,FLOOR-4,W,4);
  R(ctx,room.floor2,0,FLOOR,W,H-FLOOR);
  for(let y=FLOOR;y<H;y+=8){ for(let x=((y/8)%2)*24-24;x<W;x+=48){ R(ctx,room.floor,x,y,47,7); R(ctx,room.floor2,x,y+7,48,1); } }
  { const fg=ctx.createLinearGradient(0,FLOOR,0,H); fg.addColorStop(0,'rgba(0,0,0,.22)'); fg.addColorStop(.25,'rgba(0,0,0,0)'); fg.addColorStop(1,'rgba(0,0,0,.18)'); ctx.fillStyle=fg; ctx.fillRect(0,FLOOR,W,H-FLOOR); }
  if(room.tile){ for(let x=0;x<W;x+=24) R(ctx,'rgba(0,0,0,.08)',x,FLOOR,1,H-FLOOR); }
  // 墙上挂画
  R(ctx,'#3d2b1f',260+(room.id.length*7)%60,40,30,24); R(ctx,['#e8923a','#5fbf5a','#4a9be8','#e74c8c'][room.id.length%4],263+(room.id.length*7)%60,43,24,18);
}

// ===== 户外场景 =====
function drawOutdoor(ctx,room,t){
  drawSky(ctx,0,0,W,FLOOR,t);
  const hr=hourOf(t);
  // 远景楼房
  for(let i=0;i<8;i++){ const bx=i*52-10, bh=50+hash2(i,9,1)*50; R(ctx,'#7d8aa8',bx,FLOOR-30-bh,44,bh+30);
    for(let wy=FLOOR-24-bh;wy<FLOOR-34;wy+=10)for(let wx=bx+5;wx<bx+40;wx+=9){ const lit=(hr>18||hr<6)&&hash2(wx,wy,i)>0.45; R(ctx,lit?'#ffd97a':'#5d6a88',wx,wy,5,6);} }
  R(ctx,'#6aa84f',0,FLOOR-8,W,H-FLOOR+8);
  for(let x=0;x<W;x+=6) R(ctx,'#5a9a40',x+(x*7)%5,FLOOR-10-(x%3),2,4);
  if(room.scene==='garden'){
    R(ctx,'#a77b52',0,FLOOR+14,W,10);
    for(let i=0;i<14;i++){ const fx=20+i*26, c=['#e74c8c','#f5d142','#fff','#b388ff'][i%4]; R(ctx,'#3f7d2a',fx+2,FLOOR-6,1,6); R(ctx,c,fx,FLOOR-10,5,4);}
    // 秋千
    R(ctx,'#6b4a33',250,FLOOR-90,4,90); R(ctx,'#6b4a33',320,FLOOR-90,4,90); R(ctx,'#6b4a33',246,FLOOR-92,82,5);
    const sw=Math.sin(t*0.08)*6; R(ctx,'#ccc',272+sw,FLOOR-87,1,60); R(ctx,'#ccc',302+sw,FLOOR-87,1,60); R(ctx,'#c0392b',268+sw,FLOOR-28,40,4);
    // 路灯
    R(ctx,'#333',60,FLOOR-100,4,100); R(ctx,'#333',56,FLOOR-104,14,6);
    if(hr>17.5||hr<6.5){ const g=ctx.createRadialGradient(63,FLOOR-96,2,63,FLOOR-60,70); g.addColorStop(0,'rgba(255,220,120,.55)'); g.addColorStop(1,'rgba(255,220,120,0)'); ctx.fillStyle=g; ctx.fillRect(0,FLOOR-160,140,170);} 
    R(ctx,'#ffd97a',58,FLOOR-98,10,3);
  } else if(room.scene==='yard'){
    for(let x=0;x<W;x+=14){ R(ctx,'#e9dcc2',x,FLOOR-46,8,46); R(ctx,'#e9dcc2',x+2,FLOOR-50,4,4);} R(ctx,'#cbbd9f',0,FLOOR-36,W,4); R(ctx,'#cbbd9f',0,FLOOR-16,W,4);
    R(ctx,'#6b4a33',300,FLOOR-110,12,110); R(ctx,'#3f8a3a',266,FLOOR-150,80,50); R(ctx,'#4fa044',276,FLOOR-170,60,30);
    for(let i=0;i<4;i++) R(ctx,'#d44',280+i*15,FLOOR-130+(i%2)*10,4,4);
    R(ctx,'#4f9a3e',40,FLOOR-24,60,24); R(ctx,'#5fae4a',50,FLOOR-32,40,12);
    R(ctx,'#a0a0a0',150,FLOOR-14,40,14); R(ctx,'#5fb3d9',153,FLOOR-12,34,4);
  } else {
    R(ctx,'#5fb3d9',30,FLOOR+6,140,22); R(ctx,'#8fd0ee',40,FLOOR+10,40,2); R(ctx,'#8fd0ee',100,FLOOR+18,50,2);
    for(const tx of [10,200,330]){ R(ctx,'#6b4a33',tx+18,FLOOR-80,10,80); R(ctx,'#3f8a3a',tx,FLOOR-130,46,56); R(ctx,'#4fa044',tx+6,FLOOR-146,34,20);} 
    R(ctx,'#8b5a3a',230,FLOOR-22,70,5); R(ctx,'#8b5a3a',230,FLOOR-36,70,4); R(ctx,'#555',234,FLOOR-17,3,17); R(ctx,'#555',292,FLOOR-17,3,17);
  }
}

function drawButterflies(ctx,t,n,seed){
  for(let i=0;i<n;i++){ const bx=((t*0.6+i*97+seed)%(W+40))-20, by=FLOOR-40-Math.sin(t*0.05+i)*25-i*12; const f=Math.floor(t*0.8+i)%2;
    const c=['#fff','#f5d142','#b388ff'][i%3]; R(ctx,c,bx-(f?3:2),by,f?3:2,3); R(ctx,c,bx+1,by,f?3:2,3); R(ctx,'#333',bx,by,1,3);} }

function drawNight(ctx,t,lamps){
  const d=darkness(hourOf(t)); if(d<=0) return;
  ctx.fillStyle='rgba(15,18,50,'+d+')'; ctx.fillRect(0,0,W,H);
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(const lx of lamps){ const g=ctx.createRadialGradient(lx,FLOOR-66,2,lx,FLOOR-40,90); g.addColorStop(0,'rgba(255,200,110,'+(d*0.8)+')'); g.addColorStop(1,'rgba(255,200,110,0)'); ctx.fillStyle=g; ctx.fillRect(lx-100,FLOOR-170,200,200);} 
  ctx.restore();
}

// ===== 家具 =====
function drawFurn(ctx,f,t,extra){
  const x=f.x, y=FLOOR, id=f.id; const r=(c,a,b,w,h)=>R(ctx,c,a,b,w,h);
  switch(id){
    case 'bowl': r('#a93226',x+2,y-6,18,6); r('#e74c3c',x,y-8,22,3); if(extra&&extra.food){ r('#c58b4a',x+3,y-10,16,3); r('#8b5a2b',x+6,y-10,2,1); r('#8b5a2b',x+13,y-10,2,1);} break;
    case 'water': r('#cfd8dc',x+1,y-8,16,8); r('#7fc8f8',x+4,y-24,10,16); r('#b3e0fc',x+5,y-22,3,10); r('#90a4ae',x+3,y-26,12,3); r('#4a9be8',x+3,y-7,12,2); break;
    case 'litter': r('#5d7f95',x,y-10,30,10); r('#7ea3ba',x,y-12,30,3); r('#e3d3a8',x+3,y-13,24,2); if(extra&&extra.dirty>0){ for(let i=0;i<Math.min(5,Math.ceil(extra.dirty/20));i++) r('#6b4a2b',x+5+i*5,y-15,3,2);} break;
    case 'bedc': r('#7d3c98',x,y-10,34,10); r('#9b59b6',x+2,y-12,30,4); r('#e8d4f2',x+5,y-8,24,4); break;
    case 'sofa': r('#2e6b74',x,y-12,80,8); r('#3c8d93',x+4,y-22,72,10); r('#2e6b74',x+4,y-34,72,12); r('#2e6b74',x,y-28,8,20); r('#2e6b74',x+72,y-28,8,20); r('#4aa3a8',x+10,y-21,28,2); r('#4aa3a8',x+42,y-21,28,2); r('#3a2a1e',x+4,y-4,4,4); r('#3a2a1e',x+72,y-4,4,4);
      if(extra&&extra.scratched) for(let i=0;i<4;i++) r('#1b4a50',x+2+i*2,y-26+i,1,8); break;
    case 'tree': r('#8c6b4a',x,y-6,40,6); r('#d9c08f',x+18,y-94,6,88); for(let k=y-90;k<y-6;k+=4) r('#bba06f',x+18,k,6,1);
      r('#b9a0d0',x+4,y-30,30,4); r('#b9a0d0',x+12,y-62,26,4); r('#b9a0d0',x+2,y-94,24,4); r('#8f78a8',x+4,y-27,30,1); r('#8f78a8',x+12,y-59,26,1); r('#8f78a8',x+2,y-91,24,1);
      r('#ddd',x+34,y-58,1,10); r('#e74c8c',x+32,y-49,4,4); break;
    case 'post': r('#8c6b4a',x,y-4,16,4); r('#d9c08f',x+5,y-40,6,36); for(let k=y-38;k<y-4;k+=3) r('#bba06f',x+5,k,6,1); r('#b9a0d0',x+2,y-43,12,3); break;
    case 'shelf': r('#6b4428',x,y-110,44,110); r('#4a2e18',x+3,y-107,38,104);
      for(let s=0;s<4;s++){ const sy=y-107+s*26; r('#6b4428',x+3,sy+23,38,3); for(let b=0;b<6;b++){ const bh=14+((b*7+s*3)%8); r(['#c0392b','#2e86c1','#f1c40f','#27ae60','#8e44ad','#e67e22'][(b+s)%6],x+5+b*6,sy+23-bh,5,bh);} } break;
    case 'vase': r('#7a5a3c',x,y-26,30,26); r('#9b7550',x-1,y-28,32,3); r('#5c4330',x+4,y-20,22,1); r('#e8c15a',x+14,y-14,2,2);
      if(extra&&extra.broken){ r('#3e7cb1',x+34,y-3,5,3); r('#3e7cb1',x+42,y-2,4,2); r('#e9e2d0',x+39,y-4,3,2); r('#e74c8c',x+48,y-3,3,3); r('#3f7d2a',x+46,y-2,4,1);} 
      else { r('#3e7cb1',x+18,y-40,10,12); r('#3e7cb1',x+20,y-44,6,4); r('#e9e2d0',x+18,y-36,10,2); r('#3f7d2a',x+22,y-52,1,8); r('#e74c8c',x+20,y-55,5,4); r('#f5d142',x+25,y-50,3,3);} break;
    case 'plant': r('#b5651d',x+4,y-14,12,14); r('#8e4e16',x+3,y-15,14,3); r('#3f8a3a',x+2,y-34,8,20); r('#4fa044',x+9,y-40,9,26); r('#3f8a3a',x+6,y-46,6,14); break;
    case 'tank': r('#5a4636',x,y-30,46,30); r('#3d2f24',x+4,y-26,38,1); r('#3a8fbf',x+2,y-60,42,30); r('#5fb3d9',x+3,y-59,40,4); r('#c2a878',x+2,y-33,42,3);
      for(let i=0;i<3;i++){ const fx=x+6+((t*(0.5+i*0.2)+i*13)%32), fy=y-52+i*7; r(['#f39c12','#e74c3c','#f1c40f'][i],fx,fy,4,2); r(['#f39c12','#e74c3c','#f1c40f'][i],fx-2,fy-1,2,4);} 
      r('#3f8a3a',x+36,y-46,2,13); r('#2c3e50',x,y-62,46,3); break;
    case 'tv': r('#6b4a33',x,y-24,56,24); r('#4a3222',x+4,y-18,22,12); r('#4a3222',x+30,y-18,22,12); r('#222',x+8,y-70,40,28); const tc=['#3b5b8a','#4a7a5a','#8a4a6a'][Math.floor(t/20)%3]; r(tc,x+10,y-68,36,24); r('#222',x+26,y-42,4,4); break;
    case 'lamp': r('#444',x+6,y-60,2,58); r('#333',x+2,y-3,10,3); r('#f3d58a',x,y-72,14,12); r('#e0b85a',x,y-62,14,2); break;
    case 'yarn': r('#e74c8c',x+1,y-8,8,8); r('#c2185b',x+2,y-6,6,1); r('#c2185b',x+3,y-3,5,1); r('#e74c8c',x+8,y-1,6,1); break;
    case 'wand': r('#a0815c',x+2,y-2,8,2); r('#a0815c',x+8,y-18,2,16); r('#bbb',x+9,y-30,1,12); r('#4fc3f7',x+6,y-14-Math.abs(Math.sin(t*0.2))*4,4,5); break;
    case 'rug': r('#9c3d3d',x,y,70,6); r('#c45c5c',x+3,y+1,64,4); r('#e9c46a',x+10,y+2,50,1); break;
    case 'window': r('#e9e2d0',x-2,y-134,44,64); drawSky(ctx,x+2,y-130,36,56,t); r('#e9e2d0',x+19,y-130,2,56); r('#d9c08f',x-4,y-74,48,4); r('#b9a0d0',x,y-76,40,2); break;
    case 'fridge': r('#e8eef2',x,y-96,30,96); r('#c9d3da',x,y-60,30,2); r('#90a4ae',x+24,y-88,2,20); r('#90a4ae',x+24,y-52,2,24); r('#f39c12',x+6,y-84,6,6); break;
    case 'tub': r('#f5f7f8',x,y-24,66,20); r('#dfe6ea',x-1,y-26,68,3); r('#9fd3f0',x+4,y-23,58,3); r('#c9a646',x+4,y-4,4,4); r('#c9a646',x+58,y-4,4,4); r('#aaa',x+60,y-40,2,14); r('#aaa',x+54,y-40,8,2); break;
    case 'bedbig': r('#6b4028',x,y-46,6,46); r('#8b5a3a',x,y-20,90,14); r('#f0e6d8',x+2,y-26,86,8); r('#5b7fc4',x+32,y-27,56,10); r('#7d9ad6',x+32,y-27,56,2); r('#fff',x+8,y-31,20,6); r('#3a2a1e',x+84,y-6,4,6); break;
    case 'heater': r('#e5e5e5',x,y-30,30,26); for(let i=0;i<6;i++) r('#bdbdbd',x+3+i*5,y-28,1,22); r('#999',x+2,y-4,3,4); r('#999',x+25,y-4,3,4); break;
    case 'castle': r('#c8a06a',x,y-28,38,28); for(let i=0;i<5;i++) r('#c8a06a',x+i*8,y-33,5,5); r('#5a3a20',x+14,y-15,10,15); r('#a7814f',x+3,y-24,10,1); r('#a7814f',x+25,y-20,10,1); break;
  }
}
