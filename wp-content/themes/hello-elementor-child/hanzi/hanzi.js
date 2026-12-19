(function(){
'use strict';
var D=window.HZ;if(!D)return;
var KEY='hz_done_v1';
function load(){try{var a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
function save(a){try{localStorage.setItem(KEY,JSON.stringify(a));}catch(e){}}
function $(s,r){return (r||document).querySelector(s);}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
var byId={};D.chars.forEach(function(c){byId[c.id]=c;});

/* ---- 語言 ---- */
function L(){return document.documentElement.getAttribute('data-hzl')==='id'?'id':'vi';}
var TX={
 vi:{nospeech:'Trình duyệt này không hỗ trợ phát âm. Hãy thử Chrome hoặc Safari.',learned:'Đã học',qMean:'Chữ này có nghĩa là gì?',qChar:'Chọn chữ có nghĩa: ',qZy:'Chữ này đọc là gì (chú âm)?',qListen:'Nghe và chọn đúng chữ',qn:'Câu ',listen:'🔊 Nghe',listenAria:'Nghe phát âm',right:'✓ Đúng rồi! ',wrong:'✗ Chưa đúng. Đáp án: ',next:'Tiếp theo →',great:'Tuyệt vời! 太棒了！',fair:'Khá tốt, hãy ôn thêm nhé.',low:'Đừng nản, hãy xem lại chữ và làm lại.',again:'Làm lại',doneOn:'✓ Đã học (bấm để bỏ)',doneOff:'✓ Đánh dấu đã học',noload:'Không tải được hình thứ tự nét (cần Internet). Bạn vẫn có thể học chữ bên dưới.',wHint:'Hãy viết theo từng nét bằng ngón tay hoặc chuột.',wOk:'Giỏi lắm! Bạn đã viết xong chữ này. 寫得好！',wBad:'Chưa đúng nét, thử lại nhé.',result:'Kết quả',few:'Bài này chưa đủ chữ để luyện tập.',rListen:'Kết quả nghe',rQuiz:'Điểm kiểm tra',card:'Thẻ ',recall:'Bạn có nhớ chữ này không?',show:'Xem đáp án',hide:'Ẩn đáp án',prev:'← Trước',nx:'Tiếp →',matchQ:'Ghép chữ Hán với nghĩa tiếng Việt',pickL:'Hãy chọn chữ Hán ở cột bên trái trước.',yes:'✓ Đúng!',no:'✗ Chưa đúng, thử lại.',fin:'✓ Hoàn thành! 太棒了！',replay:'Chơi lại'},
 id:{nospeech:'Peramban ini tidak mendukung suara. Coba Chrome atau Safari.',learned:'Sudah dipelajari',qMean:'Apa arti huruf ini?',qChar:'Pilih huruf yang artinya: ',qZy:'Bagaimana huruf ini dibaca (zhuyin)?',qListen:'Dengarkan dan pilih huruf yang benar',qn:'Soal ',listen:'🔊 Dengar',listenAria:'Dengar pelafalan',right:'✓ Benar! ',wrong:'✗ Belum tepat. Jawaban: ',next:'Berikutnya →',great:'Luar biasa! 太棒了！',fair:'Cukup baik, ulangi lagi ya.',low:'Jangan menyerah, lihat lagi hurufnya lalu coba lagi.',again:'Ulangi',doneOn:'✓ Sudah dipelajari (tekan untuk batal)',doneOff:'✓ Tandai sudah dipelajari',noload:'Gambar urutan goresan tidak bisa dimuat (perlu Internet). Kamu tetap bisa belajar huruf di bawah.',wHint:'Tulis goresan demi goresan dengan jari atau mouse.',wOk:'Hebat! Kamu sudah selesai menulis huruf ini. 寫得好！',wBad:'Goresan belum tepat, coba lagi.',result:'Hasil',few:'Pelajaran ini belum punya cukup huruf untuk latihan.',rListen:'Hasil mendengar',rQuiz:'Nilai kuis',card:'Kartu ',recall:'Apakah kamu ingat huruf ini?',show:'Lihat jawaban',hide:'Sembunyikan jawaban',prev:'← Sebelumnya',nx:'Berikutnya →',matchQ:'Cocokkan huruf Hanzi dengan artinya dalam bahasa Indonesia',pickL:'Pilih dulu huruf Hanzi di kolom kiri.',yes:'✓ Benar!',no:'✗ Belum tepat, coba lagi.',fin:'✓ Selesai! 太棒了！',replay:'Main lagi'}
};
/* 語詞小考用的文字 */
var TXW={
 vi:{qWMean:'Từ này có nghĩa là gì?',qWWord:'Chọn từ có nghĩa: ',qWWrite:'Nhìn nghĩa, hãy tập viết từ này',wPractice:'Tập viết từ này',wDone:'Tôi đã viết xong',wNot:'Tôi chưa nhớ',wrongS:'Không sao, hãy ôn thêm. Từ đúng: ',rWord:'Điểm từ vựng',recallW:'Bạn có nhớ từ này không?',newDeck:'Bộ thẻ mới 🔄'},
 id:{qWMean:'Apa arti kata ini?',qWWord:'Pilih kata yang artinya: ',qWWrite:'Lihat artinya, lalu latih menulis kata ini',wPractice:'Latihan menulis kata ini',wDone:'Saya sudah menulisnya',wNot:'Saya belum ingat',wrongS:'Tidak apa-apa, ulangi lagi. Kata yang benar: ',rWord:'Nilai kosakata',recallW:'Apakah kamu ingat kata ini?',newDeck:'Kartu baru 🔄'}
};
['vi','id'].forEach(function(l){for(var k in TXW[l]){TX[l][k]=TXW[l][k];}});
function t(k){return TX[L()][k];}
function mean(c){return L()==='id'?(c.i||c.vi):c.vi;}
function short(c){return mean(c).split(',')[0].trim();}

/* ---- 語詞資料（window.HZW：[詞,拼音,越語,印尼語,字id]） ---- */
var W=(window.HZW||[]).map(function(a){return {w:a[0],p:a[1],vi:a[2],id:a[3],c:a[4]};});
/* ---- 語詞庫（window.HZV：themes + words[詞,拼音,越語,印尼語,主題]） ---- */
var HV=window.HZV||{themes:{},words:[]};
var TH=HV.themes||{};
var V=(HV.words||[]).map(function(a){return {w:a[0],p:a[1],vi:a[2],id:a[3],t:a[4],v:1};});
function wm(x){return L()==='id'?(x.id||x.vi):x.vi;}
function wsh(x){return wm(x).split(/[,;]/)[0].trim();}
function wd(x){return x.w;}
function wdis(x,n,fn,pool){
 pool=pool||W;
 var o=pool.filter(function(y){return y.w!==x.w;});
 var same=shuffle(o.filter(function(y){return x.t&&y.t===x.t;})),rest=shuffle(o.filter(function(y){return !(x.t&&y.t===x.t);}));
 o=same.concat(rest);
 var out=[],seen={};seen[fn(x)]=1;
 for(var i=0;i<o.length&&out.length<n;i++){var v=fn(o[i]);if(!seen[v]){seen[v]=1;out.push(o[i]);}}
 return out;
}
function pickW(cid,maxLen){var a=W.filter(function(x){return x.c===cid&&(!maxLen||x.w.length<=maxLen);});return a.length?a[Math.floor(Math.random()*a.length)]:null;}
function vcnt(n){return L()==='id'?('Ada '+n+' kata'):('Có '+n+' từ');}
function thName(x){var h=TH[x.t];if(!h)return '';return (h.e||'')+' '+h.zh+' · '+(L()==='id'?h.id:h.vi);}

var langHandlers=[];
function onLang(f){langHandlers.push(f);}
function setLang(l){
 l=l==='id'?'id':'vi';
 try{localStorage.setItem('hz_lang',l);}catch(e){}
 document.documentElement.setAttribute('data-hzl',l);
 document.documentElement.lang=l==='id'?'id':'vi';
 syncLangUI();
 langHandlers.forEach(function(f){try{f();}catch(e){}});
}
function syncLangUI(){
 var l=L();
 $$('.hz-lang__b').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-l')===l?'true':'false');});
 $$('#hz-unit option').forEach(function(o){var x=o.getAttribute('data-'+l);if(x)o.textContent=x;});
}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.hz-lang__b');if(b){e.preventDefault();setLang(b.getAttribute('data-l'));}});
syncLangUI();
/* 讓外面的語言按鈕（頁首兩面旗）在同一頁也能即時切換 */
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="learn-chinese/hanzi"][href*="lang="]');if(a){var m=/[?&]lang=(id|vi)/.exec(a.getAttribute('href'));if(m&&location.pathname.indexOf('/learn-chinese/hanzi')===0){e.preventDefault();setLang(m[1]);}}});

/* ---- 朗讀 ---- */
var voice=null;
function pick(){if(!window.speechSynthesis)return;var v=speechSynthesis.getVoices()||[];voice=v.filter(function(x){return /zh[-_]TW/i.test(x.lang);})[0]||v.filter(function(x){return /^zh/i.test(x.lang);})[0]||null;}
if(window.speechSynthesis){pick();if(speechSynthesis.onvoiceschanged!==undefined)speechSynthesis.onvoiceschanged=pick;}
function say(text,btn){
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){alert(t('nospeech'));return;}
 speechSynthesis.cancel();
 var u=new SpeechSynthesisUtterance(text);u.lang='zh-TW';u.rate=0.8;if(voice)u.voice=voice;
 if(btn){btn.classList.add('is-on');u.onend=u.onerror=function(){btn.classList.remove('is-on');};}
 speechSynthesis.speak(u);
}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.hz-say');if(b){e.preventDefault();say(b.getAttribute('data-say'),b);}});

/* ---- 版面：電腦版把「看更多」展開 ---- */
if(window.matchMedia&&window.matchMedia('(min-width:768px)').matches){$$('.hz-more').forEach(function(d){d.open=true;});}

/* ---- 首頁進度 ---- */
function home(){
 function draw(){
  var d=load();var tt=D.chars.length;var n=d.filter(function(i){return byId[i];}).length;
  var a=$('#hz-prog-t');if(a)a.textContent=n+' / '+tt+(L()==='id'?' huruf':' chữ');
  var b=$('#hz-prog-b');if(b)b.style.width=(tt?Math.round(n/tt*100):0)+'%';
  $$('.hz-card').forEach(function(c){if(d.indexOf(c.getAttribute('data-id'))>-1){c.classList.add('is-done');c.setAttribute('title',t('learned'));}});
 }
 draw();onLang(draw);
}

/* ---- 選項題共用 ---- */
function distract(id,n,fn){var o=shuffle(D.chars.filter(function(c){return c.id!==id;}));var out=[],seen={};seen[fn(byId[id])]=1;for(var i=0;i<o.length&&out.length<n;i++){var v=fn(o[i]);if(!seen[v]){seen[v]=1;out.push(o[i]);}}return out;}
/* 語詞題：x 是一個詞物件，pool 是干擾選項來源 */
function makeWX(x,type,pool){
 if(type==='wwrite'&&(!window.HanziWriter||x.w.length>3))type='wmean';
 var py=x.w+' '+x.p+' = '+wm(x);
 if(type==='wmean')return {q:t('qWMean'),big:x.w,sub:x.p,say:x.w,ans:wm(x),opts:shuffle([x].concat(wdis(x,3,wm,pool))).map(wm),ok:py};
 if(type==='wword')return {q:t('qWWord')+wm(x)+' ('+x.p+')',ans:x.w,opts:shuffle([x].concat(wdis(x,3,wd,pool))).map(wd),ok:py,big:''};
 if(type==='wlisten')return {q:t('qListen'),listen:x.w,ans:x.w,opts:shuffle([x].concat(wdis(x,3,wd,pool))).map(wd),ok:py,big:''};
 return {q:t('qWWrite'),big:'',sub:wm(x)+' · '+x.p,say:x.w,write:x.w,self:true,ans:t('wDone'),opts:[t('wDone'),t('wNot')],ok:py};
}
function makeWQ(id,type){
 var x=pickW(id,type==='wwrite'?3:0);
 if(!x||W.length<4)return null;
 return makeWX(x,type,W);
}
function makeQ(id,type){
 if(id&&typeof id==='object')return makeWX(id,type,V);
 var c=byId[id];
 if(type.charAt(0)==='w'){var q=makeWQ(id,type);if(q)return q;type='mean';}
 if(type==='mean')return {q:t('qMean'),big:c.c,say:c.c,ans:short(c),opts:shuffle([c].concat(distract(id,3,short))).map(short),ok:c.c+' '+c.p+' = '+mean(c)};
 if(type==='char')return {q:t('qChar')+short(c)+' ('+c.p+')',ans:c.c,opts:shuffle([c].concat(distract(id,3,function(x){return x.c;}))).map(function(x){return x.c;}),ok:c.c+' '+c.p,big:''};
 if(type==='zy')return {q:t('qZy'),big:c.c,say:c.c,ans:c.z,opts:shuffle([c].concat(distract(id,3,function(x){return x.z;}))).map(function(x){return x.z;}),ok:c.c+' = '+c.z+' '+c.p};
 return {q:t('qListen'),listen:c.c,ans:c.c,opts:shuffle([c].concat(distract(id,3,function(x){return x.c;}))).map(function(x){return x.c;}),ok:c.c+' '+c.p+' = '+short(c),big:''};
}
function renderQ(box,Q,onDone,idx,total){
 box.textContent='';
 if(idx)box.appendChild(el('p','hz-prog-line',t('qn')+idx+' / '+total));
 box.appendChild(el('p','hz-q',Q.q));
 if(Q.big){box.appendChild(el('div','hz-q__big',Q.big));}
 if(Q.sub){box.appendChild(el('p','hz-q__sub',Q.sub));}
 var tts=Q.say||Q.listen;
 if(tts){var sb=el('button','hz-say',t('listen'));sb.type='button';sb.setAttribute('data-say',tts);sb.setAttribute('aria-label',t('listenAria'));box.appendChild(sb);if(Q.listen)setTimeout(function(){say(Q.listen,sb);},150);}
 if(Q.write){var wb=el('button','hz-btn hz-wbtn hz-wbtn--q','✍ '+t('wPractice'));wb.type='button';wb.setAttribute('data-w',Q.write);box.appendChild(wb);}
 var wrap=el('div','hz-opts');var fb=el('p','hz-fb');fb.setAttribute('role','status');
 Q.opts.forEach(function(o){var b=el('button','hz-opt',o);b.type='button';b.addEventListener('click',function(){
  var ok=o===Q.ans;$$('.hz-opt',wrap).forEach(function(x){x.disabled=true;if(x.textContent===Q.ans)x.classList.add('is-ok');});
  if(!ok)b.classList.add('is-bad');
  fb.className='hz-fb '+(ok?'is-ok':'is-bad');fb.textContent=(ok?t('right'):(Q.self?t('wrongS'):t('wrong')))+Q.ok;
  var nx=el('button','hz-btn hz-btn--main',t('next'));nx.type='button';nx.addEventListener('click',function(){onDone(ok);});box.appendChild(nx);nx.focus();
 });wrap.appendChild(b);});
 box.appendChild(wrap);box.appendChild(fb);
}
function runSet(box,list,types,titleKey,after){
 var i=0,score=0;
 function next(){
  if(i>=list.length){box.textContent='';box.appendChild(el('p','hz-score',t(titleKey)+': '+score+' / '+list.length));var m=score===list.length?t('great'):(score>=list.length/2?t('fair'):t('low'));box.appendChild(el('p','hz-score',m));if(after)after(score);var r=el('button','hz-btn hz-btn--main',t('again'));r.type='button';r.addEventListener('click',function(){i=0;score=0;list=shuffle(list);next();});var w=el('div','hz-acts');w.appendChild(r);box.appendChild(w);return;}
  renderQ(box,makeQ(list[i],types[i%types.length]),function(ok){if(ok)score++;i++;next();},i+1,list.length);
 }
 next();
}

/* ---- 字頁 ---- */
function charPage(){
 var id=D.page;var c=byId[id];if(!c)return;
 var btn=$('#hz-done');
 function sync(){if(!btn)return;var on=load().indexOf(id)>-1;btn.setAttribute('aria-pressed',on?'true':'false');btn.textContent=on?t('doneOn'):t('doneOff');}
 if(btn){sync();btn.addEventListener('click',function(){var d=load();var k=d.indexOf(id);if(k>-1)d.splice(k,1);else d.push(id);save(d);sync();});}
 var mini=$('#hz-mini');
 function startMini(){if(!mini)return;var types=['mean','zy','char','wmean'];var list=shuffle(D.chars.filter(function(x){return x.id!==id;}).slice(0,40)).slice(0,2);list.unshift(id);list.push(id);
  runSet(mini,list,types,'result',function(s){if(s===list.length){var d=load();if(d.indexOf(id)<0){d.push(id);save(d);sync();}}});}
 startMini();
 onLang(function(){sync();startMini();if(msg)msg.textContent='';});
 /* 筆順 */
 var box=$('#hz-writer');var msg=$('#hz-wmsg');var an=$('#hz-anim'),qz=$('#hz-quiz-w');var w=null;
 function fail(){if(an)an.disabled=true;if(qz)qz.disabled=true;if(msg)msg.textContent=t('noload');}
 function init(){
  if(!window.HanziWriter||!box){fail();return;}
  box.textContent='';
  try{w=HanziWriter.create('hz-writer',c.c,{width:240,height:240,padding:12,showOutline:true,strokeColor:'#3f2e22',outlineColor:'#e0d3bf',radicalColor:'#b5532f',strokeAnimationSpeed:1,delayBetweenStrokes:300,onLoadCharDataError:function(){box.textContent='';box.appendChild(el('span','hz-char__fallback',c.c));fail();}});
   w.animateCharacter();}catch(e){box.textContent='';box.appendChild(el('span','hz-char__fallback',c.c));fail();}
 }
 if(an)an.addEventListener('click',function(){if(!w)return;msg.textContent='';w.cancelQuiz&&w.cancelQuiz();w.animateCharacter();});
 if(qz)qz.addEventListener('click',function(){if(!w)return;msg.textContent=t('wHint');w.quiz({onComplete:function(){msg.textContent=t('wOk');},onMistake:function(){msg.textContent=t('wBad');}});});
 if(window.HanziWriter)init();else window.addEventListener('load',init);
}

/* ---- 練習頁 ---- */
function practice(){
 var area=$('#hz-practice');var sel=$('#hz-unit');var mode='flash';if(!area)return;
 function isV(){return sel.value.charAt(0)==='v';}
 function vpool(){
  var u=sel.value;
  if(u==='vall')return V;
  if(u==='vL1'||u==='vL2'){var lv=u==='vL1'?1:2;return V.filter(function(x){return TH[x.t]&&TH[x.t].lv===lv;});}
  return V.filter(function(x){return x.t===u;});
 }
 function pool(){if(isV())return vpool();var u=sel.value;return D.chars.filter(function(c){return u==='all'||c.u===u;});}
 function draw(){
  area.textContent='';var p=pool();
  if(p.length<4){area.appendChild(el('p','',t('few')));return;}
  if(isV()){drawV(p);return;}
  if(mode==='flash')flash(p);else if(mode==='listen'){var l=shuffle(p).slice(0,Math.min(8,p.length)).map(function(c){return c.id;});runSet(area,l,['listen'],'rListen');}
  else if(mode==='match')match(p);
  else if(mode==='wquiz'){var wl=shuffle(p).slice(0,Math.min(10,p.length)).map(function(c){return c.id;});runSet(area,wl,['wmean','wword','wlisten','wwrite'],'rWord');}
  else{var q=shuffle(p).slice(0,Math.min(10,p.length)).map(function(c){return c.id;});runSet(area,q,['mean','zy','char'],'rQuiz');}
 }
 function drawV(p){
  if(mode==='flash')flashV(p);
  else if(mode==='listen')runSet(area,shuffle(p).slice(0,8),['wlisten'],'rListen');
  else if(mode==='match')match(p);
  else if(mode==='wquiz')runSet(area,shuffle(p).slice(0,10),['wmean','wword','wlisten','wwrite'],'rWord');
  else runSet(area,shuffle(p).slice(0,10),['wmean','wword','wlisten'],'rQuiz');
 }
 function flash(p){
  var l=shuffle(p),i=0,flip=false;
  function show(){
   area.textContent='';var c=l[i];var box=el('div','hz-flash');box.appendChild(el('p','hz-prog-line',t('card')+(i+1)+' / '+l.length));
   var f=el('div','hz-flash__face');f.appendChild(el('div','hz-flash__c',c.c));
   if(flip){f.appendChild(el('div','',c.p+'  '+c.z));f.appendChild(el('div','hz-w__v',mean(c)));}else{f.appendChild(el('div','hz-w__v',t('recall')));}
   box.appendChild(f);var a=el('div','hz-acts');
   var b1=el('button','hz-btn',flip?t('hide'):t('show'));b1.type='button';b1.addEventListener('click',function(){flip=!flip;show();});
   var sb=el('button','hz-say','🔊');sb.type='button';sb.setAttribute('data-say',c.c);sb.setAttribute('aria-label',t('listenAria'));
   var pv=el('button','hz-btn',t('prev'));pv.type='button';pv.disabled=i===0;pv.addEventListener('click',function(){i--;flip=false;show();});
   var nx=el('button','hz-btn hz-btn--main',t('nx'));nx.type='button';nx.disabled=i===l.length-1;nx.addEventListener('click',function(){i++;flip=false;show();});
   a.appendChild(pv);a.appendChild(b1);a.appendChild(sb);a.appendChild(nx);box.appendChild(a);area.appendChild(box);
  }
  show();
 }
 /* 語詞翻牌：每一輪最多 30 張，牌組結束可換一組新的 */
 function flashV(p){
  var l=shuffle(p).slice(0,30),i=0,flip=false;
  function show(){
   area.textContent='';var x=l[i];var box=el('div','hz-flash');
   box.appendChild(el('p','hz-prog-line',t('card')+(i+1)+' / '+l.length+' · '+vcnt(p.length)));
   var th=thName(x);if(th)box.appendChild(el('p','hz-prog-line',th));
   var f=el('div','hz-flash__face');var big=el('div','hz-flash__c',x.w);
   if(x.w.length>4)big.style.fontSize='2.4rem';else if(x.w.length>2)big.style.fontSize='3.2rem';
   f.appendChild(big);
   if(flip){f.appendChild(el('div','',x.p));f.appendChild(el('div','hz-w__v',wm(x)));}else{f.appendChild(el('div','hz-w__v',t('recallW')));}
   box.appendChild(f);var a=el('div','hz-acts');
   var b1=el('button','hz-btn',flip?t('hide'):t('show'));b1.type='button';b1.addEventListener('click',function(){flip=!flip;show();});
   var sb=el('button','hz-say','🔊');sb.type='button';sb.setAttribute('data-say',x.w);sb.setAttribute('aria-label',t('listenAria'));
   var pv=el('button','hz-btn',t('prev'));pv.type='button';pv.disabled=i===0;pv.addEventListener('click',function(){i--;flip=false;show();});
   var last=i===l.length-1;
   var nx=el('button','hz-btn hz-btn--main',last?t('newDeck'):t('nx'));nx.type='button';nx.addEventListener('click',function(){if(last){draw();return;}i++;flip=false;show();});
   a.appendChild(pv);a.appendChild(b1);a.appendChild(sb);a.appendChild(nx);box.appendChild(a);area.appendChild(box);
  }
  show();
 }
 function match(p){
  var vm=isV(),s,pairs;
  if(vm){var seen={};s=[];shuffle(p).some(function(x){var m=wsh(x);if(m&&!seen[m]){seen[m]=1;s.push(x);}return s.length>=5;});
   pairs=s.map(function(x){return {k:x.w,l:x.w,r:wsh(x)};});}
  else{s=shuffle(p).slice(0,Math.min(5,p.length));pairs=s.map(function(c){return {k:c.id,l:c.c,r:short(c)};});}
  var left=shuffle(pairs.map(function(o){return {k:o.k,t:o.l};}));var right=shuffle(pairs.map(function(o){return {k:o.k,t:o.r};}));
  var pickL=null,left_n=pairs.length;var grid=el('div','hz-match');var fb=el('p','hz-fb');fb.setAttribute('role','status');
  area.appendChild(el('p','hz-q',t('matchQ')));
  function cell(o,side){var b=el('button','hz-opt',o.t);b.type='button';b.setAttribute('data-k',o.k);b.setAttribute('data-s',side);
   b.addEventListener('click',function(){
    if(side==='l'){$$('.hz-opt.is-pick',grid).forEach(function(x){x.classList.remove('is-pick');});pickL=o.k;b.classList.add('is-pick');say(o.t);return;}
    if(!pickL){fb.className='hz-fb';fb.textContent=t('pickL');return;}
    if(pickL===o.k){$$('[data-k="'+o.k+'"]',grid).forEach(function(x){x.classList.add('is-gone');x.disabled=true;});pickL=null;left_n--;fb.className='hz-fb is-ok';fb.textContent=t('yes');if(!left_n){fb.textContent=t('fin');var r=el('button','hz-btn hz-btn--main',t('replay'));r.type='button';r.addEventListener('click',function(){draw();});area.appendChild(r);}}
    else{fb.className='hz-fb is-bad';fb.textContent=t('no');}
   });return b;}
  var cols=Math.max(left.length,right.length);
  for(var i=0;i<cols;i++){grid.appendChild(cell(left[i],'l'));grid.appendChild(cell(right[i],'r'));}
  area.appendChild(grid);area.appendChild(fb);
 }
 $$('.hz-modes button').forEach(function(b){b.addEventListener('click',function(){mode=b.getAttribute('data-mode');$$('.hz-modes button').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false');});draw();});});
 sel.addEventListener('change',draw);draw();onLang(draw);
}

if(D.page==='home')home();
else if(D.page==='practice')practice();
else if(byId[D.page])charPage();
})();