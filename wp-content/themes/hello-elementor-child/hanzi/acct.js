(function(){
'use strict';
var C=window.HZA;if(!C)return;
var LS;try{LS=window.localStorage;LS.getItem('x');}catch(e){return;}
var KEYS=['hz_done_v1','hz_act_v1','hz_last_v1','hz_level_v1'],SK='hz_acct_v1';
var rawSet=Storage.prototype.setItem,applying=false,seq=0,timer=null,busy=false,mode='register',pinForm=false,lastPull=0;
var isHome=!!(window.HZ&&window.HZ.page==='home');
function jget(k,d){try{var v=JSON.parse(LS.getItem(k));return v==null?d:v;}catch(e){return d;}}
function put(k,v){applying=true;try{rawSet.call(LS,k,JSON.stringify(v));}catch(e){}applying=false;}
function st(){return jget(SK,null);}
function sst(s){applying=true;try{if(s)rawSet.call(LS,SK,JSON.stringify(s));else LS.removeItem(SK);}catch(e){}applying=false;}
function L(){return document.documentElement.getAttribute('data-hzl')==='id'?'id':'vi';}
function T(vi,id){return L()==='id'?id:vi;}
function $(s,r){return (r||document).querySelector(s);}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;}

function local(){var a=jget('hz_act_v1',{d:{}});return {done:jget('hz_done_v1',[]),act:(a&&a.d)||{},last:jget('hz_last_v1',null),level:jget('hz_level_v1',null)};}
function sig(){return JSON.stringify(local());}
function apply(d){
 if(!d)return;
 if(Array.isArray(d.done))put('hz_done_v1',d.done);
 if(d.act&&typeof d.act==='object')put('hz_act_v1',{d:d.act});
 if(d.last)put('hz_last_v1',d.last);
 if(d.level)put('hz_level_v1',d.level);
}
function fire(){try{window.dispatchEvent(new Event('pageshow'));}catch(e){}}

try{Storage.prototype.setItem=function(k){rawSet.apply(this,arguments);try{if(!applying&&this===LS&&KEYS.indexOf(k)>-1)touched();}catch(e){}};}catch(e){}
function touched(){var s=st();if(!s||!s.tok)return;s.dirty=1;sst(s);seq++;clearTimeout(timer);timer=setTimeout(function(){push();},2500);}

function post(op,p,cb,beacon){
 var b=new URLSearchParams();b.set('action','hz_sync');b.set('op',op);
 Object.keys(p).forEach(function(k){if(p[k]!=null)b.set(k,typeof p[k]==='object'?JSON.stringify(p[k]):String(p[k]));});
 if(beacon&&navigator.sendBeacon){try{navigator.sendBeacon(C.ajax,new Blob([b.toString()],{type:'application/x-www-form-urlencoded;charset=UTF-8'}));}catch(e){}return;}
 fetch(C.ajax,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body:b.toString(),credentials:'same-origin'})
  .then(function(r){return r.json();}).then(cb).catch(function(){cb({ok:false,err:'net'});});
}

function push(beacon){
 var s=st();if(!s||!s.tok||!s.dirty)return;
 if(busy&&!beacon)return;
 var my=seq;busy=true;
 post('push',{tok:s.tok,ver:s.ver||0,data:local()},function(j){
  busy=false;
  if(j&&j.ok){
   var s2=st();if(!s2)return;
   if(my===seq){apply(j.data);s2.ver=j.ver;s2.dirty=0;s2.t=Date.now();sst(s2);fire();}
   else{setTimeout(function(){push();},300);}
  }else if(j&&j.err==='auth'){logout(true);}
  render();
 },beacon);
}
function pull(){
 var s=st();if(!s||!s.tok)return;
 if(s.dirty){push();return;}
 lastPull=Date.now();
 post('pull',{tok:s.tok},function(j){
  if(j&&j.ok){
   var s2=st();if(!s2||s2.dirty)return;
   if(String(j.ver)!==String(s2.ver)){var before=sig();apply(j.data);s2.ver=j.ver;if(sig()!==before)fire();}
   s2.t=Date.now();sst(s2);render();
  }else if(j&&j.err==='auth'){logout(true);}
 });
}
function logout(expired){
 sst(null);pinForm=false;render();
 if(expired)setMsg(T('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.','Sesi login sudah habis. Silakan masuk lagi.'));
}

