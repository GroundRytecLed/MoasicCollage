/* MosaicCollage — app: 主题 / 事件绑定 / 启动
 * Copyright (C) 2026 GroundRLed
 * SPDX-License-Identifier: GPL-2.0-only
 */
(function(MC){
"use strict";
var $=MC.$, $$=MC.$$, S=MC.S, root=MC.root, pad=MC.pad,
    preview=MC.preview, escape=MC.esc, MAX_IMAGES=MC.MAX_IMAGES;

/* 预设下拉由 config.js 与 MC.registerPreset() 提供，不再写死在 HTML 里 */
(function initPresetOptions(){
  var sel=$("#preset");
  if(!sel) return;
  var html='<option value="custom">自定义</option>';
  MC.presetGroups.forEach(function(g){
    html+='<optgroup label="'+escape(g.label)+'">'+g.items.map(function(id){
      var p=MC.PRESETS[id];
      return '<option value="'+escape(id)+'">'+escape(p.name||id)+'</option>';
    }).join("")+'</optgroup>';
  });
  sel.innerHTML=html;
})();
function rotateSelection(deg){
  if(S.rotScope==="canvas"){S.canvasRot=(S.canvasRot+deg+360)%360;MC.render();}
  else{
    if(S.selected<0){alert("先点选一张图片，再旋转。");return;}
    var s=S.slots[S.selected]; s.rot=((s.rot||0)+deg+360)%360; MC.render();
  }
}

/* 缩略图：点选指定槽位 / 移除 / 拖到画布 */
$("#thumbs").addEventListener("click",function(e){
  var rm=e.target.closest("[data-remove]");
  if(rm){
    var i=+rm.getAttribute("data-remove");
    URL.revokeObjectURL(S.images[i].url); S.images.splice(i,1);
    MC.prunePages(); MC.loadPage();
    S.selected=-1; MC.renderThumbs(); MC.render(); return;
  }
  var t=e.target.closest("[data-i]");
  if(t&&S.selected>=0){MC.setSlotImg(S.selected,+t.getAttribute("data-i"));MC.loadPage();MC.renderThumbs();MC.render();}
});
$("#thumbs").addEventListener("dragstart",function(e){var t=e.target.closest("[data-i]");if(t)e.dataTransfer.setData("text/plain",t.getAttribute("data-i"));});
preview.addEventListener("dragover",function(e){e.preventDefault();});
preview.addEventListener("drop",function(e){
  e.preventDefault(); var i=+e.dataTransfer.getData("text/plain"), si=MC.hitSlot(e);
  if(isNaN(i)||!S.images[i]) return;
  if(si>=0){MC.setSlotImg(si,i);S.selected=si;}
  else if(!S.align){
    var p=MC.canvasPoint(e),o=S.out, ni=S.slots.length;
    S.slots.push({gx:p.x+o.minX,gy:p.y+o.minY,x:p.x+o.minX,y:p.y+o.minY,w:S.cellW,h:S.cellH,row:0,col:0,img:i,rot:0,free:true,fid:MC.nextFid()});
    MC.setSlotImg(ni,i); S.selected=ni;
  }
  MC.loadPage(); MC.renderThumbs(); MC.render();
});

/* 画布：点选 / 自由摆放拖动 / 交换图片 */
var down=null;
/* 触摸落下时不捕获指针：竖向手势交给浏览器滚动，只有确认横向拖动后才捕获 */
preview.addEventListener("pointerdown",function(e){
  down={i:MC.hitSlot(e),x:e.clientX,y:e.clientY,captured:false};
  if(e.pointerType!=="touch"){try{preview.setPointerCapture(e.pointerId);down.captured=true;}catch(err){}}
});
preview.addEventListener("pointermove",function(e){
  if(!down||S.align||down.i<0) return;
  var dx=e.clientX-down.x,dy=e.clientY-down.y;
  if(Math.hypot(dx,dy)<=3) return;
  if(!down.captured&&Math.abs(dx)>Math.abs(dy)){try{preview.setPointerCapture(e.pointerId);down.captured=true;}catch(err){}}
  var p=MC.canvasPoint(e),o=S.out,s=S.slots[down.i];
  s.x=p.x+o.minX-s.w/2; s.y=p.y+o.minY-s.h/2; MC.computeOut(); MC.render();
});
/* 浏览器接管滚动时会发 pointercancel，及时清掉拖拽状态，避免误交换图片 */
preview.addEventListener("pointercancel",function(){down=null;});
preview.addEventListener("pointerup",function(e){
  if(!down) return;
  var target=MC.hitSlot(e), moved=Math.hypot(e.clientX-down.x,e.clientY-down.y)>6;
  if(S.align){
    if(down.i>=0&&target>=0&&target!==down.i&&moved){
      var a=MC.imgForSlot(down.i),b=MC.imgForSlot(target);
      MC.setSlotImg(down.i,b);MC.setSlotImg(target,a);S.selected=target;
    }else if(target>=0) S.selected=target;
  }else if(down.i>=0) S.selected=down.i;
  down=null; if(S.align)S.slots.forEach(function(s){s.x=s.gx;s.y=s.gy;}); MC.renderThumbs(); MC.render();
});

/* 导入：点选拖入与整页拖放 */
$("#dropZone").addEventListener("click",function(){$("#fileInput").click();});
$("#fileInput").addEventListener("change",function(e){MC.importFiles(e.target.files);e.target.value="";});
["dragenter","dragover"].forEach(function(ev){document.addEventListener(ev,function(e){e.preventDefault();});});
document.addEventListener("drop",function(e){
  if(e.target.closest("#dropZone")||e.target.closest("#thumbs")) return;
  e.preventDefault(); if(e.dataTransfer.files.length) MC.importFiles(e.dataTransfer.files);
});

/* 网格 / 单格 / 间距 / 重复 */
$("#cellScope").addEventListener("change",MC.syncCellInputs);
$("#cellW").addEventListener("change",function(){MC.changeCell("w",this.value);});
$("#cellH").addEventListener("change",function(){MC.changeCell("h",this.value);});
$("#cellWRange").addEventListener("input",function(){MC.changeCell("w",this.value);});
$("#cellHRange").addEventListener("input",function(){MC.changeCell("h",this.value);});
["cols","rows"].forEach(function(dim){
  $("#"+dim).addEventListener("change",function(){MC.setGrid(dim,this.value);});
  $("#"+dim+"Range").addEventListener("input",function(){MC.setGrid(dim,this.value);});
});
$("#gap").addEventListener("input",function(){S.gap=+this.value;$("#gapOut").textContent=S.gap+" px";MC.buildSlots();});
$("#repeat").addEventListener("change",function(){S.repeat=this.checked;MC.buildSlots();});

/* 摆放 / 旋转 */
$("#align").addEventListener("change",function(){
  S.align=this.checked;
  if(S.align)S.slots.forEach(function(s){s.x=s.gx;s.y=s.gy;});
  S.selected=-1; MC.render();
});
$("#fit").addEventListener("change",function(){S.fit=this.value;MC.render();});
$("#rotScope").addEventListener("change",function(){S.rotScope=this.value;});
$("#rotL").addEventListener("click",function(){rotateSelection(-90);});
$("#rotR").addEventListener("click",function(){rotateSelection(90);});

/* 导出选项 */
$("#bg").addEventListener("change",MC.render);
$("#format").addEventListener("change",function(){
  $("#qualityWrap").hidden=this.value!=="jpg";
  MC.updateStatus();
});
$("#quality").addEventListener("input",function(){$("#qualityOut").textContent=this.value+"%";});

/* 画布 / PPI */
$("#canvasAuto").addEventListener("change",function(){S.canvasAuto=this.checked;MC.render();});
$("#canvasW").addEventListener("change",function(){S.canvasW=Math.max(16,+this.value||16);this.value=S.canvasW;MC.render();});
$("#canvasH").addEventListener("change",function(){S.canvasH=Math.max(16,+this.value||16);this.value=S.canvasH;MC.render();});
$("#ppi").addEventListener("change",function(){S.ppi=Math.max(24,Math.min(2400,+this.value||300));this.value=S.ppi;MC.render();});

/* 分页 */
$("#pageOn").addEventListener("change",function(){S.pageOn=this.checked;MC.gotoPage(0);});
$("#perPage").addEventListener("change",function(){S.perPage=Math.max(1,Math.min(MAX_IMAGES,+this.value||6));this.value=S.perPage;MC.gotoPage(0);});
$("#prevPage").addEventListener("click",function(){MC.gotoPage(S.page-1);});
$("#nextPage").addEventListener("click",function(){MC.gotoPage(S.page+1);});
$("#addPage").addEventListener("click",function(){
  if(!S.pageOn){S.pageOn=true;$("#pageOn").checked=true;}
  S.pages.push({imgs:{}}); MC.gotoPage(S.pages.length-1);
});
$("#delPage").addEventListener("click",function(){
  if(S.pages.length<=1){alert("至少保留一页。");return;}
  S.pages.splice(S.page,1); MC.gotoPage(Math.min(S.page,S.pages.length-1));
});

/* 预设 */
$("#preset").addEventListener("change",function(){
  var p=MC.PRESETS[this.value]; if(!p) return;
  S.cols=p.cols; S.rows=p.rows;
  var w=p.u==="mm"?MC.mmToPx(p.w):p.w, h=p.u==="mm"?MC.mmToPx(p.h):p.h;
  S.cellW=w; S.cellH=h; S.cellAspect=w/h; S.gap=0; S.canvasAuto=true;
  $("#cols").value=S.cols; $("#colsRange").value=S.cols;
  $("#rows").value=S.rows; $("#rowsRange").value=S.rows;
  $("#gap").value=0; $("#gapOut").textContent="0 px";
  $("#canvasAuto").checked=true;
  MC.syncCellInputs();
  var dim=p.u==="mm"?(p.w+"×"+p.h+" mm @ "+S.ppi+" PPI → "+w+"×"+h+" px"):(p.w+"×"+p.h+" px");
  $("#presetNote").textContent=dim+"；"+p.cols+"列×"+p.rows+"行。";
  MC.buildSlots();
});

/* 自动排布 / 清空 */
$("#autoBtn").addEventListener("click",function(){
  if(!S.images.length) return;
  if(S.pageOn) MC.autoFillPages(true);
  else { S.slots.forEach(function(s,i){MC.setSlotImg(i,i<S.images.length?i:(S.repeat?i%S.images.length:-1));}); }
  MC.loadPage(); MC.renderThumbs(); MC.render();
});
$("#clearBtn").addEventListener("click",function(){MC.curPage().imgs={};S.selected=-1;MC.loadPage();MC.renderThumbs();MC.render();});

/* 启动：主题状态完全由 theme.js 管理；返回站点链接不再属于工具本体 */
MC.theme.bind();
MC.theme.apply(MC.theme.read(), false);
MC.renderShapeButtons(); MC.syncCellInputs(); MC.buildSlots(); MC.renderThumbs();
MC.rotateSelection=rotateSelection;
})(window.MC);
