/* MosaicCollage — core: 常量 / 工具 / 形状与预设 / 全局状态
 * Copyright (C) 2026 GroundRLed
 * SPDX-License-Identifier: GPL-2.0-only
 */
(function(MC){
"use strict";

var $=function(s){return document.querySelector(s);};
var $$=function(s){return Array.prototype.slice.call(document.querySelectorAll(s));};
var cfg=MC.config;
var root=document.documentElement, GRID=cfg.shapeGrid, MAX_IMAGES=cfg.maxImages,
    MAX_GRID=cfg.maxGrid, preview=$("#preview");

function getVar(n){return getComputedStyle(root).getPropertyValue(n).trim();}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function pad(n){return String(n).padStart(2,"0");}
function cloneMask(m){return m.map(function(r){return r.slice();});}
function makeMask(fn){var m=[];for(var r=0;r<GRID;r++){m[r]=[];for(var c=0;c<GRID;c++){var x=(c+.5)/GRID*2-1,y=(r+.5)/GRID*2-1;m[r][c]=!!fn(x,y);}}return m;}
function pointInPoly(x,y,p){var inside=false;for(var i=0,j=p.length-1;i<p.length;j=i++){var xi=p[i][0],yi=p[i][1],xj=p[j][0],yj=p[j][1];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))inside=!inside;}return inside;}
function polyPts(n,rot,inner){var a=[];for(var i=0;i<n;i++){var t=(rot||0)+i*Math.PI*2/n,r=(i%2&&inner)?inner:1;a.push([Math.cos(t)*r,Math.sin(t)*r]);}return a;}

var SHAPE_FN={
  heart:function(x,y){var nx=x*1.2,ny=-y*1.2+.1,v=nx*nx+ny*ny-1;return v*v*v-nx*nx*ny*ny*ny<=0;},
  star:function(x,y){return pointInPoly(x,y,polyPts(10,-Math.PI/2,.44));},
  circle:function(x,y){return x*x+y*y<=.96;},
  hexagon:function(x,y){return pointInPoly(x,y,polyPts(6,Math.PI/6,0));},
  square:function(){return true;},
  diamond:function(x,y){return Math.abs(x)+Math.abs(y)<=1;}
};
var SHAPES={
  heart:{name:"心形",fn:SHAPE_FN.heart,mask:makeMask(SHAPE_FN.heart)},
  star:{name:"五角星",fn:SHAPE_FN.star,mask:makeMask(SHAPE_FN.star)},
  circle:{name:"圆形",fn:SHAPE_FN.circle,mask:makeMask(SHAPE_FN.circle)},
  hexagon:{name:"六边形",fn:SHAPE_FN.hexagon,mask:makeMask(SHAPE_FN.hexagon)},
  square:{name:"方形",fn:SHAPE_FN.square,mask:makeMask(SHAPE_FN.square)},
  diamond:{name:"菱形",fn:SHAPE_FN.diamond,mask:makeMask(SHAPE_FN.diamond)}
};

/* 扩展点：在 core.js 之后、app.js 启动之前调用即可加入自定义形状。
 * spec: {name, fn(x,y)->boolean} 或 {name, mask: GRID×GRID boolean[][]} */
function registerShape(id,spec){
  if(!id||!spec) return false;
  if(typeof spec.fn==="function") SHAPES[id]={name:spec.name||id,fn:spec.fn,mask:makeMask(spec.fn)};
  else if(spec.mask) SHAPES[id]={name:spec.name||id,fn:null,mask:cloneMask(spec.mask)};
  else return false;
  return true;
}

/* 扩展点：预设与下拉分组都由配置/注册生成，不再写死在 HTML 里。 */
var PRESETS={}, presetGroups=[];
function registerPreset(id,spec,group){
  if(!id||!spec) return false;
  PRESETS[id]={name:spec.name||id,cols:spec.cols,rows:spec.rows,w:spec.w,h:spec.h,u:spec.u||"px"};
  var g=group||spec.group||"自定义", found=null;
  presetGroups.some(function(x){if(x.label===g){found=x;return true;}return false;});
  if(!found){found={label:g,items:[]};presetGroups.push(found);}
  if(found.items.indexOf(id)<0) found.items.push(id);
  return true;
}
(cfg.presets||[]).forEach(function(p){registerPreset(p.id,p,p.group);});

var defShape=SHAPES[cfg.defaultShape]?cfg.defaultShape:"square";
var S={
  images:[], slots:[], out:{minX:0,minY:0,w:1,h:1},
  shape:{type:defShape,fn:SHAPES[defShape].fn,mask:cloneMask(SHAPES[defShape].mask)},
  cols:7, rows:7, cellW:cfg.defaultCellW, cellH:cfg.defaultCellH,
  cellAspect:cfg.defaultCellW/cfg.defaultCellH,
  gap:0, repeat:true, selected:-1,
  align:true, fit:"crop", rotScope:"canvas", canvasRot:0,
  canvasAuto:true, canvasW:cfg.defaultCanvasW, canvasH:cfg.defaultCanvasH, ppi:cfg.defaultPpi,
  pageOn:false, perPage:6, page:0,
  pages:[{imgs:{}}]
};

var freeSeq=0;
function nextFid(){ return ++freeSeq; }

MC.$=$; MC.$$=$$; MC.root=root; MC.GRID=GRID; MC.MAX_IMAGES=MAX_IMAGES; MC.MAX_GRID=MAX_GRID; MC.preview=preview;
MC.getVar=getVar; MC.esc=esc; MC.pad=pad; MC.cloneMask=cloneMask; MC.makeMask=makeMask;
MC.pointInPoly=pointInPoly; MC.polyPts=polyPts; MC.SHAPE_FN=SHAPE_FN; MC.SHAPES=SHAPES;
MC.S=S; MC.PRESETS=PRESETS; MC.presetGroups=presetGroups;
MC.registerShape=registerShape; MC.registerPreset=registerPreset; MC.nextFid=nextFid;
})(window.MC = window.MC || {});
