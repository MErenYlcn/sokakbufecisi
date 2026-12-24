(()=>{const G=__SB3,T=G.THREE,PI=Math.PI,R=G.R;
const ay=(h,wet=0)=>{window.GH=h;G.world.wet=wet;G.world.hour=-9;G.world.envH=undefined;go(6,.01);G.world.wet=wet;go(2,.001)};
const kur={
 n1(){ay(22.5,.95);bak3([-3.1,1.4,-7.0],[6.6,2.5,-3.1],55);
  kume(E.neonYazi('TOST',0xff2fa0,{dik:1,h:3}),6.9,5.2,-1.2,PI/2);kume(E.neonYazi('ÇAY',0x22e0ff,{dik:1,h:2.4}),10.4,4.8,-1.2,PI/2);kume(E.neonYazi('OTEL',0xffa030,{dik:1,h:3}),14.5,5,-1.2,PI/2);kume(E.neonYazi('PLAK',0x60ff90,{dik:1,h:3}),19,5,-1.2,PI/2);kume(E.neonYazi('SİNEMA',0xff4060,{dik:1,h:3.6}),14,5.4,-16.2,PI/2);kume(E.neonYazi('7/24 AÇIK',0x22e0ff,{h:.42}),7.9,2.75,-.22,0);
  for(const[y,z,c]of[[3.32,-.62,0xff2fa0],[4.12,-.62,0x22e0ff]])kume(E.tup([[-3,y,z],[6.6,y,z]],c,.022,3));kume(E.otomat(),7.4,.14,-.5);kume(E.otomat(0x8a1f6a),8.5,.14,-.5);
  kume(E.araba.scooter(0xe8e0d0),2.4,0,-6.75,PI-.35);kume(E.araba.klasik(0x20242e),5.4,0,-9.3,PI);
  semsiye(6.6,-3.2,0,3);const a=kisi('sarisin',6.6,-3.35,-PI/2,'stand',{tint:{top:'#1d7f8a'}});BEN2.push(a);const b=kisi('genc',9.2,-2.2,PI/2+.3,'phone',{tint:{top:'#c8a020'}});BEN2.push(b);
  isik(5.6,3.6,-1.8,0xff2fa0,14,10);isik(8.8,3.2,-2,0x22e0ff,14,10);isik(1,3,-3.4,0xff50b0,7,8);isik(13,3.4,-2.4,0xffa030,12,10);isik(3,1.1,-10.5,0xffe0b0,5,8)},
 n2(){ay(18.55);bak3([-4.4,1.4,-7.3],[6.5,2.0,-5.0],52);
  kume(E.araba.kamyonet(),2.7,0,-9.5,PI+.1);kume(E.pompa(),3.6,0,-6.75,PI/2);kume(E.pompa(0x9a3a2a),5.6,0,-6.75,PI/2);kume(E.varil('#3f6f8a'),6.9,0,-6.8);kume(E.varil('#b0702a'),7.6,0,-6.8);kume(E.varil('#7a3a2a'),7.2,.88,-6.8);kume(E.lastik(5),8.5,0,-6.8);kume(E.lastik(3),-2.35,.14,-1.0);kume(E.varil('#5f6a3a',1),.6,0,-6.75,.3);
  BEN2.push(kisi('esnaf',2.35,-5.6,-PI/2-.5,'hips',{tint:{top:'#8a5a32'}}));isik(-1.3,.9,-9.2,0xffd8a0,5,7);isik(1.5,2.6,-2,0xffb060,8,9)},
 n3(){ay(19.75,.35);bak3([8.7,1.4,-6.6],[-.7,1.95,-3.5],55);
  kume(E.atari(0x6a2fd0,'UZAY',0),5.5,.14,-.95);kume(E.atari(0x147a70,'ORMAN',1),4.6,.14,-.95);kume(E.plak(),6.5,.14,-.85,0,1.12);
  kume(E.araba.klasik(0xf08a78),-.6,0,-9.2,.03);kume(E.neonYazi('PLAK',0xffb040,{h:.62,cer:0xff3a90}),5.4,3.05,-.75,0);kume(E.neonYazi('GECE',0xa060ff,{dik:1,h:2.3}),-4.3,4.6,-.75,PI/2);kume(E.neonYazi('MÜZİK',0x30d8c8,{dik:1,h:2.8}),-9,4.8,-.75,PI/2);
  for(const[y,c]of[[4.08,0xff3a90],[4.16,0xffa040],[4.24,0x9050ff]])kume(E.tup([[-3,y,-.62],[6.9,y,-.62]],c,.018,2.6));
  BEN2.push(kisi('ogrenci',4.6,-1.72,PI,'work',{tint:{top:'#e8b030'}}));BEN2.push(kisi('kiz',6.4,-1.9,PI,'stand',{tint:{top:'#30a8a0'}}));isik(5.6,2.2,-2.2,0xff4aa0,12,8);isik(3.9,1.4,-1.9,0x40d8c8,6,6);isik(-3.6,3.6,-2.2,0xa060ff,12,9);isik(3.6,1,-10,0xffe0b0,4,7);isik(1,2.6,-4.5,0xff9a50,7,9)},
 n4(){ay(20.0,.15);bak3([-3.1,1.4,-7.0],[6.6,2.55,-3.8],56);
  for(let i=0;i<9;i++){const x=-3.4+i*2.3;kume(E.ip([x,4.5,-.15],[x+1.2,5.3,-15.9],22,1.0,i%2?0xffc070:[0xffc070,0xff8a40,0xffe0a0],2.6));if(i%2===0||i>4)for(const[t,c]of[[.18,0xffa040],[.34,0xff6a4a],[.5,0xffc860]]){const y=4.5+.8*t-Math.sin(t*PI)*1.0;kume(E.fener(c,.21+(i+t*10)%2*.04),x+1.2*t,y-.42,-.15-15.75*t,i)}}
  kume(E.kestane(),3.1,0,-6.95,-PI/2-.45);kume(E.buhar(16,1.7,.25,.14),3.0,1.15,-7.05);BEN2.push(kisi('dede',4.1,-6.9,-PI/2-.1,'work',{y:.0,tint:{top:'#6a4a30'}}));BEN2.push(kisi('kadin',2.2,-5.6,PI/2+.9,'stand',{tint:{top:'#b0503a'}}));BEN2.push(kisi('hanim',6.2,-3.6,-PI/2,'stand'));
  for(let i=0;i<5;i++)kume(E.fener([0xffa040,0xff6a4a,0xffc860][i%3],.17),-2.4+i*2.1,2.35,-2.35);
  for(const[x,z]of[[-1.5,-4],[3,-4],[7.5,-4.5],[4,-11],[12,-6]])isik(x,3,z,0xffa850,11,9)},
 n5(){ay(23,.8);bak3([6.4,1.15,-8.6],[-1.9,1.95,-2.6],50);
  kume(E.lamba(3.5),-.7,.14,-5.75,PI);kume(E.lamba(3.5),-8.5,.14,-5.75,PI);kume(E.lamba(3.5),7.9,.14,-5.75,PI);kume(E.araba.scooter(0x2c6a54),2.9,0,-6.85,.75);kume(E.neonYazi('AÇIK',0x50ffb0,{h:.5}),4.9,2.3,-.35);kume(E.buhar(22,2.6,.6,.1,0xd8ffe8),-3.5,.05,-9.4);kume(E.otomat(0x1f4a3a),-4.2,.14,-.6);
  BEN2.push(kisi('isadami',-1.5,-5.0,PI/2+.5,'hips',{tint:{top:'#2a2c30'}}));window.HAT5=1;isik(-.7,3.35,-5.3,0xffd890,18,9);isik(-8.5,3.35,-5.3,0xffd890,14,9);isik(7.9,3.35,-5.3,0xffd890,12,8);isik(4.9,2,-1.3,0x50ffb0,6,6);isik(-4.2,1.4,-1.8,0xb0f0ff,5,5);isik(1,2.2,-2.6,0xffe0a0,5,7)}};
window.BEN2=[];const _t=()=>{for(const p of G.people){const q=p.g.position;}};
window.CEK=async(ad)=>{const[k,ne]=ad.split('_');if(!window.U){await SAHNE.h1();await SAHNE.f2()}if(window.KR!==k){window.KR=k;kur[k]();temizle();for(const p of BEN2)p.g.visible=true;G.draw(.001)}
 const goster=()=>{temizle();for(const p of BEN2)p.g.visible=true};if(ne==='son'){for(let i=0;i<4;i++){goster();G.draw(.001)}goster();return R.domElement.toDataURL('image/png')}G.draw(0);goster();return pas(ne)}})()
