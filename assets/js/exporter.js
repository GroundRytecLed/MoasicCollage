/* MosaicCollage — exporter: PNG pHYs / JPG JFIF 元数据、命名与下载
 * Copyright (C) 2026 GroundRLed
 * SPDX-License-Identifier: GPL-2.0-only
 */
(function(MC){
"use strict";
var $=MC.$, S=MC.S, pad=MC.pad;

/* PNG pHYs / JPG JFIF：写入 PPI 元数据 */
var CRC_T=(function(){var t=[];for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);t[n]=c>>>0;}return t;})();
function crc32(buf){var c=0xFFFFFFFF;for(var i=0;i<buf.length;i++)c=CRC_T[(c^buf[i])&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
async function withDpi(blob,ppi,isPng){
  if(!ppi||ppi<=0) return blob;
  var u8=new Uint8Array(await blob.arrayBuffer());
  if(isPng){
    var ppm=Math.round(ppi/0.0254), found=false;
    for(var i=8;i<u8.length-12;i++){if(u8[i]===112&&u8[i+1]===72&&u8[i+2]===89&&u8[i+3]===115){found=true;break;}}
    if(found) return blob;
    var ch=new Uint8Array(21),dv=new DataView(ch.buffer);
    dv.setUint32(0,9); ch.set([112,72,89,115],4); dv.setUint32(8,ppm); dv.setUint32(12,ppm); ch[16]=1;
    dv.setUint32(17,crc32(ch.subarray(4,17)));
    var out=new Uint8Array(u8.length+21);
    out.set(u8.subarray(0,33),0); out.set(ch,33); out.set(u8.subarray(33),54);
    return new Blob([out],{type:"image/png"});
  }else{
    if(u8[0]!==0xFF||u8[1]!==0xD8) return blob;
    var app=new Uint8Array([0xFF,0xE0,0x00,0x10,0x4A,0x46,0x49,0x46,0x00,0x01,0x01,0x01,
      (ppi>>8)&0xFF,ppi&0xFF,(ppi>>8)&0xFF,ppi&0xFF,0,0]);
    var o2=new Uint8Array(u8.length+18);
    o2.set(u8.subarray(0,2),0); o2.set(app,2); o2.set(u8.subarray(2),20);
    return new Blob([o2],{type:"image/jpeg"});
  }
}
function stamp(){var d=new Date();return ""+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+pad(d.getHours())+pad(d.getMinutes());}
function fileName(pi,total,ext){return MC.config.filePrefix+"-"+stamp()+(total>1?"_"+pad(pi+1):"")+"."+ext;}
function saveBlob(blob,name){var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},1500);}

$("#exportBtn").addEventListener("click",async function(){
  if(!S.slots.length){alert("还没有槽位，先导入图片并用格子画个形状。");return;}
  var fmt=$("#format").value, bg=$("#bg").value, ext=fmt==="png"?"PNG":"JPG";
  if(fmt==="jpg"&&bg==="transparent") bg="white";
  var total=S.pageOn?MC.pageCount():1, oldPage=S.page;
  var quality=(+$("#quality").value||92)/100;
  for(var p=0;p<total;p++){
    S.page=p; MC.loadPage();
    var c=document.createElement("canvas"), size=MC.canvasSize(), swap=S.canvasRot%180!==0;
    c.width=Math.max(1,Math.round(swap?size.h:size.w));
    c.height=Math.max(1,Math.round(swap?size.w:size.h));
    MC.drawTo(c,1,bg,false);
    var blob=await new Promise(function(res){c.toBlob(res,fmt==="png"?"image/png":"image/jpeg",quality);});
    if(!blob) continue;
    blob=await withDpi(blob,S.ppi,fmt==="png");
    saveBlob(blob,fileName(p,total,ext));
    if(p<total-1) await new Promise(function(r){setTimeout(r,250);});
  }
  S.page=oldPage; MC.loadPage(); MC.render();
});

MC.crc32=crc32; MC.withDpi=withDpi; MC.stamp=stamp; MC.fileName=fileName; MC.saveBlob=saveBlob;
})(window.MC);
