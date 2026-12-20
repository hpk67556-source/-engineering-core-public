# 只读事件审计原型（候选，未接入实际 Hooks）

本阶段的目标不是阻断 AI，而是先核实可见工具的调用生命周期。原型 audit-core.mjs 为无 I/O 的纯函数：接收一批 Codex PreToolUse/PostToolUse 事件，匹配同一 session_id、turn_id、tool_use_id，报告成对、仅前置、仅后置、重复/乱序或其它异常和工具类别计数。只返回汇总，不返回原始参数、输出、路径、标识或工具名称；调用者不得把原始输入写入共享日志。没有证明输出成功、调查相关性或完整覆盖的能力。

## 来源与边界

- [Codex Hooks 官方文档](https://developers.openai.com/codex/hooks)：核对事件、工具覆盖与信任流程。PreToolUse / PostToolUse 可观察本地命令、文件补丁和模型调用的 MCP 工具；托管 WebSearch 与应用界面直接 MCP 调用不在该路径。PostToolUse 反馈不能撤销已执行动作。
- [Codex 上游源码](https://github.com/openai/codex/blob/main/codex-rs/hooks/src/events/post_tool_use.rs)：已读 command_input 函数，核对输入结构，检查时文件 blob SHA d6ad3dbb61c1e433803f3be728d2d0cbee2f7225；这是文件版本标识，不是提交 SHA，未复制源码。
- [Claude Code Hooks 官方文档](https://code.claude.com/docs/en/hooks)：有类似生命周期，但字段、配置和退出行为需要独立适配与验收；本原型不声明支持该宿主。

## 测试与接入

```js
import { auditEvents, auditTests } from "./audit-core.mjs";
const result = auditTests();
console.log(result);
if (result.some(x => !x.passed)) throw Error("audit regression failed");
console.log(auditEvents([]));
```

合成测试包含正常配对、缺失、重复、乱序、不同会话、不同任务轮次、并行调用、隐私字段不进入输出及未知覆盖，共 18 项。本次测试直接执行纯 JavaScript；真实宿主、Node 模块加载和跨会话采集未验收。

后续适配只允许在授权的隔离项目中启用；先测试宿主实际版本、Hook 可信性、输出语义、事件关联、并行及退出，再决定是否建立本地最小化事件存储。乱序或缺失只表示观察不可靠，不自动归责。原型不读取文件、不调用网络、不注册 Hooks、不改变权限、不发起自动上传。禁止为绕过信任提示而使用危险选项。不得将此工具当作安全边界。

尤其不能依据未观察到搜索判定违规：托管工具可能不受覆盖，旧证据可能仍有效，普通查询并非实施任务。下一阶段需建立任务 ID、用户授权阶段和实际相关证据的关联，并验证误报与漏报；只有实测后才考虑窄范围前置约束。
