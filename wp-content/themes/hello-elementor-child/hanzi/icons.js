(function(){
'use strict';
var I=window.HZ_ICONS;if(!I)return;
var area=document.getElementById('hz-practice');if(!area||!window.MutationObserver)return;
function fill(){
 var f=area.querySelector('.hz-flash__face');if(!f||f.querySelector('.hz-flash__i'))return;
 if(f.children.length<3)return; /* 翻到答案面才顯示圖示，避免提示答案 */
 var c=f.querySelector('.hz-flash__c');if(!c)return;
 var e=I[c.textContent];if(!e)return;
 var s=document.createElement('div');s.className='hz-flash__i';s.setAttribute('aria-hidden','true');s.textContent=e;
 f.insertBefore(s,f.firstChild);
}
new MutationObserver(fill).observe(area,{childList:true,subtree:true});
fill();
})();