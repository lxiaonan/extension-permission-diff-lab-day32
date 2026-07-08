import './style.css'

type Lang = 'zh' | 'en'
type Decision = 'approve' | 'hold' | 'rollback'
type Severity = 'low' | 'medium' | 'high' | 'critical'
type DiffStatus = 'added' | 'removed' | 'unchanged'

type ManifestLike = {
  manifest_version?: number
  name?: string
  version?: string
  permissions?: unknown
  optional_permissions?: unknown
  host_permissions?: unknown
  optional_host_permissions?: unknown
  content_scripts?: Array<Record<string, unknown>>
  background?: Record<string, unknown>
  externally_connectable?: Record<string, unknown>
  oauth2?: Record<string, unknown>
  [key: string]: unknown
}

type ParsedManifest = {
  ok: boolean
  source: string
  manifest?: ManifestLike
  error?: string
}

type DiffItem = {
  label: string
  bucket: string
  status: DiffStatus
  severity: Severity
  noteKey: keyof typeof noteText
}

type ReviewSnapshot = {
  id: string
  createdAt: string
  title: string
  score: number
  decision: Decision
  highRisk: number
  added: number
  memo: string
}

const noteText = {
  permission: {
    zh: '权限变更会扩大扩展能读取或操作的数据面。',
    en: 'Permission changes expand what the extension can read or operate on.',
  },
  host: {
    zh: '主机范围变更会扩大网页注入、请求或读取覆盖面。',
    en: 'Host scope changes expand page injection, request, or reading coverage.',
  },
  content: {
    zh: '内容脚本变更会改变扩展能注入的页面和运行时机。',
    en: 'Content script changes alter where and when extension code runs.',
  },
  background: {
    zh: '后台脚本变更会改变持久任务、网络请求或自动化行为。',
    en: 'Background changes alter persistent tasks, network requests, or automation.',
  },
  identity: {
    zh: '身份、OAuth 或外部连接变更会影响账号和第三方访问边界。',
    en: 'Identity, OAuth, or external connection changes affect account and third-party boundaries.',
  },
  metadata: {
    zh: '元数据变更本身风险较低，但需要确认是否伴随权限扩大。',
    en: 'Metadata changes are lower risk, but should be checked alongside permission expansion.',
  },
}

const copy = {
  zh: {
    app: '扩展权限变更审查实验室',
    kicker: '本地 manifest diff · 不上传 · 可导出审批备忘录',
    promise: '把浏览器扩展更新前后的 manifest.json 放在同一张审查台上，立刻看见新增权限、主机范围、内容脚本和后台行为变化。',
    oldLabel: '旧版本 manifest',
    newLabel: '新版本 manifest',
    sample: '载入样例',
    clear: '清空',
    importFile: '导入 JSON',
    analyze: '重新分析',
    exportMd: '导出 Markdown',
    exportJson: '导出 JSON',
    copyMemo: '复制备忘录',
    approve: '批准',
    hold: '暂缓',
    rollback: '回滚',
    risk: '风险分',
    added: '新增',
    removed: '移除',
    unchanged: '不变',
    findings: '审查发现',
    memo: '审批备忘录',
    history: '本地审查历史',
    noHistory: '尚无历史。保存一次审查后会显示在这里。',
    save: '保存审查',
    oldPlaceholder: '粘贴旧版本 manifest.json',
    newPlaceholder: '粘贴新版本 manifest.json',
    parseError: 'JSON 解析失败',
    workflow: '真实流程',
    workflowText: '导入旧版和新版 manifest，检查高风险新增项，选择批准/暂缓/回滚，再导出给团队或客户。',
    diffEmpty: '没有检测到权限、主机、脚本或身份相关变更。',
    reviewTitle: '审查对象',
    reviewerNote: '审查备注',
    reviewerPlaceholder: '例如：等待供应商解释新增 tabs 和 host_permissions',
  },
  en: {
    app: 'Extension Permission Diff Lab',
    kicker: 'Local manifest diff · no upload · exportable approval memo',
    promise: 'Place the before and after manifest.json files for a browser extension update on one review bench and see new permissions, host scope, content scripts, and background behavior immediately.',
    oldLabel: 'Old manifest',
    newLabel: 'New manifest',
    sample: 'Load sample',
    clear: 'Clear',
    importFile: 'Import JSON',
    analyze: 'Analyze again',
    exportMd: 'Export Markdown',
    exportJson: 'Export JSON',
    copyMemo: 'Copy memo',
    approve: 'Approve',
    hold: 'Hold',
    rollback: 'Rollback',
    risk: 'Risk score',
    added: 'Added',
    removed: 'Removed',
    unchanged: 'Unchanged',
    findings: 'Review findings',
    memo: 'Approval memo',
    history: 'Local review history',
    noHistory: 'No history yet. Save a review to see it here.',
    save: 'Save review',
    oldPlaceholder: 'Paste old manifest.json',
    newPlaceholder: 'Paste new manifest.json',
    parseError: 'JSON parse failed',
    workflow: 'Real workflow',
    workflowText: 'Import old and new manifests, inspect high-risk additions, choose approve/hold/rollback, then export for your team or client.',
    diffEmpty: 'No permission, host, script, or identity-related changes detected.',
    reviewTitle: 'Review target',
    reviewerNote: 'Reviewer note',
    reviewerPlaceholder: 'Example: waiting for vendor explanation about new tabs and host_permissions',
  },
}

