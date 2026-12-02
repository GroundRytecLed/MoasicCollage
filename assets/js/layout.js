/* MosaicCollage — layout: 分页 / 槽位 / 单格 / 画布尺寸
 * Copyright (C) 2026 GroundRLed
 * SPDX-License-Identifier: GPL-2.0-only
 */
(function(MC){
"use strict";
var $=MC.$, S=MC.S, GRID=MC.GRID;

function mmToPx(mm){return Math.round(mm/25.4*S.ppi);}
// 每页独立保存「槽位序号 → 图片索引」，新建页默认空白。
// imgs 是稀疏映射：没有键 = 空槽；显式 -1 也视为空。
function pageCount(){ return S.pageOn ? Math.max(1,S.pages.length) : 1; }
function curPage(){ if(!S.pages[S.page]) S.pages[S.page]={imgs:{}}; return S.pages[S.page]; }
function pageImages(){ return S.images; }
function slotKey(s){ if(!s) return ""; return s.free?("f"+s.fid):("g"+s.row+":"+s.col); }
function imgForSlot(i){
  var s=S.slots[i]; if(!s) return -1;
  var v=curPage().imgs[slotKey(s)];
  if(v===undefined||v===null) return -1;
  return v<S.images.length?v:-1;
}
function setSlotImg(i,v){ var s=S.slots[i]; if(s) curPage().imgs[slotKey(s)]=v; }
function loadPage(){ S.slots.forEach(function(s,i){s.img=imgForSlot(i);}); }
// 把图片按 perPage 顺序铺到各页（仅填空槽，不覆盖手动排布）
function autoFillPages(overwrite){
  var per=S.perPage;
  S.pages.forEach(function(pg,p){
    var start=p*per;
    S.slots.forEach(function(s,i){
      var k=slotKey(s);
      if(pg.imgs[k]!==undefined&&!overwrite) return;
      var idx=start+i;
      pg.imgs[k]= idx<S.images.length ? idx : (S.repeat&&S.images.length ? idx%S.images.length : -1);
    });
  });
}
// 清理所有页里超出图片数的索引
function prunePages(){
  S.pages.forEach(function(pg){
    Object.keys(pg.imgs).forEach(function(k){ if(pg.imgs[k]>=S.images.length) delete pg.imgs[k]; });
  });
}
function normalizePages(){ while(S.pages.length<1) S.pages.push({imgs:{}}); if(S.page>=S.pages.length) S.page=S.pages.length-1; }
function gotoPage(p){
  normalizePages(); S.page=Math.max(0,Math.min(pageCount()-1,p));
  loadPage(); MC.renderThumbs(); MC.render();
}

function computeOut(){
  var items=S.slots;
  if(!items.length){S.out={minX:0,minY:0,w:1,h:1};return;}
  var minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  items.forEach(function(s){
    if(s.x<minX)minX=s.x; if(s.y<minY)minY=s.y;
    if(s.x+s.w>maxX)maxX=s.x+s.w; if(s.y+s.h>maxY)maxY=s.y+s.h;
  });
  S.out={minX:minX,minY:minY,w:Math.max(1,maxX-minX),h:Math.max(1,maxY-minY)};
}

function buildSlots(){
  var cols=S.cols,rows=S.rows;
  var cw=S.cellW,ch=S.cellH,gap=Math.min(S.gap,Math.min(cw,ch)*0.45);
  var fn=S.shape.fn, slots=[];
  for(var r=0;r<rows;r++){
    for(var c=0;c<cols;c++){
      var x=(c+.5)/cols*2-1, y=(r+.5)/rows*2-1;
      var active=fn?!!fn(x,y):(function(){
        var hr=Math.min(GRID-1,Math.round(r*(GRID-1)/Math.max(1,rows-1)));
        var hc=Math.min(GRID-1,Math.round(c*(GRID-1)/Math.max(1,cols-1)));
        return !!(S.shape.mask[hr]&&S.shape.mask[hr][hc]);
      })();
      if(active){
        var gx=c*(cw+gap)+gap/2, gy=r*(ch+gap)+gap/2;
        slots.push({gx:gx,gy:gy,x:gx,y:gy,w:Math.max(8,cw-gap),h:Math.max(8,ch-gap),row:r,col:c,img:-1,rot:0});
      }
    }
  }
  S.slots=slots;
  normalizePages(); loadPage();
  computeOut(); MC.render(); MC.updateStatus();
}

function targetSlots(){
  var scope=$("#cellScope").value;
  var idx=Math.max(1,+$("#cellIndex").value||1)-1;
  return S.slots.filter(function(s){
    if(scope==="global") return true;
    if(scope==="row") return s.row===idx;
    if(scope==="col") return s.col===idx;
    if(scope==="one") return S.slots.indexOf(s)===S.selected;
    return false;
  });
}
// 宽 / 高一改就立即应用；「宽高联动」开启时按当前比例跟随，关闭时两边独立。
function applyCell(w,h){
  w=Math.max(8,Math.round(+w||S.cellW));
  h=Math.max(8,Math.round(+h||S.cellH));
  S.cellW=w; S.cellH=h; S.cellAspect=w/h;
  MC.syncCellInputs();
  if($("#cellScope").value==="global"){ buildSlots(); return; }
  // 局部调整：同步重算槽位坐标，避免尺寸变了但位置还停在旧网格上
  var gap=Math.min(S.gap,Math.min(w,h)*0.45);
  targetSlots().forEach(function(s){
    s.w=w; s.h=h;
    if(!s.free){ s.x=s.gx=s.col*(w+gap)+gap/2; s.y=s.gy=s.row*(h+gap)+gap/2; }
  });
  computeOut(); MC.render();
}
function changeCell(dim,v){
  var w=S.cellW,h=S.cellH;
  v=Math.max(8,Math.round(+v||(dim==="w"?w:h)));
  if(dim==="w") w=v; else h=v;
  if($("#cellLock").checked){
    if(dim==="w") h=Math.max(8,Math.round(v/S.cellAspect));
    else w=Math.max(8,Math.round(v*S.cellAspect));
  }
  applyCell(w,h);
}

function canvasSize(){
  var w=S.canvasAuto?Math.round(S.out.w):S.canvasW;
  var h=S.canvasAuto?Math.round(S.out.h):S.canvasH;
  return {w:Math.max(1,w),h:Math.max(1,h)};
}
function setGrid(dim,v){
  v=Math.max(1,Math.min(MC.MAX_GRID,+v||1));
  S[dim]=v;
  $("#"+dim).value=v; $("#"+dim+"Range").value=v;
  buildSlots();
}
function syncCellInputs(){
  $("#cellW").value=S.cellW; $("#cellH").value=S.cellH;
  [["cellWRange",S.cellW],["cellHRange",S.cellH]].forEach(function(pair){
    var el=$("#"+pair[0]);
    if(+el.max<pair[1]) el.max=pair[1];        // 预设可能大于滑块默认上限
    else if(pair[1]<=600&&+el.max>600) el.max=600;
    el.value=pair[1];
  });
  var scope=$("#cellScope").value;
  $("#cellIndexWrap").style.display=(scope==="one"||scope==="row"||scope==="col")?"flex":"none";
  $("#idxLabel").textContent=scope==="col"?"列号":scope==="row"?"行号":"格号";
  var s=S.slots[S.selected];
  if(scope==="one"&&s) $("#cellIndex").value=S.slots.indexOf(s)+1;
  if(scope==="row"&&s) $("#cellIndex").value=s.row+1;
  if(scope==="col"&&s) $("#cellIndex").value=s.col+1;
}

MC.mmToPx=mmToPx; MC.pageCount=pageCount; MC.curPage=curPage; MC.pageImages=pageImages;
MC.slotKey=slotKey; MC.imgForSlot=imgForSlot; MC.setSlotImg=setSlotImg; MC.loadPage=loadPage;
MC.autoFillPages=autoFillPages; MC.prunePages=prunePages; MC.normalizePages=normalizePages; MC.gotoPage=gotoPage;
MC.computeOut=computeOut; MC.buildSlots=buildSlots; MC.targetSlots=targetSlots;
MC.applyCell=applyCell; MC.changeCell=changeCell; MC.canvasSize=canvasSize;
MC.setGrid=setGrid; MC.syncCellInputs=syncCellInputs;
})(window.MC);
