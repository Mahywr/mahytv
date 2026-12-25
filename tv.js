(function(){
'use strict';
function el(id){return document.getElementById(id);}
var tiles=[el('youtube'),el('movies'),el('ps')], full=el('full'), overlay=el('overlay');
var ports=el('ports').getElementsByTagName('button'), done=el('close');
var pos=0, port=0, doc=document.documentElement;
function read(key){try{return localStorage.getItem('mahytv.'+key);}catch(e){return null;}}
function save(key,val){try{localStorage.setItem('mahytv.'+key,String(val));return true;}catch(e){return false;}}
function clock(){
 var d=new Date(), days=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
 el('day').textContent=days[d.getDay()]+' '+d.getDate()+' '+months[d.getMonth()];
 el('clock').textContent=('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);
}
clock();setInterval(clock,10000);
function focusTile(i){pos=(i+3)%3;tiles[pos].focus();}
function highlight(){
 el('tip').textContent='Turn on the console. Press INPUT on your TV remote and choose '+(port?'HDMI '+port+'.':'the HDMI port connected to your PS5.');
 for(var i=0;i<3;i++)ports[i].setAttribute('aria-pressed',String(i+1===port));
}
function openPS(){
 overlay.hidden=false;highlight();(port?done:ports[0]).focus();
}
function closePS(){overlay.hidden=true;focusTile(2);}
function setPort(i){
 port=i+1;
 el('remember').textContent=save('ps5',port)?'Saved on this device. Change port below.':'Selected for this session only.';
 highlight();done.focus();
}
var start=+read('last'), previous=+read('ps5');
if(previous>=1&&previous<=3&&previous%1===0)port=previous;
tiles.forEach(function(t,i){
 t.onfocus=function(){pos=i;};
 t.onmouseenter=function(){if(overlay.hidden)t.focus();};
 t.onclick=function(){save('last',i);if(i===2)openPS();};
 ports[i].onclick=function(){setPort(i);};
});
done.onclick=closePS;
overlay.onclick=function(e){if(e.target===overlay)closePS();};
var enter=doc.requestFullscreen||doc.webkitRequestFullscreen, leave=document.exitFullscreen||document.webkitExitFullscreen;
full.hidden=typeof enter!=='function'||typeof leave!=='function';
function big(){return document.fullscreenElement||document.webkitFullscreenElement;}
function updateScreen(){full.querySelector('span').textContent=big()?'Exit full screen':'Full screen';}
function toggle(){
 try{var r=big()?leave.call(document):enter.call(doc);if(r&&r.catch)r.catch(unavailable);}catch(e){unavailable();}
 focusTile(pos);
}
function unavailable(){full.hidden=true;focusTile(pos);}
full.onclick=toggle;
document.addEventListener('fullscreenchange',updateScreen);
document.addEventListener('webkitfullscreenchange',updateScreen);
document.addEventListener('keydown',function(e){
 var k=e.keyCode||e.which, a=document.activeElement, modal=!overlay.hidden;
 var dx=k===37?-1:k===39?1:0,dy=k===38?-1:k===40?1:0;
 if(modal&&(k===27||k===8||k===461||k===10009)){e.preventDefault();closePS();return;}
 if(k===13||k===32||k===23||k===66||e.key==='Enter'){
  e.preventDefault();if(e.repeat)return;
  if(modal){if(overlay.contains(a))a.click();else done.focus();}
  else if(a===full)toggle();else tiles[pos].click();
  return;
 }
 if(!dx&&!dy&&k!==9)return;
 e.preventDefault();
 if(modal){
  var j=[ports[0],ports[1],ports[2],done].indexOf(a);
  if(k===9){[ports[0],ports[1],ports[2],done][(j+(e.shiftKey?-1:1)+4)%4].focus();return;}
  if(dy){(j===3?ports[(port||1)-1]:done).focus();return;}
  ports[((j===3?(port||1)-1:j)+dx+3)%3].focus();return;
 }
 if(k===9){
  var cycle=full.hidden?tiles:tiles.concat([full]), idx=cycle.indexOf(a);
  cycle[(idx+(e.shiftKey?-1:1)+cycle.length)%cycle.length].focus();return;
 }
 if(a===full){focusTile(pos);return;}
 if(dx)focusTile(pos+dx);
 else if(window.innerHeight>window.innerWidth&&pos+dy>=0&&pos+dy<3)focusTile(pos+dy);
 else if(dy>0&&!full.hidden)full.focus();else focusTile(pos);
});
focusTile(start===1||start===2?start:0);
window.addEventListener('pageshow',function(){if(overlay.hidden)focusTile(pos);clock();});
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(function(){});
})();