const oldSample = JSON.stringify(
  {
    manifest_version: 3,
    name: 'Tab Clarity Helper',
    version: '1.4.2',
    permissions: ['storage', 'activeTab'],
    host_permissions: ['https://*.docs.example.com/*'],
    content_scripts: [{ matches: ['https://*.docs.example.com/*'], js: ['content.js'], run_at: 'document_idle' }],
    background: { service_worker: 'worker.js' },
  },
  null,
  2,
)

const newSample = JSON.stringify(
  {
    manifest_version: 3,
    name: 'Tab Clarity Helper',
    version: '1.5.0',
    permissions: ['storage', 'activeTab', 'tabs', 'scripting', 'downloads'],
    optional_permissions: ['notifications'],
    host_permissions: ['https://*.docs.example.com/*', 'https://*/*', 'http://*/*'],
    content_scripts: [
      { matches: ['https://*.docs.example.com/*'], js: ['content.js'], run_at: 'document_idle' },
      { matches: ['https://mail.example.com/*'], js: ['mail.js'], run_at: 'document_start' },
    ],
    background: { service_worker: 'worker.js', type: 'module' },
    externally_connectable: { matches: ['https://partner.example.com/*'] },
    oauth2: { scopes: ['email', 'profile'] },
  },
  null,
  2,
)

const riskyPermissions = new Map<string, Severity>([
  ['tabs', 'high'],
  ['scripting', 'high'],
  ['webRequest', 'critical'],
  ['webRequestBlocking', 'critical'],
  ['debugger', 'critical'],
  ['cookies', 'critical'],
  ['downloads', 'medium'],
  ['history', 'high'],
  ['bookmarks', 'medium'],
  ['nativeMessaging', 'critical'],
  ['clipboardRead', 'high'],
  ['clipboardWrite', 'medium'],
  ['management', 'critical'],
])

const state = {
  lang: 'zh' as Lang,
  oldText: oldSample,
  newText: newSample,
  decision: 'hold' as Decision,
  note: '',
  history: loadHistory(),
}

function t(key: keyof typeof copy.zh) {
  return copy[state.lang][key]
}

function asStringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

function parseManifest(source: string): ParsedManifest {
  try {
    const parsed = JSON.parse(source) as ManifestLike
    if (!parsed || typeof parsed !== 'object') throw new Error('Expected an object')
    return { ok: true, source, manifest: parsed }
  } catch (error) {
    return { ok: false, source, error: error instanceof Error ? error.message : String(error) }
  }
}

function severityRank(severity: Severity) {
  return { low: 1, medium: 2, high: 3, critical: 4 }[severity]
}

function hostSeverity(host: string): Severity {
  if (host.includes('<all_urls>') || host.includes('://*/*') || host.includes('http://*/*')) return 'critical'
  if (host.includes('*://') || host.includes('https://*/*') || host.includes('*')) return 'high'
  return 'medium'
}

