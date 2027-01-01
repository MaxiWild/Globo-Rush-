"use strict";
// Силуэты городов на горизонте

/* Силуэты городов на горизонте: y = линия земли слоя */
const LAND_H = 330, tri = (g,x1,x2,y,h,c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x1,y); g.lineTo((x1+x2)/2,y-h); g.lineTo(x2,y); g.fill(); };
function rect(g,x,y,w,h,c){ g.fillStyle = c; g.fillRect(x,y-h,w,h); }
function lights(g,x,y,w,h,c='rgba(255,226,140,.8)'){ if(farLights){ farLights.push([x,y,w,h,c]); return; } g.fillStyle = c; for(let r=8;r<h-6;r+=11) for(let k=5;k<w-5;k+=9) if((k*5+r*3)%7<3) g.fillRect(x+k,y-h+r,4,5); }
const LANDMARKS = {
  poznan(g,y){
    const b = '#b0705c', d = '#8a5246', s = '#5f8f86', w = '#f6f9fc';
    rect(g,430,y,200,125,b); tri(g,484,576,y-125,58,b); for(const x of [424,576]){ rect(g,x,y,60,205,b); rect(g,x+48,y,12,205,d); g.fillStyle = s; g.beginPath(); g.moveTo(x-4,y-205); g.quadraticCurveTo(x+4,y-236,x+20,y-240); g.lineTo(x+40,y-240); g.quadraticCurveTo(x+56,y-236,x+64,y-205); g.fill(); rect(g,x+22,y-238,16,20,b); tri(g,x+18,x+42,y-257,46,s); rect(g,x-4,y-203,68,5,w); }      // собор на Тумском острове
    g.fillStyle = 'rgba(60,26,22,.45)'; for(const x of [442,594]) for(let k=0;k<4;k++) g.fillRect(x,y-186+k*40,14,24); g.beginPath(); g.arc(530,y-104,15,0,7); g.fill();
    const c = '#a9a59c', e = '#8b877f'; rect(g,900,y,300,96,c); rect(g,896,y-96,308,7,w); rect(g,1000,y,70,215,c); rect(g,1058,y,12,215,e); for(const x of [996,1052]) tri(g,x,x+22,y-213,30,e); tri(g,1006,1064,y-215,62,e); tri(g,1022,1048,y-249,28,w); disc(g,1035,y-172,14,'#f3ecd8',false); rect(g,1034,y-172,2.5,11,'#3a3a44');       // Императорский замок
    rect(g,1160,y,46,140,c); tri(g,1156,1210,y-140,40,e); lights(g,904,y,90,84); lights(g,1074,y,82,84);
    rect(g,1450,y,130,170,'#dfe3e6'); rect(g,1562,y,18,170,'#b9c2ca'); rect(g,1472,y-170,86,16,'#cfd6db'); rect(g,1448,y-170,134,5,w); for(let r=0;r<8;r++) for(let x=1456;x<1574;x+=11) rect(g,x,y-150+r*20,7,12,(x+r*3)%4?'#7f95a8':'#ffdf94');      // Окронгляк
    rect(g,1830,y,210,110,'#a5503f'); for(let k=0;k<4;k++) tri(g,1830+k*52,1882+k*52,y-110,30,'#a5503f'); rect(g,1826,y-108,218,5,w); lights(g,1832,y,206,104); rect(g,1990,y,26,235,'#8f4336'); rect(g,1986,y-228,34,7,w);                 // Старый Бровар
  },
  warszawa(g,y){
    const c = '#51447f', d = '#2a2350';
    for(const [w,b,h] of [[190,0,130],[120,130,40],[74,170,70],[48,240,26],[26,266,18]]){ rect(g,520-w/2,y-b,w,h,c); lights(g,520-w/2,y-b,w,h); rect(g,520+w/2-7,y-b,7,h,d); }      // Дворец культуры
    tri(g,510,530,y-284,44,c);
    g.fillStyle = '#3f5d95'; g.beginPath(); g.moveTo(1080,y); g.lineTo(1092,y-250); g.lineTo(1160,y-290); g.lineTo(1172,y); g.fill(); lights(g,1096,y,64,240,'rgba(150,220,255,.75)');
    g.fillStyle = '#4b4f8f'; g.beginPath(); g.moveTo(1440,y); g.lineTo(1440,y-190); g.quadraticCurveTo(1490,y-300,1545,y-280); g.lineTo(1545,y); g.fill(); lights(g,1446,y,94,186,'rgba(255,170,220,.7)');
    rect(g,1860,y,80,230,'#46407c'); lights(g,1860,y,80,230); rect(g,1896,y-230,6,40,d);
  },
  krakow(g,y){
    const c = '#a3694f', d = '#7d4a38';
    rect(g,440,y,190,120,c); rect(g,440,y,48,215,c); rect(g,582,y,48,185,c); rect(g,480,y,8,215,d); rect(g,622,y,8,185,d);                 // Мариацкий костёл
    tri(g,436,492,y-215,70,'#5c5a63'); tri(g,440,450,y-215,34,'#5c5a63'); tri(g,478,488,y-215,34,'#5c5a63'); tri(g,578,634,y-185,34,'#5c5a63'); tri(g,488,582,y-120,52,d);
    g.fillStyle = 'rgba(60,30,24,.5)'; for(const x of [456,598]) for(let k=0;k<4;k++) g.fillRect(x,y-165+k*36,14,20);
    g.fillStyle = '#9aa277'; g.beginPath(); g.moveTo(1010,y); g.quadraticCurveTo(1060,y-88,1130,y-94); g.lineTo(1420,y-94); g.quadraticCurveTo(1490,y-80,1530,y); g.fill();      // Вавель на холме
    rect(g,1110,y-90,290,64,'#c79a72'); for(const [x,w,h] of [[1120,42,130],[1225,34,150],[1350,46,118]]){ rect(g,x,y-90,w,h,c); g.fillStyle = '#5f8a78'; g.beginPath(); g.arc(x+w/2,y-90-h,w/2+3,Math.PI,0); g.fill(); tri(g,x+w/2-4,x+w/2+4,y-88-h-w/2,28,'#5f8a78'); }
    g.fillStyle = 'rgba(60,30,24,.4)'; for(let x=1172;x<1390;x+=22) g.fillRect(x,y-140,9,18);
    rect(g,1830,y,150,150,c); for(let x=1826;x<1984;x+=24) rect(g,x,y-150,14,14,c); for(const x of [1836,1896,1956]) tri(g,x-10,x+22,y-160,46,'#5c5a63');
  },
  gdansk(g,y){
    const c = '#a85a46', d = '#7c3f33';
    rect(g,430,y,250,130,c); rect(g,430,y,86,240,c); rect(g,504,y,12,240,d); tri(g,428,472,y-240,28,d); tri(g,474,518,y-240,28,d); for(const x of [560,620,680]) tri(g,x-12,x+12,y-130,64,d);         // Мариинский костёл
    g.fillStyle = 'rgba(50,24,20,.45)'; for(let k=0;k<4;k++) g.fillRect(464,y-216+k*48,18,28);
    rect(g,1130,y,54,150,c); rect(g,1240,y,54,150,c); rect(g,1150,y-60,126,170,'#4b3a35'); g.fillStyle = '#3b2d2a'; g.beginPath(); g.moveTo(1140,y-226); g.lineTo(1212,y-276); g.lineTo(1286,y-226); g.fill(); rect(g,1200,y-150,130,20,'#3b2d2a'); rect(g,1322,y-90,3,60,'#2a2220');     // Журав
    for(const [x,col] of [[1640,'#3f8f6d'],[1860,'#d9a02f']]){ g.strokeStyle = col; g.lineWidth = 9; g.beginPath(); g.moveTo(x,y); g.lineTo(x+30,y-190); g.lineTo(x+60,y); g.moveTo(x+30,y-190); g.lineTo(x+140,y-262); g.moveTo(x+30,y-190); g.lineTo(x-34,y-212); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(x+136,y-260); g.lineTo(x+136,y-150); g.stroke(); }
  },
  zakopane(g,y){
    const p = [[-60,90],[90,210],[190,150],[330,285],[450,190],[560,255],[690,150],[820,240],[930,200],[1080,318],[1190,235],[1260,262],[1380,150],[1520,270],[1640,185],[1780,300],[1910,190],[2040,240],[2260,90]];
    g.fillStyle = '#7f86b8'; g.beginPath(); g.moveTo(-60,y+130); for(const [x,h] of p) g.lineTo(x,y+30-h); g.lineTo(2260,y+130); g.fill();
    p.forEach(([x,h],i) => { if(h<200) return; const [lx,lh] = p[i-1], [rx,rh] = p[i+1], a = .38, top = y+30-h;            // снег на вершинах
      g.fillStyle = '#f4f0fa'; g.beginPath(); g.moveTo(x,top); const r = [x+(rx-x)*a, top+(h-rh)*a], l = [x+(lx-x)*a, top+(h-lh)*a];
      g.lineTo(...r); g.lineTo(x+(r[0]-x)*.45,r[1]-6); g.lineTo(x+4,top+(h-Math.min(lh,rh))*a+10); g.lineTo(x+(l[0]-x)*.5,l[1]-8); g.lineTo(...l); g.fill();
      g.fillStyle = 'rgba(70,70,130,.22)'; g.beginPath(); g.moveTo(x,top); g.lineTo(rx,y+30-rh); g.lineTo(x+20,y+30); g.fill(); });
    g.strokeStyle = '#3c3a55'; g.lineWidth = 3; g.beginPath(); g.moveTo(1080,y-286); g.lineTo(1080,y-312); g.moveTo(1072,y-304); g.lineTo(1088,y-304); g.stroke();       // крест на Гевонте
    rect(g,0,y+400,2200,381,'#4a656e');
    for(let x=-10,k=0;x<2210;x+=26,k++) tri(g,x-20,x+20,y+20,58+(k*37)%40,k%2?'#4e6a72':'#44606a');
  },
  wroclaw(g,y){
    const c = '#b5654a', d = '#8a4634', s = '#4f7d78';
    rect(g,440,y,170,120,c); for(const x of [440,556]){ rect(g,x,y,54,190,c); rect(g,x+44,y,10,190,d); tri(g,x-3,x+57,y-190,104,s); } tri(g,494,556,y-120,50,d);      // собор
    rect(g,1110,y,250,110,'#cf9a62'); for(const [x,w,h] of [[1110,84,70],[1194,92,110],[1286,74,64]]) tri(g,x,x+w,y-110,h,'#b0723f'); rect(g,1346,y,40,210,c); tri(g,1342,1390,y-210,54,s);            // ратуша
    g.fillStyle = 'rgba(70,30,20,.45)'; for(let x=1126;x<1336;x+=30) g.fillRect(x,y-86,13,28);
    rect(g,1780,y,74,300,'#7f93a8'); rect(g,1836,y,18,300,'#66788c'); rect(g,1740,y,150,96,'#8fa1b3'); lights(g,1780,y,54,290,'rgba(255,240,200,.6)');            // Sky Tower
  },
  katowice(g,y){
    g.fillStyle = '#7d8794'; g.beginPath(); g.moveTo(400,y-150); g.lineTo(800,y-150); g.lineTo(708,y-66); g.lineTo(492,y-66); g.fill(); rect(g,520,y,160,70,'#5b6472');        // Сподек
    g.fillStyle = '#98a3b0'; g.beginPath(); g.ellipse(600,y-150,200,34,0,Math.PI,0); g.fill(); g.fillStyle = 'rgba(255,226,140,.85)'; for(let x=420;x<790;x+=22) g.fillRect(x,y-142,12,6);
    g.strokeStyle = '#4a3f45'; g.lineWidth = 9; g.beginPath(); g.moveTo(1180,y); g.lineTo(1214,y-250); g.lineTo(1262,y-250); g.lineTo(1290,y); g.moveTo(1262,y-250); g.lineTo(1400,y); g.stroke(); g.lineWidth = 4;
    g.beginPath(); for(let k=1;k<5;k++){ g.moveTo(1180+k*7,y-k*50); g.lineTo(1290-k*6,y-(k-1)*50-6); } g.stroke(); for(const x of [1214,1262]){ g.lineWidth = 6; g.beginPath(); g.arc(x,y-262,25,0,7); g.moveTo(x-25,y-262); g.lineTo(x+25,y-262); g.moveTo(x,y-287); g.lineTo(x,y-237); g.stroke(); }     // шахтный копёр
    for(const [x,h] of [[1700,240],[1780,280],[1860,220]]){ g.fillStyle = '#7a4a40'; g.beginPath(); g.moveTo(x,y); g.lineTo(x+8,y-h); g.lineTo(x+30,y-h); g.lineTo(x+38,y); g.fill(); rect(g,x+7,y-h+30,24,12,'#d8d0cc'); g.fillStyle = 'rgba(190,180,185,.35)'; for(let k=0;k<4;k++){ g.beginPath(); g.arc(x+22+k*18,y-h-8-k*9,12+k*5,0,7); g.fill(); } }
  }
};
