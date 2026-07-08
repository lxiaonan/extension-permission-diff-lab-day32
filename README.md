# 扩展权限变更审查实验室 | Extension Permission Diff Lab

A local-first browser extension manifest permission diff tool. Paste or import the old and new `manifest.json`, review added permissions, host scope, content scripts, background behavior, identity links, choose a decision, and export a Markdown or JSON approval memo.

一个本地优先的浏览器扩展权限变更审查工具。用户可以粘贴或导入旧版与新版 `manifest.json`，查看新增权限、主机范围、内容脚本、后台行为和身份连接变化，选择批准/暂缓/回滚，并导出 Markdown 或 JSON 审批备忘录。

## Live Demo

- GitHub Pages: https://lxiaonan.github.io/extension-permission-diff-lab-day32/
- Screenshot: `docs/screenshot.png`
- Demo GIF: `docs/demo.gif`

## Why now

Same-day inspiration came from current community demand signals around fast-moving AI/developer tooling and the growing need to review local tool permissions before updates. The project narrows that broad supply-chain concern to one daily, practical workflow: a browser extension update asks for wider permissions, and a non-specialist needs to decide whether it is safe.

当天灵感来自 AI/开发工具快速增长带来的本地工具治理需求：扩展、插件、CLI 更新时经常扩大权限，但普通用户很难快速判断是否应该放行。本项目把这个问题收敛到一个真实日常流程：扩展更新前后 manifest 权限变化审查。

## Real user workflow

1. Export or copy the old extension `manifest.json`.
2. Export or copy the new extension `manifest.json`.
3. Paste both files into the two import panes, or upload JSON files.
4. Review added permissions, host patterns, content scripts, background and identity changes.
5. Choose `Approve`, `Hold`, or `Rollback`.
6. Add a reviewer note, save the local review, then export Markdown or JSON for the team record.

## What is truly implemented

- Local JSON parsing and validation in the browser.
- Real diffing for `permissions`, `optional_permissions`, `host_permissions`, `optional_host_permissions`, `content_scripts`, `background`, `externally_connectable`, and `oauth2`.
- Risk scoring with severity weighting for broad hosts and sensitive extension permissions.
- Bilingual Chinese/English UI toggle.
- Local review history through `localStorage`.
- Markdown and JSON export with the selected decision and reviewer note.
- Sample manifests that run through the same path as user-provided files.

## Innovation

Most permission checkers show the current manifest only. This tool is update-oriented: it compares before and after manifests and turns the diff into an approval artifact a team can archive.

大多数权限检查工具只看当前 manifest。本工具关注“更新前后”的变更，并把 diff 直接转成可归档的审批材料。

## Frontend design pass

- Target user: indie developers, team leads, IT admins, and non-technical operators reviewing extension updates.
- Aesthetic direction: industrial security bench, high-contrast paper and carbon surfaces, acid green approval controls, dense but readable review lanes.
- Typography: Aptos/Segoe UI for UI clarity, Cascadia Mono/Consolas for JSON and memo review.
- Color tokens: carbon `#20261d`, paper `#fbfcf5`, acid accent `#ccff00`, risk red `#a41525`, warning orange `#d86624`, scope blue `#285d8f`.
- Layout strategy: three-pane workbench with import rail, central diff reader, and memo/history inspector. No hero-plus-card-grid shell.
- Motion plan: restrained hover lift and focus-visible rings, keeping the review task stable and scan-friendly.
- Anti-generic rule: the UI is shaped around the manifest review workflow, not repeated metric cards or a decorative landing page.

## 本地运行

```bash
npm install
npm run dev
npm run build
```

## Optional future upgrades

- Add drag-and-drop import for unpacked extension folders.
- Add Firefox manifest compatibility hints.
- Add a permission explanation dictionary maintained from browser vendor docs.