function errText(j){
 var e=j&&j.err;
 if(e==='bad_name')return T('Biệt danh 2–20 ký tự: chữ, số, gạch dưới.','Nama panggilan 2–20 karakter: huruf, angka, garis bawah.');
 if(e==='bad_pin')return T('PIN phải là 4 chữ số.','PIN harus 4 angka.');
 if(e==='name_taken')return T('Biệt danh này đã có người dùng. Thêm vài số phía sau nhé.','Nama ini sudah dipakai. Tambahkan beberapa angka di belakangnya.');
 if(e==='no_user')return T('Không tìm thấy biệt danh này. Kiểm tra lại hoặc tạo tài khoản.','Nama tidak ditemukan. Periksa lagi atau buat akun.');
 if(e==='wrong_pin')return T('Sai PIN. Còn ','PIN salah. Sisa ')+j.left+T(' lần thử.',' kesempatan.');
 if(e==='locked')return T('Nhập sai quá nhiều lần. Thử lại sau ','Terlalu banyak salah. Coba lagi setelah ')+j.mins+T(' phút.',' menit.');
 if(e==='rate')return T('Quá nhiều yêu cầu, thử lại sau.','Terlalu banyak permintaan, coba lagi nanti.');
 if(e==='net')return T('Không có kết nối mạng. Thử lại nhé.','Tidak ada koneksi. Coba lagi.');
 return T('Có lỗi, vui lòng thử lại.','Terjadi kesalahan, coba lagi.');
}
function setMsg(t,ok){var m=$('#hz2-acct-msg');if(m){m.textContent=t;m.className='hz2-acct__msg'+(ok?' is-ok':'');}}

function enter(op,name,pin){
 setMsg(T('Đang xử lý…','Memproses…'),true);
 post(op,{name:name,pin:pin,data:local()},function(j){
  if(j&&j.ok){apply(j.data);sst({n:j.name,tok:j.tok,ver:j.ver,dirty:0,t:Date.now()});location.reload();}
  else setMsg(errText(j));
 });
}
function hhmm(t){var d=new Date(t);return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);}

