"use strict";
(() => {
 const r=window.suiteReleases||{};
 const hosts={chrome:"chromewebstore.google.com",edge:"microsoftedge.microsoft.com",firefox:"addons.mozilla.org",android:"ariavisionapps.com",windows:"apps.microsoft.com"};
 const labels={chrome:"Chrome Web Store",edge:"Edge Add-ons",firefox:"Firefox Add-ons",android:"Download signed APK",windows:"Get it from Microsoft Store"};
 function publish(id,url){
   const el=document.getElementById(id);
   const target=new URL(url);
   if(target.protocol!=="https:"||target.host!==hosts[id]||target.username||target.password)return;
   if(id==="android"&&(!/^[a-f0-9]{64}$/.test(r.android.sha256)||!target.pathname.endsWith(".apk")))return;
   const a=document.createElement("a");a.href=target.href;a.textContent=labels[id]+" ↗";a.rel="noopener";el.replaceChildren(a);
   if(id==="android"){const small=document.createElement("small");small.textContent="SHA-256 · "+r.android.sha256;el.append(small)}
 }
 for(const id of ["chrome","firefox","edge"])if(r[id])publish(id,r[id]);
 if(r.android)publish("android",r.android.url);
 if(r.windows===true){publish("windows","https://apps.microsoft.com/detail/9PLC71SV441C?cid=avauthsuite");document.getElementById("stage").textContent="Windows · One-time purchase"}
 const links=[...document.querySelectorAll(".pills a")];
 function show(){
 const current=links.find(a=>a.hash===location.hash)||links[0];
 for(const a of links){
   const selected=a===current;
   a.setAttribute("aria-current",String(selected));document.querySelector(a.hash).hidden=!selected;
 }
 }
 addEventListener("hashchange",()=>{show();if(links.some(a=>a.hash===location.hash))document.getElementById("setup").scrollIntoView()});show();
})();