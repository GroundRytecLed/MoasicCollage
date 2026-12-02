/* MosaicCollage — editor: 12×12 自定义形状编辑器
 * Copyright (C) 2026 GroundRLed
 * SPDX-License-Identifier: GPL-2.0-only
 */
(function(MC){
"use strict";
var $=MC.$, S=MC.S, GRID=MC.GRID, cloneMask=MC.cloneMask, getVar=MC.getVar;

var editor={mask:null,hist:[],paint:null,cs:0,ox:0,oy:0};
var ec=$("#editorCanvas"),ectx=ec.getContext("2d");
function pushHist(){editor.hist.push(cloneMask(editor.mask));if(editor.hist.length>40)editor.hist.shift();}
function layoutEditor(){var pad=20,aw=ec.width-pad*2,ah=ec.height-pad*2;editor.cs=Math.min(aw/GRID,ah/GRID);editor.ox=(ec.width-editor.cs*GRID)/2;editor.oy=(ec.height-editor.cs*GRID)/2;}
function drawEditor(){
  layoutEditor();ectx.clearRect(0,0,ec.width,ec.height);
  var line=getVar("--line"),ink=getVar("--ink"),acc=getVar("--accent");
  for(var r=0;r<GRID;r++)for(var c=0;c<GRID;c++){
    var x=editor.ox+c*editor.cs,y=editor.oy+r*editor.cs;
    ectx.fillStyle=editor.mask[r][c]?acc:getVar("--paper");ectx.fillRect(x+.5,y+.5,editor.cs-1,editor.cs-1);
    ectx.strokeStyle=line;ectx.lineWidth=1;ectx.strokeRect(x+.5,y+.5,editor.cs-1,editor.cs-1);
  }
  ectx.strokeStyle=ink;ectx.lineWidth=1;ectx.strokeRect(editor.ox+.5,editor.oy+.5,editor.cs*GRID,editor.cs*GRID);
}
function cellFromEvent(e){
  var r=ec.getBoundingClientRect();
  var px=(e.clientX-r.left)*ec.width/r.width,py=(e.clientY-r.top)*ec.height/r.height;
  var c=Math.floor((px-editor.ox)/editor.cs),row=Math.floor((py-editor.oy)/editor.cs);
  if(c<0||row<0||c>=GRID||row>=GRID)return null;
  return {c:c,r:row};
}
function paintCell(e,v){var p=cellFromEvent(e);if(p&&editor.mask[p.r][p.c]!==v){editor.mask[p.r][p.c]=v;drawEditor();}}
function openEditor(){editor.mask=cloneMask(S.shape.mask);editor.hist=[];editor.paint=null;$("#editorModal").hidden=false;drawEditor();}

ec.addEventListener("pointerdown",function(e){var p=cellFromEvent(e);if(!p)return;pushHist();editor.paint=!editor.mask[p.r][p.c];paintCell(e,editor.paint);try{ec.setPointerCapture(e.pointerId);}catch(err){}});
ec.addEventListener("pointermove",function(e){if(editor.paint!==null)paintCell(e,editor.paint);});
ec.addEventListener("pointerup",function(){editor.paint=null;});
$("#editorModal").addEventListener("click",function(e){
  var b=e.target.closest("[data-em]");if(!b)return;var a=b.getAttribute("data-em");
  if(a==="invert"){pushHist();for(var r=0;r<GRID;r++)for(var c=0;c<GRID;c++)editor.mask[r][c]=!editor.mask[r][c];drawEditor();}
  else if(a==="clear"){pushHist();for(var r2=0;r2<GRID;r2++)for(var c2=0;c2<GRID;c2++)editor.mask[r2][c2]=false;drawEditor();}
  else if(a==="undo"){if(editor.hist.length){editor.mask=editor.hist.pop();drawEditor();}}
  else if(a==="cancel"){$("#editorModal").hidden=true;}
  else if(a==="done"){S.shape={type:"custom",mask:cloneMask(editor.mask)};$("#editorModal").hidden=true;S.selected=-1;MC.buildSlots();}
});
$("#editorBtn").addEventListener("click",openEditor);

MC.drawEditor=drawEditor; MC.openEditor=openEditor;
})(window.MC);
