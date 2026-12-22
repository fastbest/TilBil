// Joylar (har 20 yulduzda yangisi) va otiladigan narsalar (har 10 yulduzda yangisi). Jonli maxluq yoʻq.
var JOYLAR=["🌿","🏝️","🏜️","🌲","🌙","🚀"],JOY_NARX=20,TOSH_NARX=10;
// toplar yulduz bilan ochiladi; mevalar (100+) meva savatidan chiqadi
var TOPLAR=[0,1,3,5,6,7,8],MEVA=["🍎","🍊","🍉","🍓","🍌","🍇","🍋","🍒","🍐","🍍","🥝","🍑"];
function joyNo(y){return Math.floor((y||0)/JOY_NARX)%JOYLAR.length}
function ochiqTosh(y){return Math.min(TOPLAR.length,1+Math.floor((y||0)/TOSH_NARX))}
function qorongi(j){return j>=4}
function fonSahna(f,j){
 function gr(a,b,y0,y1){var g=f.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 function rang(c){f.fillStyle=c}
 function doira(x,y,r,c){rang(c);f.beginPath();f.arc(x,y,r,0,7);f.fill()}
 function tepa(p,c){rang(c);f.beginPath();f.moveTo(0,472);f.lineTo(0,p[0]);for(var i=1;i<p.length;i+=4)f.bezierCurveTo(p[i],p[i+1],p[i+2],p[i+3],i+4>=p.length?360:180,p[i+3]);f.lineTo(360,472);f.fill()}
 function osmon(a,b){rang(gr(a,b,0,470));f.fillRect(0,0,360,472)}
 function yer(a,b,c){rang(gr(a,b,470,560));f.fillRect(0,470,360,90);rang(c);f.fillRect(0,470,360,4)}
 function quyosh(x,y){doira(x,y,46,"rgba(255,226,120,.35)");doira(x,y,28,"#FFE27A")}
 function yulduzlar(n){for(var i=0;i<n;i++)doira((i*83+17)%360,(i*59+11)%400,.7+(i%3)*.6,"rgba(255,255,255,"+(.45+(i%4)*.15)+")")}
 function ot(c){f.strokeStyle=c;f.lineWidth=2;f.lineCap="round";for(var i=0;i<26;i++){var x=(i*37)%360+8,h=4+(i*7)%6,y=478+(i*13)%60;f.beginPath();f.moveTo(x,y);f.lineTo(x-2,y-h);f.moveTo(x+3,y);f.lineTo(x+5,y-h);f.stroke()}}
 function archa(x,y,s,c){rang("#7A5230");f.fillRect(x-4*s,y-14*s,8*s,14*s);rang(c);for(var i=0;i<3;i++){f.beginPath();f.moveTo(x,y-(88-i*22)*s);f.lineTo(x-(16+i*8)*s,y-(50-i*18)*s);f.lineTo(x+(16+i*8)*s,y-(50-i*18)*s);f.fill()}}
 if(j===1){osmon("#5CC6F2","#D9F5FF");quyosh(300,70);
  rang(gr("#2FA9DB","#7ADCEB",385,472));f.fillRect(0,385,360,87);
  f.strokeStyle="rgba(255,255,255,.6)";f.lineWidth=2;f.lineCap="round";for(var i=0;i<14;i++){var x=(i*71)%350,y=396+(i*17)%62;f.beginPath();f.moveTo(x,y);f.quadraticCurveTo(x+8,y-5,x+16,y);f.stroke()}
  rang("#A3643A");f.beginPath();f.moveTo(28,392);f.lineTo(84,392);f.lineTo(74,406);f.lineTo(38,406);f.fill();rang("#7A4526");f.fillRect(54,340,3,52);rang("#fff");f.beginPath();f.moveTo(58,342);f.lineTo(58,386);f.lineTo(86,386);f.fill();rang("#FF7A59");f.beginPath();f.moveTo(53,350);f.lineTo(53,386);f.lineTo(34,386);f.fill();
  yer("#F7DFA0","#E8C478","#FFF0C4");for(var i=0;i<30;i++)doira((i*47)%360,482+(i*19)%72,1.4,"rgba(170,125,60,.4)")}
 else if(j===2){osmon("#FFC46B","#FFEFCF");quyosh(295,80);
  tepa([420,60,360,130,390,240,430,300,370],"#F0C27F");tepa([445,70,440,120,425,230,400,320,440],"#E3A95F");
  rang("#D9A35A");f.beginPath();f.moveTo(20,440);f.lineTo(70,372);f.lineTo(120,440);f.fill();rang("#C48A45");f.beginPath();f.moveTo(70,372);f.lineTo(120,440);f.lineTo(82,440);f.fill();
  yer("#EDBE75","#D79E50","#F7D49A");f.strokeStyle="rgba(150,95,35,.35)";f.lineWidth=2;for(var i=0;i<9;i++){var x=(i*67)%330,y=486+(i*23)%66;f.beginPath();f.moveTo(x,y);f.quadraticCurveTo(x+16,y-6,x+34,y);f.stroke()}}
 else if(j===3){osmon("#A5DDE8","#E9F8E4");quyosh(300,70);
  for(var i=0;i<9;i++)archa(i*46-4,462-(i%2)*10,1.15,"#A9D3B0");for(var i=0;i<7;i++)archa(i*62+8,474,1+(i%3)*.18,"#7DBB8C");
  yer("#6FB65A","#4C9142","#4F9A45");ot("#3B7A34")}
 else if(j===4){osmon("#131B4D","#4A4F9C");yulduzlar(60);doira(292,76,44,"rgba(255,244,200,.12)");doira(292,76,28,"#FFF3C4");doira(304,68,24,"#232B66");
  tepa([430,60,380,130,400,240,400,320,380],"#2C3470");tepa([452,80,430,140,446,230,440,320,436],"#222958");
  yer("#3B6B57","#264A40","#4B8068");ot("#5B9A7E")}
 else if(j===5){osmon("#0B0B2B","#33205E");yulduzlar(90);
  doira(290,80,34,"#F29E5C");rang("rgba(190,95,45,.5)");f.beginPath();f.ellipse(290,72,32,5,0,0,7);f.fill();f.beginPath();f.ellipse(290,90,31,4,0,0,7);f.fill();f.strokeStyle="#F6D9A8";f.lineWidth=5;f.beginPath();f.ellipse(290,80,54,12,-.3,-.35,3.5);f.stroke();
  doira(62,120,17,"#5BA8F0");doira(56,115,6,"#74D08C");doira(70,126,5,"#74D08C");
  yer("#B9B7C9","#85829C","#D6D4E2");[[40,500,20],[130,530,26],[215,498,15],[290,528,24],[338,494,12]].forEach(function(q){rang("rgba(70,66,100,.35)");f.beginPath();f.ellipse(q[0],q[1],q[2],q[2]*.36,0,0,7);f.fill()})}
 else{osmon("#8ED2FF","#E4F5FF");quyosh(300,70);tepa([470,60,360,140,440,240,390,320,430],"#BFE0C6");tepa([470,90,425,170,458,240,440,330,455],"#A6D4A6");yer("#9BD46A","#74B84A","#6FB043");ot("#5E9C38")}
}
// Ochilgan narsani chizadi: 1 plyaj toʻpi 3 qor 5 basketbol 6 yulduz 7 olmos 8 sayyora
function narsa(c,t,r){var i,g;c.lineWidth=2;
 function aylana(f,s){c.beginPath();c.arc(0,0,r,0,7);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.stroke()}}

 if(t>=100){c.font=Math.round(r*2.1)+"px system-ui";c.textAlign="center";c.textBaseline="middle";c.fillStyle="#000";c.fillText(MEVA[t-100],0,r*.12);return}
 if(t===1){var R=["#FF5A5A","#fff","#FFC20E","#fff","#1CB0F6","#fff"];for(i=0;i<6;i++){c.beginPath();c.moveTo(0,0);c.arc(0,0,r,i*Math.PI/3,(i+1)*Math.PI/3);c.fillStyle=R[i];c.fill()}c.beginPath();c.arc(0,0,r,0,7);c.strokeStyle="#5B7C8D";c.stroke();c.beginPath();c.arc(0,0,r*.22,0,7);c.fillStyle="#fff";c.fill()}
 else if(t===3){g=c.createRadialGradient(-r*.3,-r*.4,1,0,0,r*1.1);g.addColorStop(0,"#fff");g.addColorStop(1,"#C4DEEF");aylana(g,"#8FB6CF");c.fillStyle="#A9CBE0";[[.3,.3],[-.4,.2],[.1,-.4]].forEach(function(q){c.beginPath();c.arc(q[0]*r,q[1]*r,r*.1,0,7);c.fill()})}
 else if(t===5){aylana("#EE7D2B","#6B3410");c.strokeStyle="#6B3410";c.beginPath();c.moveTo(-r,0);c.lineTo(r,0);c.moveTo(0,-r);c.lineTo(0,r);c.stroke();c.beginPath();c.arc(-r*1.25,0,r*.9,-.75,.75);c.stroke();c.beginPath();c.arc(r*1.25,0,r*.9,2.39,3.89);c.stroke()}
 else if(t===6){c.beginPath();for(i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.55:r*1.15;c[i?"lineTo":"moveTo"](Math.cos(a)*q,Math.sin(a)*q)}c.closePath();c.fillStyle="#FFD02E";c.fill();c.lineJoin="round";c.strokeStyle="#D69A00";c.stroke()}
 else if(t===7){c.lineJoin="round";c.beginPath();c.moveTo(-r*.6,-r*.75);c.lineTo(r*.6,-r*.75);c.lineTo(r*1.05,-r*.2);c.lineTo(0,r);c.lineTo(-r*1.05,-r*.2);c.closePath();c.fillStyle="#5AD1F5";c.fill();c.strokeStyle="#1787B0";c.stroke();c.fillStyle="#B9F0FF";c.beginPath();c.moveTo(-r*.6,-r*.75);c.lineTo(0,-r*.2);c.lineTo(r*.6,-r*.75);c.fill();c.lineWidth=1.3;c.beginPath();c.moveTo(-r*1.05,-r*.2);c.lineTo(r*1.05,-r*.2);c.moveTo(-r*.4,-r*.2);c.lineTo(0,r);c.lineTo(r*.4,-r*.2);c.stroke()}
 else{aylana("#A77BE8","#5F3BA0");c.strokeStyle="rgba(255,255,255,.45)";c.lineWidth=r*.16;c.beginPath();c.moveTo(-r*.8,-r*.25);c.quadraticCurveTo(0,0,r*.85,-r*.25);c.stroke();c.strokeStyle="#FFD98A";c.lineWidth=3;c.beginPath();c.ellipse(0,0,r*1.4,r*.4,-.25,-.3,3.45);c.stroke()}}

