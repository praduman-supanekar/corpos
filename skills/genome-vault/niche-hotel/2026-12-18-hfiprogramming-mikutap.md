---
vault: niche-hotel
repo: HFIProgramming/mikutap
stars: 1791
url: https://github.com/HFIProgramming/mikutap
harvested: 2026-12-18
topics: css, html, js, mikutap, music
---
# mikutap (niche-hotel)
> A Mainland China Friendly and independent version extracted from https://aidn.jp/mikutap

## Architecture & Documentation
# mikutap
A Mainland China friendly and independent version extracted from https://aidn.jp/mikutap  
   
![](https://i.loli.net/2017/12/23/5a3e0812758da.gif)  

# 致所有自行编辑修改的人

请在任何时候**不要移除原作者信息**。你可以添加你自己名字上去，但是保留原作者信息是最基本的尊重。

如果你用于了推广、广告等用途，请参见下方许可证要求联系原作者，谢谢。

# 为什么要做这个  
因为很有趣，觉得应该分享给大家，降低国内用户访问的成本  
Related: https://www.v2ex.com/t/403054#reply0    

# 修改说明  
- 完全集成所需字体及脚本
- 进行了汉化
- 移除了社交分享按钮
- 移除了原作者的Google Analysis
- 移除了页面上部分属性
- 增加了作品来源说明
- 更新了依赖
- 少量兼容性修复

# @TODO
- ~~使用JSDelivr分发，并minify~~（由于投毒事件计划取消，详细请见 https://www.v2ex.com/t/403110 ）

# 版权说明  
遵循原作者的说明，作品仅用于非盈利的公共使用用途，无需告知  

商业用途请直接联系作者，[详情](https://aidn.jp/about/)
```
daniwell@aidn.jp
※ 本サイトにて公開している楽曲は非営利かつ公序良俗に反しない限り、連絡なしにご自由にお使いいただいて構いません。
※ エグジットチューンズ管理楽曲（「Nyan Cat」や「ねこみみスイッチ」など）の商用利用につきましては、下記お問い合わせ窓口よりご連絡ください。
http://exittunes.com/license/
```
由于违规使用本repo带来的后果HFIProgramming不承担结果  

# DEMO  

https://hfiprogramming.github.io/mikutap/



## Extracted Code Structure & Patterns

### Source File: `README.md`
```md
# mikutap
A Mainland China friendly and independent version extracted from https://aidn.jp/mikutap  
   
![](https://i.loli.net/2017/12/23/5a3e0812758da.gif)  

# 致所有自行编辑修改的人

请在任何时候**不要移除原作者信息**。你可以添加你自己名字上去，但是保留原作者信息是最基本的尊重。

如果你用于了推广、广告等用途，请参见下方许可证要求联系原作者，谢谢。

# 为什么要做这个  
因为很有趣，觉得应该分享给大家，降低国内用户访问的成本  
Related: https://www.v2ex.com/t/403054#reply0    

# 修改说明  
- 完全集成所需字体及脚本
- 进行了汉化
- 移除了社交分享按钮
- 移除了原作者的Google Analysis
- 移除了页面上部分属性
- 增加了作品来源说明
- 更新了依赖
- 少量兼容性修复

# @TODO
- ~~使用JSDelivr分发，并minify~~（由于投毒事件计划取消，详细请见 https://www.v2ex.com/t/403110 ）

# 版权说明  
遵循原作者的说明，作品仅用于非盈利的公共使用用途，无需告知  

商业用途请直接联系作者，[详情](https://aidn.jp/about/)
```
daniwell@aidn.jp
※ 本サイトにて公開している楽曲は非営利かつ公序良俗に反しない限り、連絡なしにご自由にお使いいただいて構いません。
※ エグジットチューンズ管理楽曲（「Nyan Cat」や「ねこみみスイッチ」など）の商用利用につきましては、下記お問い合わせ窓口よりご連絡ください。
http://exittunes.com/license/
```
由于违规使用本repo带来的后果HFIProgramming不承担结果  

# DEMO  

https://hfiprogramming.github.io/mikutap/


```

### Source File: `css/css.css`
```css
@font-face{font-family:'Quicksand';font-style:normal;font-weight:400;src:url('../fonts/6xK-dSZaM9iE8KbpRA_LJ3z8mH9BOJvgkP8o58m-wi40.woff2') format('woff2');unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+1EA0-1EF9,U+20AB}@font-face{font-family:'Quicksand';font-style:normal;font-weight:400;src:url('../fonts/6xK-dSZaM9iE8KbpRA_LJ3z8mH9BOJvgkP8o58i-wi40.woff2') format('woff2');unicode-range:U+0100-024F,U+0259,U+1E00-1EFF,U+2020,U+20A0-20AB,U+20AD-20CF,U+2113,U+2C60-2C7F,U+A720-A7FF}@font-face{font-family:'Quicksand';font-style:normal;font-weight:400;src:url('../fonts/6xK-dSZaM9iE8KbpRA_LJ3z8mH9BOJvgkP8o58a-wg.woff2') format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}

```

### Source File: `css/mikutap.css`
```css
#about_cover,#view,#view canvas,body,html{height:100%;width:100%}#about,#about_cover,#bt_fs,#ng,.ok{display:none}#about a,#bt_about a,#bt_backtrack a,#bt_feedback a,#bt_start a{color:#fff;text-decoration:none;border-bottom:dashed 1px #fff}body,html{position:absolute;overflow:hidden;text-align:center;background:#8cc;color:#fff;font-family:Quicksand,"游ゴシック","Yu Gothic","游ゴシック体",YuGothic,"Yu Gothic UI","ヒラギノ角ゴ Pro W3","Hiragino Kaku Gothic Pro","Meiryo UI","メイリオ",Meiryo,sans-serif}#about_cover,#view{position:fixed;top:0;z-index:1}#bt_back,#bt_fs{position:absolute;z-index:100;padding:10px;left:0;font-size:1rem;cursor:pointer;transition:.2s ease}#bt_fs{left:auto;right:0}#scene_main,#scene_top{width:90%}#scene_loading{width:100%}#about,#scene_loading,#scene_main,#scene_top{position:absolute;top:50%;left:50%;-webkit-transform:translate(-50%,-50%);-ms-transform:translate(-50%,-50%);transform:translate(-50%,-50%);z-index:100;display:none}#scene_top h1{font-size:1.5rem;margin-bottom:25px}#bt_start{margin-bottom:15px}#scene_top .attention{font-size:.9rem;margin-top:25px}#scene_top .tit{margin-top:20px;margin-bottom:10px}#scene_top .con{letter-spacing:-.5rem}#scene_top .sns{margin:0 8px;cursor:pointer}#scene_top .sns img{width:40px}#ng .atten{font-size:.9rem;margin-bottom:20px}#scene_loading hr{width:0}#scene_main,#scene_main .attention{pointer-events:none}#bt_backtrack,#bt_feedback{font-size:.9rem;margin-top:20px;pointer-events:auto}#about_cover{z-index:900;background:#fff;opacity:.5}#about{z-index:1000;color:#fff;background:#8cc;max-width:640px;letter-spacing:.2rem;line-height:1.2;width:100%}#about_in{padding:40px}#bt_close{font-size:2rem;cursor:pointer}#about .close{margin-bottom:30px}#about .con{line-height:1.7;margin-bottom:20px}#about .link{margin-top:30px;margin-bottom:10px;line-height:1.5}#bt_back:hover,#bt_backtrack:hover,#bt_close:hover,#bt_feedback:hover,#bt_fs:hover,#scene_top .sns:hover,a:hover{-webkit-animation:animover .2s linear;animation:animover .2s linear}@keyframes animover{0.00%{opacity:0}100%{opacity:1}}@-webkit-keyframes animover{0.00%{opacity:0}100%{opacity:1}}@media (max-width:640px){#scene_top h1{font-size:1.2rem;margin-bottom:18px}#bt_start,#scene_top .tit{margin-bottom:10px}#bt_about a,#bt_start a{font-size:.9rem}#scene_top .attention{font-size:.6rem;margin-top:18px}#scene_top .tit{font-size:.9rem;margin-top:20px}#scene_top .con{letter-spacing:-.5rem}#scene_top .sns{margin:0 8px}#scene_top .sns img{width:30px}#ng .atten{font-size:.6rem;margin-bottom:15px}#bt_backtrack,#bt_feedback{font-size:.7rem}#about_in{padding:30px}#bt_close{font-size:1.8rem;cursor:pointer}#about{letter-spacing:.1rem}#about a{color:#fff;text-decoration:none;border-bottom:dashed 1px #fff}#about .con,#about .link{font-size:.9rem}}

```