function diffSet(oldItems: string[], newItems: string[], bucket: string, noteKey: keyof typeof noteText, severityFor: (item: string) => Severity): DiffItem[] {
  const all = [...new Set([...oldItems, ...newItems])].sort((a, b) => a.localeCompare(b))
  return all
    .map((label) => {
      const oldHas = oldItems.includes(label)
      const newHas = newItems.includes(label)
      const status: DiffStatus = oldHas && newHas ? 'unchanged' : newHas ? 'added' : 'removed'
      return { label, bucket, status, severity: status === 'removed' ? 'low' : severityFor(label), noteKey }
    })
    .filter((item) => item.status !== 'unchanged')
}

function contentScriptKeys(manifest: ManifestLike | undefined): string[] {
  return (manifest?.content_scripts ?? []).map((script, index) => {
    const matches = asStringList(script.matches).join(', ') || `script-${index + 1}`
    const runAt = typeof script.run_at === 'string' ? script.run_at : 'document_idle'
    const js = asStringList(script.js).join('+') || 'inline'
    return `${matches} · ${runAt} · ${js}`
  })
}

function backgroundKeys(manifest: ManifestLike | undefined): string[] {
  const bg = manifest?.background
  if (!bg) return []
  return Object.entries(bg).map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : String(value)}`)
}

function identityKeys(manifest: ManifestLike | undefined): string[] {
  const items: string[] = []
  if (manifest?.externally_connectable) items.push(`externally_connectable: ${JSON.stringify(manifest.externally_connectable)}`)
  if (manifest?.oauth2) items.push(`oauth2: ${JSON.stringify(manifest.oauth2)}`)
  return items
}

function getDiff(oldManifest: ManifestLike | undefined, newManifest: ManifestLike | undefined): DiffItem[] {
  if (!oldManifest || !newManifest) return []
  const permissions = [
    ...asStringList(oldManifest.permissions),
    ...asStringList(oldManifest.optional_permissions).map((item) => `optional:${item}`),
  ]
  const newPermissions = [
    ...asStringList(newManifest.permissions),
    ...asStringList(newManifest.optional_permissions).map((item) => `optional:${item}`),
  ]
  const oldHosts = [
    ...asStringList(oldManifest.host_permissions),
    ...asStringList(oldManifest.optional_host_permissions).map((item) => `optional:${item}`),
  ]
  const newHosts = [
    ...asStringList(newManifest.host_permissions),
    ...asStringList(newManifest.optional_host_permissions).map((item) => `optional:${item}`),
  ]
  return [
    ...diffSet(permissions, newPermissions, 'Permissions', 'permission', (item) => riskyPermissions.get(item.replace('optional:', '')) ?? 'medium'),
    ...diffSet(oldHosts, newHosts, 'Host scope', 'host', hostSeverity),
    ...diffSet(contentScriptKeys(oldManifest), contentScriptKeys(newManifest), 'Content scripts', 'content', () => 'high'),
    ...diffSet(backgroundKeys(oldManifest), backgroundKeys(newManifest), 'Background', 'background', () => 'medium'),
    ...diffSet(identityKeys(oldManifest), identityKeys(newManifest), 'Identity links', 'identity', () => 'critical'),
  ].sort((a, b) => severityRank(b.severity) - severityRank(a.severity))
}

function scoreDiff(diff: DiffItem[]) {
  return Math.min(
    100,
    diff.reduce((score, item) => {
      if (item.status === 'removed') return score
      return score + { low: 4, medium: 12, high: 22, critical: 34 }[item.severity]
    }, 0),
  )
}

function buildMemo(diff: DiffItem[], oldManifest?: ManifestLike, newManifest?: ManifestLike) {
  const score = scoreDiff(diff)
  const highRisk = diff.filter((item) => item.status === 'added' && ['high', 'critical'].includes(item.severity)).length
  const title = `${newManifest?.name ?? oldManifest?.name ?? 'Extension'} ${oldManifest?.version ?? '?'} -> ${newManifest?.version ?? '?'}`
  const decisionLabel = copy[state.lang][state.decision]
  const top = diff
    .filter((item) => item.status === 'added')
    .slice(0, 6)
    .map((item) => `- [${item.severity}] ${item.bucket}: ${item.label}`)
    .join('\n')
  return `# ${title}

Decision: ${decisionLabel}
Risk score: ${score}/100
High-risk additions: ${highRisk}

## Added review items
${top || '- No added risky items detected.'}

## Reviewer note
${state.note || '-'}

