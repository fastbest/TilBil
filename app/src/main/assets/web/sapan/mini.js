// Har 10 ta toʻgʻri zarbadan keyin kichik oʻyin: harfni barmoq bilan chizish yoki sharlarni yorish
var miniNavbat=0;try{miniNavbat=+(localStorage.getItem("harf_mini")||0)||0}catch(e){}
function miniOch(tugadi){
 var d=document.getElementById("mini"),c=document.getElementById("miniC"),x=c.getContext("2d");d.className="on";
 var r=c.getBoundingClientRect(),w=r.width,h=r.height,q=Math.min(2,window.devicePixelRatio||1);c.width=w*q;c.height=h*q;x.setTransform(q,0,0,q,0,0);
 var harf=mashqRoyxat()[0],m={harf:harf,x:x,w:w,h:h,q:q,tugadi:tugadi,tamom:false,zarra:[],tur:HM?miniNavbat%2:1};MINI=m;
 miniNavbat++;try{localStorage.setItem("harf_mini",miniNavbat)}catch(e){}
 if(m.tur===0)chizTayyor(m);else sharTayyor(m);
 miniNuqta(0);setTimeout(function(){if(MINI===m)ovozChal(harf)},350);m.old=0;requestAnimationFrame(function f(t){if(MINI!==m)return;var dt=Math.min(.033,m.old?(t-m.old)/1000:.016);m.old=t;m.qadam(dt);
  m.zarra.forEach(function(z){z.vy+=500*dt;z.x+=z.vx*dt;z.y+=z.vy*dt;z.h-=dt*.8;x.globalAlpha=Math.max(0,z.h);x.fillStyle=z.r;x.beginPath();x.arc(z.x,z.y,4.5,0,7);x.fill()});x.globalAlpha=1;m.zarra=m.zarra.filter(function(z){return z.h>0});requestAnimationFrame(f)})}
function miniNuqta(n){var s="";for(var i=0;i<5;i++)s+='<i class="'+(i<n?"on":"")+'"></i>';document.getElementById("miniN").innerHTML=s}
function miniYop(){if(!MINI)return false;var t=MINI.tugadi;MINI=null;document.getElementById("mini").className="";t();return true}
function miniYutdi(m){if(m.tamom)return;m.tamom=true;miniNuqta(5);bayramSes();titra([50,50,90]);yulduzQosh(3);for(var i=0;i<60;i++)miniPat(m,m.w*Math.random(),m.h*.25,1);setTimeout(function(){ovozChal(m.harf)},700);setTimeout(function(){if(MINI===m)miniYop()},2300)}
function miniPat(m,X,Y,n){for(var i=0;i<n;i++)m.zarra.push({x:X,y:Y,vx:(Math.random()-.5)*300,vy:-Math.random()*280,h:1.2,r:["#FF5A5A","#FFC20E","#58CC02","#1CB0F6","#A77BE8"][Math.floor(Math.random()*5)]})}
// --- chizish ---
function chizTayyor(m){var L2=document.createElement("canvas"),B=document.createElement("canvas"),W2=m.w,H2=m.h;
 [L2,B].forEach(function(c){c.width=W2*m.q;c.height=H2*m.q;c.getContext("2d").setTransform(m.q,0,0,m.q,0,0)});
 var l=L2.getContext("2d",{willReadFrequently:true}),b=B.getContext("2d"),o=Math.min(W2,H2),s=o*.8,g=harfi(m.harf);
 l.textAlign="left";l.textBaseline="alphabetic";l.font=s+"px "+SHRIFT;var e=l.measureText(g),bw=e.actualBoundingBoxLeft+e.actualBoundingBoxRight,bh=e.actualBoundingBoxAscent+e.actualBoundingBoxDescent;
 s*=Math.min(W2*.76/bw,H2*.62/bh,2.4);l.font=s+"px "+SHRIFT;e=l.measureText(g);
 var gx=(W2-(e.actualBoundingBoxRight-e.actualBoundingBoxLeft))/2,gy=(H2+e.actualBoundingBoxAscent-e.actualBoundingBoxDescent)/2;
 l.lineJoin="round";l.lineWidth=o*.035;l.strokeStyle=l.fillStyle=["#DDE6EC","#DFCFAC","#46527A"][rang];l.strokeText(g,gx,gy);l.fillText(g,gx,gy);
 // namuna nuqtalari va boʻlaklar (harfning nuqtasi ham albatta chizilishi kerak)
 var D=7,P={},px=l.getImageData(0,0,L2.width,L2.height).data,n=0;for(var y=0;y<H2;y+=D)for(var X=0;X<W2;X+=D){var k=(Math.floor(y*m.q)*L2.width+Math.floor(X*m.q))*4+3;if(px[k]>128)P[X/D+","+y/D]={x:X,y:y,ok:false,g:-1}}
 var G2=[];Object.keys(P).forEach(function(k){if(P[k].g>=0)return;var st=[k],t=[];P[k].g=G2.length;while(st.length){var a=st.pop();t.push(P[a]);var z=a.split(",");for(var i=-1;i<2;i++)for(var j=-1;j<2;j++){var u=(+z[0]+i)+","+(+z[1]+j);if(P[u]&&P[u].g<0){P[u].g=G2.length;st.push(u)}}}G2.push(t)});
 m.bolak=G2;var R=Math.max(24,o*.085),oxir=null;
 m.bos=function(p){oxir=p;m.sur(p)};
 m.sur=function(p){if(!oxir||m.tamom)return;b.strokeStyle="#FF9600";b.lineWidth=R*2;b.lineCap="round";b.beginPath();b.moveTo(oxir.x,oxir.y);b.lineTo(p.x+.01,p.y);b.stroke();
  var dx=p.x-oxir.x,dy=p.y-oxir.y,N=Math.ceil(Math.hypot(dx,dy)/8)||1;for(var i=0;i<=N;i++){var ax=oxir.x+dx*i/N,ay=oxir.y+dy*i/N;G2.forEach(function(t){t.forEach(function(v){if(!v.ok&&Math.hypot(v.x-ax,v.y-ay)<R)v.ok=true})})}
  oxir=p;var eng=1,ja=0,jo=0;G2.forEach(function(t){var u=t.filter(function(v){return v.ok}).length;ja+=t.length;jo+=u;eng=Math.min(eng,u/t.length/.8)});
  miniNuqta(Math.min(4,Math.floor(jo/ja*5)));if(eng>=1&&jo/ja>.86){b.fillStyle="#58CC02";b.fillRect(0,0,W2,H2);miniYutdi(m)}};
 m.qoy=function(){oxir=null};
 var v=document.createElement("canvas");v.width=B.width;v.height=B.height;var vx=v.getContext("2d");
 m.qadam=function(){m.x.clearRect(0,0,W2,H2);m.x.drawImage(L2,0,0,W2,H2);vx.globalCompositeOperation="source-over";vx.clearRect(0,0,v.width,v.height);vx.drawImage(B,0,0);vx.globalCompositeOperation="destination-in";vx.drawImage(L2,0,0);m.x.drawImage(v,0,0,W2,H2)}}
