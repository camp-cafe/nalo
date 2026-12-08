## 本地 Windows 工作区

本项目通过本机 Antigravity CLI 运行，工作区是 `D:\Projects\nalo.cafe`。执行本机命令时，使用内置的 `run_command` 和 PowerShell 语法。编辑项目文件时，使用 CLI 提供的文件编辑工具。

如果对工作区访问有疑问，先用 `run_command` 执行 `Get-Item -LiteralPath package.json`，并根据实际工具结果判断。只有工具明确返回沙箱或权限错误时，才把失败归因于该限制，并报告原始错误。没有发出工具调用时，明确说明尚未尝试。