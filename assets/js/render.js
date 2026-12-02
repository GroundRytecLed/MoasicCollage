/* MosaicCollage — render: 画布绘制 / 状态栏 / 缩略图 / 形状按钮
 * Copyright (C) 2026 GroundRLed
 * SPDX-License-Identifier: GPL-2.0-only
 */
(function(MC){
"use strict";
var $=MC.$, $$=MC.$$, S=MC.S, pad=MC.pad, esc=MC.esc, getVar=MC.getVar,
    preview=MC.preview, cloneMask=MC.cloneMask, SHAPES=MC.SHAPES;

function drawImageIn(x,im,px,py,pw,ph,rot){
  var iw=im.naturalWidth,ih=im.naturalHeight;
  x.save();
  x.translate(px+pw/2,py+ph/2);
  x.rotate(rot*Math.PI/180);
  if(S.fit==="stretch") x.drawImage(im,-pw/2,-ph/2,pw,ph);
  else if(S.fit==="contain"){var sc=Math.min(pw/iw,ph/ih),dw=iw*sc,dh=ih*sc;x.drawImage(im,-dw/2,-dh/2,dw,dh);}
  else{var side=Math.min(iw,ih),sx=(iw-side)/2,sy=(ih-side)/2;x.drawImage(im,sx,sy,side,side,-pw/2,-ph/2,pw,ph);}
  x.restore();
}
function drawTo(c,scale,bg,mark){
  var x=c.getContext("2d"), size=MC.canvasSize();
  x.clearRect(0,0,c.width,c.height);
  if(bg&&bg!=="transparent"){
    x.fillStyle=bg==="white"?"#fff":bg==="paper"?getVar("--paper"):bg==="ink"?getVar("--ink"):getVar("--paper");
    x.fillRect(0,0,c.width,c.height);
  }
  var o=S.out, selObj=S.selected>=0?S.slots[S.selected]:null;
  x.save();
  if(S.canvasRot){
    x.translate(c.width/2,c.height/2);
    x.rotate(S.canvasRot*Math.PI/180);
    x.translate(-size.w*scale/2,-size.h*scale/2);
  }
  S.slots.forEach(function(s){
    var px=(s.x-o.minX)*scale, py=(s.y-o.minY)*scale;
    var pw=s.w*scale, ph=s.h*scale;
    if(s.img<0){
      x.strokeStyle=getVar("--line");x.lineWidth=1;
      x.strokeRect(Math.round(px)+.5,Math.round(py)+.5,Math.max(1,Math.round(pw)-1),Math.max(1,Math.round(ph)-1));
    }else{
      var im=S.images[s.img%S.images.length];
      if(im) drawImageIn(x,im.im,px,py,pw,ph,s.rot||0);
    }
    if(mark&&selObj===s){x.strokeStyle=getVar("--accent");x.lineWidth=3;x.strokeRect(px+1.5,py+1.5,pw-3,ph-3);}
  });
  x.restore();
}
function render(){
  MC.computeOut();
  var size=MC.canvasSize(), swap=S.canvasRot%180!==0;
  preview.width=Math.round(swap?size.h:size.w);
  preview.height=Math.round(swap?size.w:size.h);
  drawTo(preview,1,$("#bg").value,true);
  $("#pageLabel").textContent="PAGE "+pad(S.page+1)+" / "+pad(MC.pageCount());
  $("#prevPage").disabled=!S.pageOn||S.page<=0;
  $("#nextPage").disabled=!S.pageOn||S.page>=MC.pageCount()-1;
  $("#stageHint").textContent=!S.images.length?"先导入图片，再选形状或预设"
    :(!S.slots.length?"当前形状没有槽位，点「点格子自定义形状」加几格"
      :(S.align?"点选槽位后再点图片可替换；拖缩略图到槽位也能指定":"自由摆放中：直接拖动画布上的图片到任意位置"));
  updateStatus();
}
function updateStatus(){
  $("#status").textContent=pad(S.images.length)+" 图 · "+pad(S.slots.length)+" 槽 · "+MC.canvasSize().w+"×"+MC.canvasSize().h+" px · "+S.ppi+" PPI";
  $("#imgCount")&&($("#imgCount").textContent=pad(S.images.length)+" / "+MC.MAX_IMAGES);
  var multi=S.pageOn&&MC.pageCount()>1;
  var ext=$("#format").value==="jpg"?"JPG":"PNG";
  $("#fileHint").textContent="文件名："+MC.config.filePrefix+"-YYYYMMDDHHmm"+(multi?"[_NN]":"")+"."+ext;
}
function renderThumbs(){
  $("#thumbs").innerHTML=S.images.map(function(im,i){
    return '<div class="thumb'+(i===S.selected?' on':'')+'" draggable="true" data-i="'+i+'">'+
      '<img src="'+im.url+'" alt=""><span class="thumb__n">'+pad(i+1)+' '+esc(im.name)+'</span>'+
      '<button type="button" class="thumb__x" data-remove="'+i+'" aria-label="移除">×</button></div>';
  }).join("");
}
function renderShapeButtons(){
  $("#shapeGrid").innerHTML=Object.keys(SHAPES).map(function(k){
    return '<button type="button" class="shape'+(k===S.shape.type?' on':'')+'" data-shape="'+k+'">'+SHAPES[k].name+'</button>';
  }).join("");
  $$("[data-shape]").forEach(function(b){
    b.addEventListener("click",function(){
      var k=b.getAttribute("data-shape");
      S.shape={type:k,fn:SHAPES[k].fn,mask:cloneMask(SHAPES[k].mask)};
      $$("[data-shape]").forEach(function(x){x.classList.toggle("on",x.getAttribute("data-shape")===k);});
      S.selected=-1; MC.buildSlots();
    });
  });
}

MC.drawImageIn=drawImageIn; MC.drawTo=drawTo; MC.render=render;
MC.updateStatus=updateStatus; MC.renderThumbs=renderThumbs; MC.renderShapeButtons=renderShapeButtons;
})(window.MC);