// --- sharlar ---
function sharTayyor(m){var S=[],kut=0,sanoq=0,R=Math.min(46,m.w*.125),RANG=["#FF5A5A","#FF9600","#A77BE8","#1C9BE0","#2FA84F"],ketma=0;
 function yangiShar(){ketma++;var t=ketma%2===1||!S.some(function(s){return s.w===m.harf}),w=m.harf;for(var u2=0;u2<30&&!t&&harfi(w)===harfi(m.harf);u2++)w=HARF[Math.floor(Math.random()*HARF.length)][0];
  var X,u=0;do{X=R+6+Math.random()*(m.w-2*R-12);u++}while(u<20&&S.some(function(s){return s.y>m.h-R*2&&Math.abs(s.x0-X)<R*2}));S.push({w:w,x0:X,x:X,y:m.h+R,f:Math.random()*6,r:RANG[ketma%5],v:55+Math.random()*22,sil:0})}
 m.sharlar=S;
 m.bos=function(p){if(m.tamom)return;for(var i=S.length-1;i>=0;i--){var s=S[i];if(Math.hypot((p.x-s.x),(p.y-s.y)/1.15)<R+8){if(s.w===m.harf){S.splice(i,1);sanoq++;miniNuqta(sanoq);miniPat(m,s.x,s.y,14);dingSes();titra(30);if(sanoq>=5)miniYutdi(m)}else{s.sil=1;xatoSes();ovozChal(m.harf)}return}}};
 m.sur=m.qoy=function(){};
 m.qadam=function(dt){var x=m.x;x.clearRect(0,0,m.w,m.h);kut-=dt;if(kut<=0&&!m.tamom&&S.length<8){yangiShar();kut=1.05}
  for(var i=S.length-1;i>=0;i--){var s=S[i];s.y-=s.v*dt;s.f+=dt;s.sil=Math.max(0,s.sil-dt*2);s.x=s.x0+Math.sin(s.f)*5+Math.sin(s.sil*30)*s.sil*9;if(s.y<-R*2.6){S.splice(i,1);continue}sharChiz(x,s.x,s.y,R,R*1.15,s.r,s.w,R*1.05,R*1.3)}}}
function sharChiz(x,X,Y,rx,ry,rang,matn,shr,ip){x.strokeStyle="rgba(110,110,130,.7)";x.lineWidth=1.6;x.beginPath();x.moveTo(X,Y+ry);x.quadraticCurveTo(X+6,Y+ry+ip/2,X,Y+ry+ip);x.stroke();
 x.fillStyle=rang;x.beginPath();x.ellipse(X,Y,rx,ry,0,0,7);x.fill();x.beginPath();x.moveTo(X,Y+ry-2);x.lineTo(X-6,Y+ry+7);x.lineTo(X+6,Y+ry+7);x.fill();
 x.fillStyle="rgba(255,255,255,.4)";x.beginPath();x.ellipse(X-rx*.55,Y-ry*.5,rx*.13,ry*.22,.5,0,7);x.fill();
 x.fillStyle="#fff";x.textAlign="center";x.textBaseline="middle";matnYoz(x,matn,X,Y+shr*.06,shr,rx*1.66)}
(function(){var c=document.getElementById("miniC");function p(e){var r=c.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
 c.addEventListener("pointerdown",function(e){e.preventDefault();if(MINI)MINI.bos(p(e))});c.addEventListener("pointermove",function(e){if(MINI&&(e.buttons||e.pointerType==="touch"))MINI.sur(p(e))});
 ["pointerup","pointercancel"].forEach(function(n){addEventListener(n,function(){if(MINI)MINI.qoy()})});
 document.getElementById("miniYop").onclick=miniYop;document.getElementById("miniOvoz").onclick=function(){if(MINI)ovozChal(MINI.harf)}})();
