(function(){
'use strict';
var m=document.querySelector('.fc-map');if(!m)return;
var radios=[].slice.call(m.querySelectorAll('input[type=radio]'));
var labels=[].slice.call(m.querySelectorAll('.fc-map__nav label'));
var frames=[].slice.call(m.querySelectorAll('.fc-map__frames iframe'));
var links=[].slice.call(m.querySelectorAll('.fc-roster a[data-q]'));
var st=m.querySelector('.fc-roster__st'),open=m.querySelector('.fc-roster__open');
var cur=null,curName='';
function idx(){for(var i=0;i<radios.length;i++)if(radios[i].checked)return i;return 0;}
function city(i){return labels[i]?labels[i].textContent.trim():'';}
function show(){
 if(!cur)return;
 var i=idx(),f=frames[i];if(!f)return;
 var key=cur+'|'+i;
 if(f.getAttribute('data-k')!==key){
  f.setAttribute('data-k',key);
  f.src='https://maps.google.com/maps?q='+encodeURIComponent('長照 '+city(i)+' '+cur)+'&hl=zh-TW&z='+(i===0?12:11)+'&output=embed';
  f.title=city(i)+' '+curName+' 地圖';
 }
 if(st)st.textContent='目前顯示：'+city(i)+'・'+curName;
 if(open){open.hidden=false;open.href='https://www.google.com/maps/search/'+encodeURIComponent(cur+' '+city(i));}
}
links.forEach(function(a){
 a.addEventListener('click',function(e){
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.button===1)return;
  e.preventDefault();
  cur=a.getAttribute('data-q');
  var b=a.querySelector('b');curName=b?b.textContent.replace(/^[^一-鿿]+/,'').trim():cur;
  links.forEach(function(x){var on=x===a;x.classList.toggle('is-on',on);if(on)x.setAttribute('aria-current','true');else x.removeAttribute('aria-current');});
  show();
  var fr=m.querySelector('.fc-map__frames');
  if(fr&&window.innerWidth<=1024&&fr.scrollIntoView)fr.scrollIntoView({behavior:'smooth',block:'nearest'});
 });
});
radios.forEach(function(r){r.addEventListener('change',show);});
})();