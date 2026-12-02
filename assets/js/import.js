/* MosaicCollage — import: 图片导入 / 画布坐标命中
 * Copyright (C) 2026 GroundRLed
 * SPDX-License-Identifier: GPL-2.0-only
 */
(function(MC){
"use strict";
var S=MC.S, preview=MC.preview, MAX_IMAGES=MC.MAX_IMAGES;

function importFiles(files){
  var list=Array.prototype.slice.call(files||[]).filter(function(f){return /^image\//.test(f.type);});
  var room=MAX_IMAGES-S.images.length; if(room<=0) return;
  list=list.slice(0,room);
  Promise.all(list.map(function(f){
    return new Promise(function(res){var url=URL.createObjectURL(f),im=new Image();
      im.onload=function(){res({name:f.name,url:url,im:im});};
      im.onerror=function(){URL.revokeObjectURL(url);res(null);}; im.src=url;});
  })).then(function(arr){
    arr.forEach(function(o){if(o)S.images.push(o);});
    if(S.pageOn) MC.autoFillPages(false);
    S.page=0; MC.renderThumbs(); MC.buildSlots();
  });
}
function canvasPoint(e){
  var r=preview.getBoundingClientRect();
  var sx=(e.clientX-r.left)*preview.width/r.width, sy=(e.clientY-r.top)*preview.height/r.height;
  if(S.canvasRot){
    var dx=sx-preview.width/2, dy=sy-preview.height/2, a=-S.canvasRot*Math.PI/180;
    sx=dx*Math.cos(a)-dy*Math.sin(a)+MC.canvasSize().w/2;
    sy=dx*Math.sin(a)+dy*Math.cos(a)+MC.canvasSize().h/2;
  }
  return {x:sx,y:sy};
}
function hitSlot(e){
  if(!S.slots.length) return -1;
  var p=canvasPoint(e), o=S.out;
  for(var i=0;i<S.slots.length;i++){
    var s=S.slots[i], lx=s.x-o.minX, ly=s.y-o.minY;
    if(p.x>=lx&&p.x<=lx+s.w&&p.y>=ly&&p.y<=ly+s.h) return i;
  }
  return -1;
}

MC.importFiles=importFiles; MC.canvasPoint=canvasPoint; MC.hitSlot=hitSlot;
})(window.MC);