function ensureBox(){
 var b=$('#hz2-acct');if(b&&document.body.contains(b))return b;
 if(!isHome)return null;
 var sec=$('#hz2');if(!sec)return null;
 var h=$('.hz2-h',sec);
 b=el('div','hz2-card hz2-acct');b.id='hz2-acct';
 if(h)h.parentNode.insertBefore(b,h);else sec.appendChild(b);
 return b;
}
function field(form,label,id,type,max,auto,ph){
 var w=el('div','hz2-acct__f');var l=el('label','',label);l.setAttribute('for',id);
 var i=el('input');i.id=id;i.type=type;i.maxLength=max;i.autocomplete=auto;if(ph)i.placeholder=ph;
 if(type==='password'){i.setAttribute('inputmode','numeric');i.setAttribute('pattern','[0-9]*');i.addEventListener('input',function(){i.value=i.value.replace(/\D/g,'').slice(0,4);});}
 w.appendChild(l);w.appendChild(i);form.appendChild(w);return i;
}
function render(){
 var box=ensureBox();if(!box)return;
 box.textContent='';
 var s=st(),k=el('p','hz2-k','💾 '+T('Lưu tiến độ','Simpan kemajuan')+' ');k.appendChild(el('span','hz-zh','存進度，換手機也能繼續'));box.appendChild(k);
 var msg=el('p','hz2-acct__msg');msg.id='hz2-acct-msg';msg.setAttribute('role','status');
 if(s&&s.tok){
  box.appendChild(el('p','hz2-acct__who','✅ '+T('Đã đăng nhập: ','Sudah masuk: ')+s.n));
  box.appendChild(el('p','hz2-sm',T('Tiến độ tự động đồng bộ giữa các thiết bị.','Kemajuan otomatis disinkronkan antar perangkat.')+(s.t?' '+T('Lần cuối: ','Terakhir: ')+hhmm(s.t)+'.':'')+(s.dirty?' '+T('(đang chờ đồng bộ)','(menunggu sinkron)'):'')));
  var a=el('div','hz2-acts');
  var b1=el('button','hz-btn',T('Đồng bộ ngay','Sinkron sekarang'));b1.type='button';b1.addEventListener('click',function(){var x=st();if(x){x.dirty=1;sst(x);}seq++;push();setMsg(T('Đang đồng bộ…','Menyinkronkan…'),true);});
  var b2=el('button','hz-btn',T('Đổi PIN','Ganti PIN'));b2.type='button';b2.setAttribute('aria-expanded',pinForm?'true':'false');b2.addEventListener('click',function(){pinForm=!pinForm;render();});
  var b3=el('button','hz-btn',T('Đăng xuất','Keluar'));b3.type='button';b3.addEventListener('click',function(){logout(false);setMsg(T('Đã đăng xuất. Tiến độ vẫn còn trên thiết bị này.','Sudah keluar. Kemajuan tetap ada di perangkat ini.'),true);});
  a.appendChild(b1);a.appendChild(b2);a.appendChild(b3);box.appendChild(a);
  if(pinForm){
   var f=el('form','hz2-acct__form');f.noValidate=true;
   var o=field(f,T('PIN hiện tại','PIN sekarang'),'hz2-pin-old','password',4,'current-password');
   var n=field(f,T('PIN mới (4 số)','PIN baru (4 angka)'),'hz2-pin-new','password',4,'new-password');
   var sb=el('button','hz-btn hz-btn--main',T('Lưu PIN mới','Simpan PIN baru'));sb.type='submit';f.appendChild(sb);
   f.addEventListener('submit',function(e){e.preventDefault();
    if(!/^\d{4}$/.test(o.value)||!/^\d{4}$/.test(n.value)){setMsg(errText({err:'bad_pin'}));return;}
    setMsg(T('Đang xử lý…','Memproses…'),true);
    post('changepin',{tok:st().tok,pin:o.value,newpin:n.value},function(j){
     if(j&&j.ok){var x=st();x.tok=j.tok;sst(x);pinForm=false;render();setMsg(T('Đã đổi PIN.','PIN sudah diganti.'),true);}
     else if(j&&j.err==='auth'){logout(true);}else setMsg(errText(j));
    });
   });
   box.appendChild(f);
  }
 }else{
  box.appendChild(el('p','hz2-sm',T('Chỉ cần biệt danh và 4 số PIN. Không cần email, không thu thập thông tin cá nhân. Đừng dùng tên thật làm biệt danh.','Cukup nama panggilan dan 4 angka PIN. Tanpa email, tanpa data pribadi. Jangan pakai nama asli sebagai nama panggilan.')));
  var tabs=el('div','hz2-acct__tabs');tabs.setAttribute('role','group');
  [['register',T('Tạo tài khoản','Buat akun')],['login',T('Đăng nhập','Masuk')]].forEach(function(x){
   var b=el('button','hz-btn'+(mode===x[0]?' hz-btn--main':''),x[1]);b.type='button';b.setAttribute('aria-pressed',mode===x[0]?'true':'false');
   b.addEventListener('click',function(){mode=x[0];render();});tabs.appendChild(b);
  });
  box.appendChild(tabs);
  var form=el('form','hz2-acct__form');form.noValidate=true;
  var row=el('div','hz2-acct__row');
  var nm=field(row,T('Biệt danh','Nama panggilan'),'hz2-nm','text',20,'username');
  var pn=field(row,T('PIN 4 số','PIN 4 angka'),'hz2-pn','password',4,mode==='login'?'current-password':'new-password');
  form.appendChild(row);
  var sb=el('button','hz-btn hz-btn--main',mode==='login'?T('Đăng nhập','Masuk'):T('Tạo tài khoản','Buat akun'));sb.type='submit';form.appendChild(sb);
  form.addEventListener('submit',function(e){e.preventDefault();
   var n=nm.value.replace(/\s+/g,' ').trim(),p=pn.value;
   if(!/^[\p{L}\p{N}_\- ]{2,20}$/u.test(n)){setMsg(errText({err:'bad_name'}));return;}
   if(!/^\d{4}$/.test(p)){setMsg(errText({err:'bad_pin'}));return;}
   enter(mode,n,p);
  });
  box.appendChild(form);
  var fg=el('p','hz2-sm hz2-acct__forgot');
  fg.appendChild(document.createTextNode(T('Quên PIN? Nhắn LINE chính thức ','Lupa PIN? Kirim pesan LINE resmi ')));
  var la=el('a','',C.lineId);la.href=C.line;la.target='_blank';la.rel='noopener';fg.appendChild(la);
  fg.appendChild(document.createTextNode(T(' hoặc gửi email đến ',' atau kirim email ke ')));
  var mail=C.mail||'megpan2025@gmail.com';
  var ma=el('a','',mail);ma.href='mailto:'+mail;fg.appendChild(ma);
  fg.appendChild(document.createTextNode(T(', chúng tôi sẽ đặt lại PIN cho bạn. ',', kami akan mengatur ulang PIN kamu. ')));
  fg.appendChild(el('span','hz-zh','忘記 PIN：請用官方 LINE 或 Email 聯絡，我們會協助重設。'));
  box.appendChild(fg);
 }
 box.appendChild(msg);
}

if(window.MutationObserver){new MutationObserver(function(){render();}).observe(document.documentElement,{attributes:true,attributeFilter:['data-hzl']});}
window.addEventListener('pageshow',function(){setTimeout(function(){var b=$('#hz2-acct');if(!b||!document.body.contains(b))render();},60);});
render();
setTimeout(render,400);
if(st()&&st().tok){pull();}
document.addEventListener('visibilitychange',function(){
 if(document.visibilityState==='hidden'){var s=st();if(s&&s.tok&&s.dirty)push(true);}
 else if(st()&&st().tok&&Date.now()-lastPull>60000){pull();}
});
window.addEventListener('pagehide',function(){var s=st();if(s&&s.tok&&s.dirty)push(true);});
})();