## Next action
${state.decision === 'approve' ? 'Approve the update and keep the exported memo with the release record.' : state.decision === 'rollback' ? 'Block the update, roll back to the old extension version, and ask the vendor for justification.' : 'Hold the update until the owner explains the added scope.'}
`
}

function loadHistory(): ReviewSnapshot[] {
  try {
    return JSON.parse(localStorage.getItem('epdl-history') ?? '[]') as ReviewSnapshot[]
  } catch {
    return []
  }
}

function saveHistory(items: ReviewSnapshot[]) {
  localStorage.setItem('epdl-history', JSON.stringify(items.slice(0, 12)))
}

function download(name: string, content: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  anchor.click()
  URL.revokeObjectURL(url)
}

function render() {
  const oldParsed = parseManifest(state.oldText)
  const newParsed = parseManifest(state.newText)
  const diff = getDiff(oldParsed.manifest, newParsed.manifest)
  const score = scoreDiff(diff)
  const added = diff.filter((item) => item.status === 'added').length
  const removed = diff.filter((item) => item.status === 'removed').length
  const memo = buildMemo(diff, oldParsed.manifest, newParsed.manifest)
  const title = `${newParsed.manifest?.name ?? oldParsed.manifest?.name ?? 'Extension'} ${oldParsed.manifest?.version ?? '?'} -> ${newParsed.manifest?.version ?? '?'}`

  document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
    <main class="shell">
      <section class="hero-panel">
        <div>
          <p class="kicker">${t('kicker')}</p>
          <h1>${t('app')}</h1>
          <p class="promise">${t('promise')}</p>
        </div>
        <div class="hero-actions">
          <button class="ghost" data-action="sample">${t('sample')}</button>
          <button class="ghost" data-action="clear">${t('clear')}</button>
          <div class="lang-toggle" role="group" aria-label="Language">
            <button class="${state.lang === 'zh' ? 'active' : ''}" data-lang="zh">中</button>
            <button class="${state.lang === 'en' ? 'active' : ''}" data-lang="en">EN</button>
          </div>
        </div>
      </section>

      <section class="workflow-strip">
        <strong>${t('workflow')}</strong>
        <span>${t('workflowText')}</span>
      </section>

      <section class="workbench">
        <aside class="import-rail">
          ${renderEditor('old', t('oldLabel'), state.oldText, oldParsed)}
          ${renderEditor('new', t('newLabel'), state.newText, newParsed)}
        </aside>

        <section class="diff-pane" aria-live="polite">
          <div class="score-board">
            <div class="score-dial" style="--score:${score}">
              <span>${score}</span>
              <small>${t('risk')}</small>
            </div>
            <div class="metric-line">
              <span><b>${added}</b>${t('added')}</span>
              <span><b>${removed}</b>${t('removed')}</span>
              <span><b>${diff.filter((item) => item.severity === 'critical').length}</b>critical</span>
            </div>
          </div>
          <div class="pane-head">
            <div>
              <p class="eyebrow">${t('findings')}</p>
              <h2>${title}</h2>
            </div>
            <button class="solid" data-action="analyze">${t('analyze')}</button>
          </div>
          <div class="diff-list">
            ${diff.length ? diff.map(renderDiffItem).join('') : `<div class="empty">${t('diffEmpty')}</div>`}
          </div>
        </section>

        <aside class="memo-pane">
          <label class="field">
            <span>${t('reviewTitle')}</span>
            <input value="${escapeHtml(title)}" readonly />
          </label>
          <label class="field">
            <span>${t('reviewerNote')}</span>
            <textarea data-input="note" placeholder="${t('reviewerPlaceholder')}">${escapeHtml(state.note)}</textarea>
          </label>
          <div class="decision-row">
            ${(['approve', 'hold', 'rollback'] as Decision[])
              .map((decision) => `<button class="${state.decision === decision ? 'active' : ''}" data-decision="${decision}">${copy[state.lang][decision]}</button>`)
              .join('')}
          </div>
          <pre class="memo">${escapeHtml(memo)}</pre>
          <div class="export-row">
            <button class="solid" data-action="save">${t('save')}</button>
            <button class="ghost" data-action="copy">${t('copyMemo')}</button>
            <button class="ghost" data-action="md">${t('exportMd')}</button>
            <button class="ghost" data-action="json">${t('exportJson')}</button>
          </div>
          <div class="history">
            <h3>${t('history')}</h3>
            ${state.history.length ? state.history.map(renderHistory).join('') : `<p>${t('noHistory')}</p>`}
          </div>
        </aside>
      </section>
    </main>
  `

  bindEvents(diff, memo, title, score, added)
}