// Meva toʻla savat: oldida harf yozilgan taxtacha
function savatChiz(c,X,w,h,n){var t=-h/2+9,b=h/2,i,y;c.save();c.translate(X,0);
 c.lineCap="round";c.strokeStyle="#7A4A1E";c.lineWidth=6;c.beginPath();c.ellipse(0,t,w*.4,h*.52,0,Math.PI,0);c.stroke();c.strokeStyle="#B97B3C";c.lineWidth=2.5;c.stroke();
 // mevalar
 if(!n.ok)[[-.3,-3,-.35],[.3,-3,.35],[0,-9,0]].forEach(function(q){c.save();c.translate(q[0]*w,t+q[1]);c.rotate(q[2]);narsa(c,100+turMeva,w*.155);c.restore()});
 function shakl(){c.beginPath();c.moveTo(-w/2+2,t);c.lineTo(w/2-2,t);c.lineTo(w/2-9,b-7);c.quadraticCurveTo(w/2-10,b,w/2-17,b);c.lineTo(-w/2+17,b);c.quadraticCurveTo(-w/2+10,b,-w/2+9,b-7);c.closePath()}
 shakl();c.fillStyle=n.q?"#E35D5D":n.ok?"#58CC02":"#C98B48";c.fill();c.save();c.clip();
 // toʻqima naqsh
 c.fillStyle="rgba(90,50,10,.22)";for(y=0,i=t+4;i<b;i+=8,y++)for(var x=-w/2+(y%2?0:10);x<w/2;x+=20){c.beginPath();c.ellipse(x+5,i+4,8,3,0,0,7);c.fill()}
 c.restore();shakl();c.strokeStyle=n.q?"#A83232":n.ok?"#46A302":"#7A4A1E";c.lineWidth=3;c.stroke();
 c.fillStyle=n.q?"#C94848":n.ok?"#46A302":"#A66A2C";c.beginPath();c.rect(-w/2-2,t-4,w+4,8);c.fill();c.lineWidth=2;c.stroke();
 var pw=w*(HM?.72:.88),ph=h-23;c.fillStyle="#FFF6E0";c.beginPath();c.ellipse(0,(t+b)/2+4,pw/2,ph/2,0,0,7);c.fill();c.lineWidth=2;c.stroke();
 c.fillStyle="#4A2E12";c.textAlign="center";c.textBaseline="middle";matnYoz(c,n.w,0,(t+b)/2+(HM?5:4),HM?h*.56:h*.62,pw-(HM?10:14));c.restore()}
