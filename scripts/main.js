/* main.js : loader, thème, navigation (lien actif), reveal au scroll, typing, curseur. JS natif, sans dépendance. */
(function(){"use strict";
var root=document.documentElement,reduce=matchMedia("(prefers-reduced-motion: reduce)").matches,desk=matchMedia("(min-width:1024px) and (min-height:500px)");
root.classList.add("js");
function ready(){var l=document.querySelector(".loader");if(l){l.classList.add("done");setTimeout(function(){l.remove()},800)}}
addEventListener("load",function(){setTimeout(ready,reduce?0:1100)});setTimeout(ready,3500);
/* Thème */
var tb=document.querySelector(".theme-btn"),ti=tb.querySelector("i"),mt=document.querySelector('meta[name="theme-color"]');
function theme(){var l=root.classList.contains("light-mode");ti.className=l?"fa-regular fa-moon":"fa-regular fa-sun";tb.setAttribute("aria-label",l?"Switch to dark mode":"Switch to light mode");mt.setAttribute("content",l?"#F5F5F0":"#0A0A0A")}
tb.addEventListener("click",function(){root.classList.toggle("light-mode");try{localStorage.setItem("mode",root.classList.contains("light-mode")?"light":"dark")}catch(e){}theme()});theme();
/* Navigation */
var content=document.getElementById("content"),links=[].slice.call(document.querySelectorAll("header nav a")),secs=[].slice.call(content.querySelectorAll("section[id]")),navList=document.querySelector("header nav ul"),active=null,lock=false,lt=null;
function setActive(id){if(id===active)return;active=id;links.forEach(function(a){var on=a.hash==="#"+id;a.classList.toggle("active",on);if(on){a.setAttribute("aria-current","true");if(!desk.matches&&navList.scrollWidth>navList.clientWidth)navList.scrollTo({left:a.offsetLeft-(navList.clientWidth-a.offsetWidth)/2,behavior:reduce?"auto":"smooth"})}else a.removeAttribute("aria-current")})}
if("IntersectionObserver" in window){
 var spy=new IntersectionObserver(function(es){if(lock)return;es.forEach(function(e){if(e.isIntersecting)setActive(e.target.id)})},{rootMargin:"-45% 0px -54% 0px"});secs.forEach(function(s){spy.observe(s)});
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("visible");io.unobserve(e.target)}})},{threshold:.12});
 [].forEach.call(document.querySelectorAll(".reveal"),function(el,i){el.style.setProperty("--i",i%4);io.observe(el)});
}else[].forEach.call(document.querySelectorAll(".reveal"),function(el){el.classList.add("visible")});
function edges(){if(lock)return;var t,c,h;if(desk.matches){t=content.scrollTop;c=content.clientHeight;h=content.scrollHeight}else{t=scrollY;c=innerHeight;h=document.documentElement.scrollHeight}
 if(t<=2)setActive(secs[0].id);else if(t+c>=h-2)setActive(secs[secs.length-1].id)}
content.addEventListener("scroll",edges,{passive:true});addEventListener("scroll",edges,{passive:true});
document.addEventListener("click",function(e){if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey)return;var a=e.target.closest('a[href^="#"]');if(!a)return;var t=a.hash.length>1&&document.getElementById(a.hash.slice(1));if(!t||secs.indexOf(t)<0)return;
 e.preventDefault();lock=true;clearTimeout(lt);lt=setTimeout(function(){lock=false},900);setActive(t.id);var b=reduce?"auto":"smooth";
 if(desk.matches)content.scrollTo({top:t.getBoundingClientRect().top-content.getBoundingClientRect().top+content.scrollTop,behavior:b});else scrollTo({top:Math.max(0,t.getBoundingClientRect().top+scrollY-12),behavior:b});
 try{history.replaceState(null,"","#"+t.id)}catch(x){}t.setAttribute("tabindex","-1");t.focus({preventScroll:true})});
setActive(secs[0].id);
/* Typing */
var role=document.getElementById("role");
if(role&&!reduce){var roles=["Web Developer","Front-End Developer","Back-End Developer","Full-Stack Developer in training","Software Engineering Student"],ri=0;
 (function type(){var t=roles[ri],i=0;role.textContent="";var iv=setInterval(function(){if(i<t.length){role.textContent+=t.charAt(i++);return}clearInterval(iv);setTimeout(function(){ri=(ri+1)%roles.length;type()},1400)},70)})()}
/* Curseur + parallax léger de la photo (souris uniquement) */
if(!reduce&&matchMedia("(hover:hover) and (pointer:fine)").matches){var c=document.querySelector(".cursor"),im=document.querySelector(".user-profile-img img"),x=0,y=0,cx=0,cy=0;
 addEventListener("mousemove",function(e){x=e.clientX;y=e.clientY;c.style.opacity=1;if(im)im.style.transform="translate("+((x/innerWidth-.5)*-10)+"px,"+((y/innerHeight-.5)*-10)+"px)"},{passive:true});
 (function loop(){cx+=(x-cx)*.2;cy+=(y-cy)*.2;c.style.transform="translate("+cx+"px,"+cy+"px)";requestAnimationFrame(loop)})();
 document.addEventListener("mouseover",function(e){c.classList.toggle("hover",!!e.target.closest("a,button,.card"))})}
})();