function renderEditor(id: 'old' | 'new', label: string, value: string, parsed: ParsedManifest) {
  const inputLabel = id === 'old' ? 'oldText' : 'newText'
  return `
    <div class="editor-block">
      <div class="editor-head">
        <strong>${label}</strong>
        <label class="file-button">${t('importFile')}<input type="file" accept="application/json,.json" data-file="${id}" /></label>
      </div>
      <textarea data-input="${inputLabel}" placeholder="${id === 'old' ? t('oldPlaceholder') : t('newPlaceholder')}">${escapeHtml(value)}</textarea>
      <p class="${parsed.ok ? 'parse-ok' : 'parse-error'}">${parsed.ok ? `${parsed.manifest?.name ?? 'manifest'} · v${parsed.manifest?.version ?? '?'}` : `${t('parseError')}: ${parsed.error}`}</p>
    </div>
  `
}

function renderDiffItem(item: DiffItem) {
  return `
    <article class="diff-item ${item.severity}">
      <div>
        <span class="pill ${item.status}">${item.status}</span>
        <span class="bucket">${item.bucket}</span>
      </div>
      <h3>${escapeHtml(item.label)}</h3>
      <p>${noteText[item.noteKey][state.lang]}</p>
      <small>${item.severity}</small>
    </article>
  `
}

function renderHistory(item: ReviewSnapshot) {
  return `
    <button class="history-item" data-history="${item.id}">
      <span>${escapeHtml(item.title)}</span>
      <small>${item.createdAt} · ${item.score}/100 · ${copy[state.lang][item.decision]}</small>
    </button>
  `
}

function bindEvents(diff: DiffItem[], memo: string, title: string, score: number, added: number) {
  document.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((button) => {
    button.addEventListener('click', () => {
      state.lang = button.dataset.lang as Lang
      render()
    })
  })
  document.querySelectorAll<HTMLTextAreaElement>('[data-input]').forEach((field) => {
    field.addEventListener('input', () => {
      const key = field.dataset.input as 'oldText' | 'newText' | 'note'
      state[key] = field.value
    })
    field.addEventListener('blur', () => {
      if (field.dataset.input !== 'note') render()
    })
  })
  document.querySelectorAll<HTMLInputElement>('[data-file]').forEach((input) => {
    input.addEventListener('change', async () => {
      const file = input.files?.[0]
      if (!file) return
      const text = await file.text()
      if (input.dataset.file === 'old') state.oldText = text
      if (input.dataset.file === 'new') state.newText = text
      render()
    })
  })
  document.querySelectorAll<HTMLButtonElement>('[data-decision]').forEach((button) => {
    button.addEventListener('click', () => {
      state.decision = button.dataset.decision as Decision
      render()
    })
  })
  document.querySelectorAll<HTMLButtonElement>('[data-history]').forEach((button) => {
    button.addEventListener('click', () => {
      const found = state.history.find((item) => item.id === button.dataset.history)
      if (found) {
        state.note = found.memo
        render()
      }
    })
  })
  document.querySelectorAll<HTMLButtonElement>('[data-action]').forEach((button) => {
    button.addEventListener('click', async () => {
      const action = button.dataset.action
      if (action === 'sample') {
        state.oldText = oldSample
        state.newText = newSample
      }
      if (action === 'clear') {
        state.oldText = ''
        state.newText = ''
        state.note = ''
      }
      if (action === 'copy') await navigator.clipboard?.writeText(memo)
      if (action === 'md') download('extension-permission-review.md', memo, 'text/markdown')
      if (action === 'json') download('extension-permission-review.json', JSON.stringify({ title, score, decision: state.decision, diff }, null, 2), 'application/json')
      if (action === 'save') {
        state.history = [
          {
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString().slice(0, 10),
            title,
            score,
            decision: state.decision,
            highRisk: diff.filter((item) => item.status === 'added' && ['high', 'critical'].includes(item.severity)).length,
            added,
            memo: state.note,
          },
          ...state.history,
        ].slice(0, 12)
        saveHistory(state.history)
      }
      render()
    })
  })
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char)
}

render()
