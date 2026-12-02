/* MosaicCollage — 自定义滑条：横向手势才改值，纵向手势留给页面滚动
 * Copyright (C) 2026 GroundRLed
 * SPDX-License-Identifier: GPL-2.0-only
 */
(function(MC){
"use strict";
function enhanceRange(el){
  var wrap=document.createElement("div");
  wrap.className="range";
  el.parentNode.insertBefore(wrap,el);
  wrap.appendChild(el);
  var line=document.createElement("div");line.className="range__line";
  var fill=document.createElement("div");fill.className="range__fill";
  var knob=document.createElement("div");knob.className="range__knob";
  wrap.appendChild(line);wrap.appendChild(fill);wrap.appendChild(knob);

  var lo=function(){return +el.min||0;},hi=function(){return +el.max||100;};
  function pct(){var a=lo(),b=hi();return b>a?((+el.value-a)/(b-a))*100:0;}
  function paint(){var p=Math.max(0,Math.min(100,pct()));fill.style.width=p+"%";knob.style.left="calc("+p+"% + "+(7-0.14*p)+"px)";}
  // 外部代码直接给 value 赋值时也能同步刻度
  var desc=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value");
  Object.defineProperty(el,"value",{
    get:function(){return desc.get.call(el);},
    set:function(v){desc.set.call(el,v);paint();}
  });
  el.addEventListener("input",paint);
  el.addEventListener("change",paint);
  paint();

  var active=false,pid=null,sx=0,sy=0,decided=false,horizontal=false;
  function valueAt(e){
    var r=wrap.getBoundingClientRect();
    if(!r.width)return +el.value;
    var t=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));
    return Math.round(lo()+t*(hi()-lo()));
  }
  function setVal(v){
    if(String(el.value)!==String(v)){
      el.value=v;
      el.dispatchEvent(new Event("input",{bubbles:true}));
      el.dispatchEvent(new Event("change",{bubbles:true}));
    }
  }
  wrap.addEventListener("pointerdown",function(e){
    if(e.pointerType==="mouse"&&e.button!==0)return;
    active=true;pid=e.pointerId;sx=e.clientX;sy=e.clientY;decided=false;horizontal=false;
  });
  wrap.addEventListener("pointermove",function(e){
    if(!active||e.pointerId!==pid)return;
    var dx=e.clientX-sx,dy=e.clientY-sy;
    if(!decided){
      if(Math.abs(dx)<8&&Math.abs(dy)<8)return;
      decided=true;horizontal=Math.abs(dx)>=Math.abs(dy);
      if(horizontal){try{wrap.setPointerCapture(e.pointerId);}catch(err){}}
    }
    if(!horizontal)return; // 竖向滑动：不阻止默认，页面正常滚动
    e.preventDefault();
    setVal(valueAt(e));
  });
  function stop(e){if(e&&e.pointerId!==pid)return;active=false;pid=null;}
  wrap.addEventListener("pointerup",stop);
  wrap.addEventListener("pointercancel",stop);
  wrap.addEventListener("lostpointercapture",stop);
}
MC.enhanceRange=enhanceRange;
MC.$$('input[type="range"]').forEach(enhanceRange);
})(window.MC);
