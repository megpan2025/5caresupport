(function(){
'use strict';
var D=window.HZ;if(!D)return;
var DK='hz_act_v1',LK='hz_last_v1',PK='hz_level_v1',DONE='hz_done_v1',GOAL=3;
function jget(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}}
function jset(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function L(){return document.documentElement.getAttribute('data-hzl')==='id'?'id':'vi';}
function T(vi,id){return L()==='id'?id:vi;}
function $(s,r){return (r||document).querySelector(s);}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function day(o){var d=o||new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
var byId={};D.chars.forEach(function(c){byId[c.id]=c;});
function lvOf(c){var u=D.units&&D.units[c.u];return u&&u.lv?parseInt(u.lv,10):1;}

function act(n){var a=jget(DK,{d:{}});if(!a.d)a.d={};var k=day();a.d[k]=(a.d[k]||0)+(n||1);var ks=Object.keys(a.d).sort();while(ks.length>120){delete a.d[ks.shift()];}jset(DK,a);}
function streak(){var a=jget(DK,{d:{}}).d||{};var n=0,dt=new Date();if(!a[day(dt)])dt.setDate(dt.getDate()-1);while(a[day(dt)]){n++;dt.setDate(dt.getDate()-1);}return n;}
function today(){return (jget(DK,{d:{}}).d||{})[day()]||0;}

var page=D.page;
if(byId[page]){
 jset(LK,{t:'c',id:page,ts:Date.now()});
 var db=$('#hz-done');
 if(db){var was=jget(DONE,[]).indexOf(page)>-1;db.addEventListener('click',function(){setTimeout(function(){var now=jget(DONE,[]).indexOf(page)>-1;if(!was&&now)act(1);was=now;},120);});}
}
function watchScore(box){
 if(!box||!window.MutationObserver)return;
 var seen=false;
 new MutationObserver(function(){var has=!!$('.hz-score',box);if(has&&!seen){seen=true;act(1);}else if(!has){seen=false;}}).observe(box,{childList:true,subtree:true});
}

if(page==='practice'){
 var sel=$('#hz-unit'),area=$('#hz-practice');
 watchScore(area);
 if(sel){
  var applyParams=function(){
   var q;try{q=new URLSearchParams(location.search);}catch(e){q=null;}
   var u=q&&q.get('u'),m=q&&q.get('m');
   if(u&&/^[A-Za-z0-9_]+$/.test(u)&&$('option[value="'+u+'"]',sel)){sel.value=u;sel.dispatchEvent(new Event('change'));}
   if(m&&/^(flash|listen|match|quiz|wquiz|pic)$/.test(m)){var mb=$('.hz-modes button[data-mode="'+m+'"]');if(mb)mb.click();}
  };
  var rec=function(){setTimeout(function(){var b=$('.hz-modes button[aria-selected="true"]');jset(LK,{t:'p',u:sel.value,m:b?b.getAttribute('data-mode'):'flash',ts:Date.now()});},0);};
  if(document.readyState==='complete'){setTimeout(applyParams,0);}else{window.addEventListener('load',function(){setTimeout(applyParams,0);});}
  sel.addEventListener('change',rec);
  document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.hz-modes button'))rec();});
 }
}

if(page==='home'){
 var base=D.base;
 function nextUndone(lv){var done=jget(DONE,[]);for(var i=0;i<D.chars.length;i++){var c=D.chars[i];if(lvOf(c)===lv&&done.indexOf(c.id)<0)return c;}return null;}
 function lvStat(lv){var done=jget(DONE,[]);var t=0,n=0;D.chars.forEach(function(c){if(lvOf(c)===lv){t++;if(done.indexOf(c.id)>-1)n++;}});return {t:t,n:n};}
 function setBar(id,n,t){var b=$(id);if(b)b.style.width=(t?Math.round(n/t*100):0)+'%';}
 function renderHome(){
  var done=jget(DONE,[]),last=jget(LK,null);
  var a=$('#hz2-cont'),s=$('#hz2-cont-s');
  if(a){
   var href=base+'start/',label=T('Bắt đầu: Bảng chú âm →','Mulai: Tabel zhuyin →'),sub=T('Chưa có tiến độ. Bắt đầu từ chú âm nhé.','Belum ada kemajuan. Mulai dari zhuyin ya.');
   if(last&&last.t==='c'&&byId[last.id]){
    var c=byId[last.id];var isDone=done.indexOf(c.id)>-1;
    if(isDone){var i=D.chars.indexOf(c);if(D.chars[i+1])c=D.chars[i+1];}
    href=base+c.id+'/';label=(isDone?T('Chữ tiếp theo: ','Huruf berikutnya: '):T('Học tiếp: ','Lanjut: '))+c.c+' · '+c.p+' →';
    sub=T('Bạn dừng ở chữ ','Kamu berhenti di huruf ')+byId[last.id].c+'.';
   }else if(last&&last.t==='p'){
    href=base+'practice/?u='+encodeURIComponent(last.u||'vall')+'&m='+encodeURIComponent(last.m||'flash');
    label=T('Tiếp tục luyện tập →','Lanjutkan latihan →');sub=T('Quay lại phần luyện tập lần trước.','Kembali ke latihan terakhir.');
   }else if(done.length){var nx=nextUndone(1)||nextUndone(2);if(nx){href=base+nx.id+'/';label=T('Chữ tiếp theo: ','Huruf berikutnya: ')+nx.c+' · '+nx.p+' →';sub=T('Bạn đã học ','Kamu sudah belajar ')+done.length+T(' chữ.',' huruf.');}}
   a.setAttribute('href',href);a.textContent=label;if(s)s.textContent=sub;
  }
  var td=today(),st=streak();
  var sn=$('#hz2-streak');if(sn)sn.textContent=st;
  var sl=$('#hz2-streak-l');if(sl)sl.textContent=T('ngày liên tiếp','hari berturut-turut');
  var dots=$('#hz2-dots');if(dots){dots.textContent='';for(var k=0;k<GOAL;k++){dots.appendChild(el('i',k<td?'on':'',k<td?'✓':''));}}
  var gt=$('#hz2-goal-t');if(gt)gt.textContent=td>=GOAL?T('Hôm nay bạn đã đạt mục tiêu! 太棒了！','Hari ini target tercapai! 太棒了！'):T('Hôm nay: ','Hari ini: ')+td+' / '+GOAL+T(' nhiệm vụ',' tugas');
  [1,2].forEach(function(lv){var x=lvStat(lv),t=$('#hz2-l'+lv+'-t');setBar('#hz2-l'+lv+'-b',x.n,x.t);
   if(t)t.textContent=x.t?(x.n+' / '+x.t+T(' chữ đã học',' huruf sudah dipelajari')):T('Trang từng chữ sắp có. Hiện có thể luyện từ vựng.','Halaman per huruf segera hadir. Saat ini bisa latihan kosakata.');});
  var g1=$('#hz2-l1-go'),n1=nextUndone(1);if(g1){if(n1){g1.setAttribute('href',base+n1.id+'/');g1.textContent=T('Học chữ tiếp theo: ','Huruf berikutnya: ')+n1.c;}else{g1.setAttribute('href',base+'practice/?u=vL1&m=quiz');g1.textContent=T('Làm bài kiểm tra Level 1','Kuis Level 1');}}
  var ml=$('#hz2-mylv'),lv=jget(PK,null);
  if(ml)ml.textContent=lv?(T('Kết quả lần trước: ','Hasil terakhir: ')+(lv.lv===0?T('nên bắt đầu từ chú âm','mulai dari zhuyin'):'Level '+lv.lv)+' ('+(lv.c1+lv.c2)+' / 10)'):'';
 }
 renderHome();

 var PT=window.HZPT||{1:[],2:[]},S=null;
 function mean(x){return (L()==='id'?x[3]:x[2]).split(/[,;]/)[0].trim();}
 function speak(w){if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(w);u.lang='zh-TW';u.rate=0.8;speechSynthesis.speak(u);}
 function build(){
  var qs=[];
  [1,2].forEach(function(lv){
   var pool=PT[lv]||[];var pick=shuffle(pool).slice(0,5);
   pick.forEach(function(x){
    var seen={};seen[x[0]]=1;seen['m:'+mean(x)]=1;var opts=[x];
    shuffle(pool).forEach(function(y){var m=mean(y);if(opts.length<4&&!seen[y[0]]&&!seen['m:'+m]){seen[y[0]]=1;seen['m:'+m]=1;opts.push(y);}});
    qs.push({lv:lv,w:x,opts:shuffle(opts)});
   });
  });
  return qs;
 }
 function ptStart(){S={qs:build(),i:0,c:{1:0,2:0},done:false};var box=$('#hz2-pt');box.hidden=false;ptRender();if(box.scrollIntoView)box.scrollIntoView({behavior:'smooth',block:'nearest'});}
 function ptRender(){
  var box=$('#hz2-pt');if(!box||!S)return;box.textContent='';
  if(S.qs.length<10){box.appendChild(el('p','hz2-sm',T('Chưa đủ từ để kiểm tra.','Belum cukup kata untuk tes.')));return;}
  if(S.done){result(box);return;}
  var q=S.qs[S.i];
  box.appendChild(el('p','hz-prog-line',T('Câu ','Soal ')+(S.i+1)+' / 10'));
  box.appendChild(el('p','hz-q',T('Từ này có nghĩa là gì?','Apa arti kata ini?')));
  box.appendChild(el('div','hz-q__big',q.w[0]));
  box.appendChild(el('p','hz-q__sub',q.w[1]));
  var sb=el('button','hz-say','🔊 '+T('Nghe','Dengar'));sb.type='button';sb.addEventListener('click',function(){speak(q.w[0]);});box.appendChild(sb);
  var wrap=el('div','hz-opts'),fb=el('p','hz-fb');fb.setAttribute('role','status');
  q.opts.forEach(function(o){var b=el('button','hz-opt',mean(o));b.type='button';b.addEventListener('click',function(){
   var ok=o[0]===q.w[0];$$('.hz-opt',wrap).forEach(function(x,k){x.disabled=true;if(!ok&&q.opts[k][0]===q.w[0])x.classList.add('is-ok');});
   b.classList.add(ok?'is-ok':'is-bad');
   if(ok)S.c[q.lv]++;
   fb.className='hz-fb '+(ok?'is-ok':'is-bad');fb.textContent=(ok?T('✓ Đúng rồi! ','✓ Benar! '):T('✗ Chưa đúng. Đáp án: ','✗ Belum tepat. Jawaban: '))+q.w[0]+' '+q.w[1]+' = '+mean(q.w);
   var nx=el('button','hz-btn hz-btn--main',S.i>=9?T('Xem kết quả','Lihat hasil'):T('Tiếp theo →','Berikutnya →'));nx.type='button';
   nx.addEventListener('click',function(){if(S.i>=9){S.done=true;var lv=S.c[1]<=2?0:(S.c[2]<=2?1:2);jset(PK,{lv:lv,c1:S.c[1],c2:S.c[2],ts:Date.now()});act(1);renderHome();}else{S.i++;}ptRender();});
   box.appendChild(nx);nx.focus();
  });wrap.appendChild(b);});
  box.appendChild(wrap);box.appendChild(fb);
 }
 function result(box){
  var c1=S.c[1],c2=S.c[2],lv=c1<=2?0:(c2<=2?1:2);
  var r=el('div','hz2-res');
  r.appendChild(el('h3','',T('Kết quả: ','Hasil: ')+(c1+c2)+' / 10'));
  r.appendChild(el('p','hz2-sm','Level 1: '+c1+' / 5 · Level 2: '+c2+' / 5'));
  var msg=[T('Bạn nên bắt đầu từ bảng chú âm, rồi học Level 1 từng chữ một. Cứ từ từ, mỗi ngày 3 nhiệm vụ là đủ.','Sebaiknya mulai dari tabel zhuyin, lalu belajar Level 1 huruf demi huruf. Pelan-pelan saja, 3 tugas per hari sudah cukup.'),
   T('Bạn hợp với Level 1: ôn từ vựng, học dần từng chữ, rồi thử Level 2 sau.','Kamu cocok mulai dari Level 1: ulangi kosakata, pelajari huruf bertahap, lalu coba Level 2 nanti.'),
   T('Bạn đã khá vững! Có thể bắt đầu Level 2, và ôn lại Level 1 khi cần.','Kamu sudah cukup kuat! Boleh mulai Level 2, dan ulangi Level 1 jika perlu.')][lv];
  r.appendChild(el('p','',msg));
  var a=el('div','hz2-acts'),nx=nextUndone(1);
  function link(h,t,main){var x=el('a','hz-btn'+(main?' hz-btn--main':''),t);x.setAttribute('href',h);a.appendChild(x);}
  if(lv===0){link(base+'start/',T('Bắt đầu: Bảng chú âm →','Mulai: Tabel zhuyin →'),true);link(base+'practice/?u=vL1&m=flash',T('Từ vựng Level 1','Kosakata Level 1'));}
  else if(lv===1){link(base+'practice/?u=vL1&m=flash',T('Luyện từ vựng Level 1','Latihan kosakata Level 1'),true);if(nx)link(base+nx.id+'/',T('Học chữ: ','Huruf: ')+nx.c);}
  else{link(base+'practice/?u=vL2&m=flash',T('Luyện từ vựng Level 2','Latihan kosakata Level 2'),true);link(base+'practice/?u=vL2&m=quiz',T('Kiểm tra Level 2','Kuis Level 2'));}
  var again=el('button','hz-btn',T('Làm lại','Ulangi'));again.type='button';again.addEventListener('click',ptStart);a.appendChild(again);
  r.appendChild(a);box.appendChild(r);
 }
 var go=$('#hz2-pt-go');if(go)go.addEventListener('click',ptStart);
 if(window.MutationObserver){new MutationObserver(function(){renderHome();if(S&&!$('#hz2-pt').hidden){ptRender();}}).observe(document.documentElement,{attributes:true,attributeFilter:['data-hzl']});}
 window.addEventListener('pageshow',renderHome);
}
})();