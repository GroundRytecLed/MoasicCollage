/* MosaicCollage — config: 工具级默认值与可覆盖配置
 * Copyright (C) 2026 GroundRLed
 * SPDX-License-Identifier: GPL-2.0-only
 *
 * 本文件只描述工具自身行为，不含站点信息，也不含任何设计语言细节。
 * Fork 可在加载本文件之前定义 window.MC_CONFIG 覆盖同名键，或直接修改 DEFAULTS。
 */
(function(){
"use strict";

var DEFAULTS={
  version:"1.1.0",
  brand:"MosaicCollage",
  /* 主题状态由工具自己持有；旧站点键只用于一次性迁移。 */
  themeKey:"mosaic-theme-mode",
  legacyThemeKeys:["ps-theme-mode"],
  defaultTheme:"auto",
  /* 导出文件名前缀：MOSAICGR-YYYYMMDDHHmm[_NN].PNG|JPG */
  filePrefix:"MOSAICGR",
  maxImages:60,
  maxGrid:12,
  shapeGrid:12,
  defaultShape:"square",
  defaultCellW:120,
  defaultCellH:120,
  defaultCanvasW:840,
  defaultCanvasH:840,
  defaultPpi:300,
  presets:[
    {id:"id1-1",name:"一寸 · 1 张",group:"证件照",cols:1,rows:1,w:25,h:35,u:"mm"},
    {id:"id1-4",name:"一寸 · 4 张",group:"证件照",cols:2,rows:2,w:25,h:35,u:"mm"},
    {id:"id1-8",name:"一寸 · 8 张",group:"证件照",cols:4,rows:2,w:25,h:35,u:"mm"},
    {id:"id2-1",name:"二寸 · 1 张",group:"证件照",cols:1,rows:1,w:35,h:49,u:"mm"},
    {id:"id2-4",name:"二寸 · 4 张",group:"证件照",cols:2,rows:2,w:35,h:49,u:"mm"},
    {id:"moments-1",name:"朋友圈 · 单图 1080",group:"社交",cols:1,rows:1,w:1080,h:1080,u:"px"},
    {id:"moments-9",name:"朋友圈 · 九宫格",group:"社交",cols:3,rows:3,w:360,h:360,u:"px"}
  ]
};

var cfg={},k;
for(k in DEFAULTS){if(Object.prototype.hasOwnProperty.call(DEFAULTS,k)) cfg[k]=DEFAULTS[k];}
var over=window.MC_CONFIG;
if(over&&typeof over==="object"){
  for(k in over){if(Object.prototype.hasOwnProperty.call(over,k)&&Object.prototype.hasOwnProperty.call(DEFAULTS,k)) cfg[k]=over[k];}
}
window.MC=window.MC||{};
window.MC.config=cfg;
})();
