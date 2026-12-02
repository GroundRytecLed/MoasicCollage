/* MosaicCollage — theme: 昼 / 夜 / 自动三态
 * Copyright (C) 2026 GroundRLed
 * SPDX-License-Identifier: GPL-2.0-only
 *
 * 只负责 data-theme / data-theme-mode 与按钮文案，不关心具体配色。
 * 在 <head> 中先于样式加载并立即执行 preflight，避免首屏闪一下浅色。
 */
(function(MC){
"use strict";
var cfg=MC.config, root=document.documentElement,
    mq=window.matchMedia("(prefers-color-scheme: dark)");

function valid(m){return m==="light"||m==="dark"||m==="auto";}
function forced(){
  var v=new URLSearchParams(location.search).get("theme");
  return valid(v)?v:null;
}
function read(){
  var m=null;
  try{m=localStorage.getItem(cfg.themeKey);}catch(e){}
  if(!valid(m)){
    (cfg.legacyThemeKeys||[]).some(function(k){
      var v=null;
      try{v=localStorage.getItem(k);}catch(e){}
      if(!valid(v)) return false;
      m=v;
      try{localStorage.setItem(cfg.themeKey,v);}catch(e){}
      return true;
    });
  }
  if(!valid(m)) m=cfg.defaultTheme||"auto";
  var f=forced();
  return f||m;
}
function resolve(m){return m==="auto"?(mq.matches?"dark":"light"):m;}
function label(m){return m==="auto"?"自动":(m==="dark"?"夜":"昼");}
function apply(m,persist){
  if(!valid(m)) m=cfg.defaultTheme||"auto";
  root.setAttribute("data-theme",resolve(m));
  root.setAttribute("data-theme-mode",m);
  var b=document.getElementById("themeBtn");
  if(b) b.textContent="主题："+label(m);
  if(persist!==false){try{localStorage.setItem(cfg.themeKey,m);}catch(e){}}
  if(MC.render) MC.render();
}
function preflight(){apply(read(),false);}
function bind(){
  var b=document.getElementById("themeBtn");
  if(b) b.addEventListener("click",function(){
    var cur=root.getAttribute("data-theme-mode")||cfg.defaultTheme||"auto";
    apply(cur==="light"?"dark":cur==="dark"?"auto":"light");
  });
  if(mq.addEventListener) mq.addEventListener("change",function(){
    if((root.getAttribute("data-theme-mode")||"auto")==="auto") apply("auto",false);
  });
}

MC.theme={key:cfg.themeKey,read:read,resolve:resolve,label:label,apply:apply,preflight:preflight,bind:bind,forced:forced};
preflight();
})(window.MC=window.MC||{});
