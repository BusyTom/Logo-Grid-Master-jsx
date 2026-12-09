<p align="center"><img src="lgm-logo-hd.png" width="306" height="120" alt="Logo Grid Master"><img src="lgm-spacer-50.png" width="1" height="50" alt=""></p>

# Logo Grid Master

面向 Adobe Illustrator 的 Logo 网格线生成脚本（ScriptUI 面板版）。基于所选 Logo / 图形自动生成水平、垂直、角度与弧形辅助网格线，用于 Logo 制图规范、比例校验与交付前的几何还原。

本仓库为原版 Logo Grid Master 的中文界面增强改造版本：重做了 ScriptUI 面板、加入「我的预设」本地预设管理、颜色与锚点参数的可视化调试，并统一了中英混排标题样式。

## 功能特性

- **网格生成**：依据所选图形生成水平 / 垂直 / 角度网格线与弧线，输出到独立图层，不超出画布边界。
- **锚点标注**：在每个锚点生成圆点或方点标记，可调直径（默认 2pt）、描边宽度与形状。
- **辅助元素**：弧线开关、圆形曲线、等轴测（Iso）网格、尺寸标注等辅助显示项可独立开关。
- **颜色设置**：前景色 / 背景色 / 选中色一键取色，支持填充、描边、线条颜色与各自不透明度，附十六进制色值读数。
- **我的预设**：面板参数可另存为预设、加载、删除，并支持一键恢复默认设置；退出后自动记住上次使用的参数。
- **中文界面**：全中文标签 + 中英混排标题，适配 Illustrator 中文版。

## 环境要求

- Adobe Illustrator（在 Illustrator 2027 / Windows 11 下测试）
- 脚本语言：Adobe ExtendScript（ScriptUI），无需额外运行库

## 安装

1. 下载 `Logo Grid Master 1.0.jsx`。
2. 放入 Illustrator 脚本目录：
   - Windows（中文版）：`C:\Program Files\Adobe\Adobe Illustrator <版本>\Presets\zh_CN\脚本\`
   - Windows（英文版）：`C:\Program Files\Adobe\Adobe Illustrator <版本>\Presets\en_US\Scripts\`
   - macOS：`/Applications/Adobe Illustrator <版本>/Presets/zh_CN/脚本/`
3. 重启 Illustrator，在「文件 > 脚本」菜单中即可看到脚本项。
4. 也可不安装，直接「文件 > 脚本 > 其他脚本」选择该 `.jsx` 运行。

> 脚本文件为 GBK 编码、CRLF 换行。若用编辑器修改，请保持原编码与换行格式，否则中文可能乱码。

## 使用

1. 在画板中选中需要生成网格的目标图形。
2. 运行脚本，打开 Logo Grid Master 面板。
3. 在「锚点设置 / 辅助元素 / 颜色设置」中调整参数，实时预览效果。
4. 需要留存参数时，在「我的预设」中另存为预设；下次可直接加载。
5. 点击「确定」生成网格；「取消」放弃本次调整。

## 版本历史

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| v1.0 | 2026-12-07 | 首个版本：基于所选作品生成水平/垂直/角度网格线 |

## 作者

- 维护：[BusyTom](https://github.com/BusyTom) ｜ B 站：<https://space.bilibili.com/519177403>

## 反馈

使用中遇到问题或有功能建议，欢迎在 Issues 中提出。
