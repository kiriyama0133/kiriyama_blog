<template>
  <Dialog v-model="isOpen" :panel-class="styles['playground-dialog']">
    <div :class="styles.pg">
      <!-- 顶部工具栏：左侧语言选择（Ark UI Select） + 文件名，右侧重置 / 运行 / 关闭 -->
      <header :class="styles['pg-header']">
        <div :class="styles['pg-header__left']">
          <Select.Root
            :collection="languageCollection"
            :model-value="[language]"
            :positioning="{ placement: 'bottom-start', gutter: 6 }"
            :class="styles['lang-select']"
            @value-change="handleLanguageValueChange"
          >
            <Select.Control>
              <Select.Trigger
                :class="styles['lang-select__trigger']"
                :aria-label="t('playground.selectLanguage')"
              >
                <span :class="styles.icon" :style="codeIconStyle" aria-hidden="true" />
                <span>{{ currentLangLabel }}</span>
                <svg :class="styles['lang-select__caret']" viewBox="0 0 12 12" aria-hidden="true">
                  <path
                    d="M2 4.5 6 8.5 10 4.5"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </Select.Trigger>
            </Select.Control>

            <Teleport to="body">
              <Select.Positioner :class="styles['lang-select__positioner']">
                <Select.Content :class="styles['lang-select__panel']">
                  <Select.Item
                    v-for="item in languageOptions"
                    :key="item.value"
                    :item="item"
                    :class="styles['lang-select__item']"
                  >
                    <Select.ItemText>{{ item.label }}</Select.ItemText>
                    <span v-if="item.badge" :class="styles['lang-select__badge']">
                      {{ item.badge }}
                    </span>
                  </Select.Item>
                </Select.Content>
              </Select.Positioner>
            </Teleport>
          </Select.Root>

          <span v-if="filename" :class="styles['pg-filename']">{{ filename }}</span>
        </div>

        <div :class="styles['pg-header__actions']">
          <button
            type="button"
            class="btn"
            :class="styles['pg-btn']"
            :title="t('playground.reset')"
            :aria-label="t('playground.reset')"
            @click="handleReset"
          >
            <span :class="styles.icon" :style="restartIconStyle" aria-hidden="true" />
            <span :class="styles['pg-btn__label']">{{ t('playground.reset') }}</span>
          </button>

          <button
            type="button"
            class="btn"
            :class="[styles['pg-btn'], styles['pg-btn--run']]"
            :disabled="running"
            :title="t('playground.runShortcut')"
            :aria-label="t('playground.run')"
            @click="handleRun"
          >
            <span :class="styles.icon" :style="playIconStyle" aria-hidden="true" />
            <span :class="styles['pg-btn__label']">{{
              running ? t('playground.running') : t('playground.run')
            }}</span>
          </button>

          <button
            type="button"
            class="btn"
            :class="[styles['pg-btn'], styles['pg-btn--icon']]"
            :title="t('playground.close')"
            :aria-label="t('playground.close')"
            @click="closePlayground"
          >
            <span :class="styles.icon" :style="closeIconStyle" aria-hidden="true" />
          </button>
        </div>
      </header>

      <!-- 主体分栏：左侧 Monaco IDE 区域（Web 模式下带 Ark UI Tabs），右侧 iframe 预览或控制台输出 -->
      <div :class="styles['pg-body']">
        <section :class="styles['pg-editor-pane']" :aria-label="t('playground.editorAria')">
          <!-- Web 模式专属顶部 HTML / CSS / JS 标签栏 -->
          <Tabs.Root
            v-if="isWebMode"
            :model-value="activeWebTab"
            :class="styles['pg-web-tabs-root']"
            @value-change="handleWebTabValueChange"
          >
            <Tabs.List :class="styles['pg-web-tabs']">
              <Tabs.Trigger
                v-for="tab in webTabOptions"
                :key="tab.value"
                :value="tab.value"
                :class="styles['pg-web-tab']"
              >
                <span :class="styles['pg-web-tab__ext']">{{ tab.badge }}</span>
                <span>{{ tab.label }}</span>
                <span
                  v-if="hasWebTabContent(tab.value)"
                  :class="styles['pg-web-tab__dot']"
                  aria-hidden="true"
                />
              </Tabs.Trigger>
            </Tabs.List>
          </Tabs.Root>

          <div :class="styles['pg-editor-wrap']">
            <div v-if="editorLoading" :class="styles['pg-editor-loading']">
              <SpinCircle />
            </div>
            <div ref="editorContainerRef" :class="styles['pg-editor-host']" />
          </div>
        </section>

        <!-- 右侧：Web 模式下为实时 iframe 预览 + 底部可折叠 Console（Ark UI Collapsible）；其他语言为纯控制台输出 -->
        <section :class="styles['pg-output-pane']" :aria-label="t('playground.outputAria')">
          <Collapsible.Root
            v-if="isWebMode"
            v-model:open="webConsoleOpen"
            :class="styles['pg-web-collapsible']"
          >
            <div :class="styles['pg-output-header']">
              <div :class="styles['pg-output-header__meta']">
                <span :class="styles['pg-output-title']">{{ t('playground.preview') }}</span>
                <span :class="styles['pg-duration']">HTML / CSS / JS</span>
              </div>

              <div :class="styles['pg-output-header__right']">
                <Collapsible.Trigger :class="styles['pg-console-toggle']">
                  <span>{{ t('playground.console') }}</span>
                  <span
                    v-if="logs.length || errorMsg"
                    :class="[
                      styles['pg-console-badge'],
                      { [styles['pg-console-badge--error']]: Boolean(errorMsg) }
                    ]"
                  >
                    {{ errorMsg ? '!' : logs.length }}
                  </span>
                </Collapsible.Trigger>
              </div>
            </div>

            <div :class="styles['pg-preview-stage']">
              <iframe
                ref="previewIframeRef"
                :class="styles['pg-preview-iframe']"
                title="Playground Web Preview"
                sandbox="allow-scripts allow-modals"
                :srcdoc="iframeSrcDoc"
              />
            </div>

            <!-- Web 模式底部可折叠 Console 抽屉 -->
            <Collapsible.Content :class="styles['pg-web-console']">
              <div :class="[styles['pg-output-header'], styles['pg-web-console__header']]">
                <span :class="styles['pg-output-title']">{{ t('playground.console') }}</span>
                <button
                  type="button"
                  :class="styles['pg-clear-btn']"
                  :title="t('playground.clear')"
                  :aria-label="t('playground.clear')"
                  @click="clearOutput"
                >
                  <span :class="styles.icon" :style="trashIconStyle" aria-hidden="true" />
                  <span :class="styles['pg-clear-btn__label']">{{ t('playground.clear') }}</span>
                </button>
              </div>

              <div :class="[styles['pg-output-body'], styles['pg-web-console__body']]">
                <p v-if="!logs.length && !errorMsg" :class="styles['pg-output-empty']">
                  {{ t('playground.emptyOutput') }}
                </p>

                <div
                  v-for="(entry, idx) in logs"
                  :key="idx"
                  :class="[styles['pg-log-item'], styles[`pg-log-item--${entry.level}`]]"
                >
                  <pre :class="styles['pg-log-text']">{{ entry.text }}</pre>
                </div>

                <div v-if="errorMsg" :class="[styles['pg-log-item'], styles['pg-log-item--error']]">
                  <pre :class="styles['pg-log-text']">{{ errorMsg }}</pre>
                </div>
              </div>
            </Collapsible.Content>
          </Collapsible.Root>

          <template v-else>
            <div :class="styles['pg-output-header']">
              <div :class="styles['pg-output-header__meta']">
                <span :class="styles['pg-output-title']">{{ t('playground.output') }}</span>
                <span v-if="lastDurationMs !== null" :class="styles['pg-duration']">
                  {{ lastDurationMs }} ms
                </span>
              </div>

              <button
                type="button"
                :class="styles['pg-clear-btn']"
                :title="t('playground.clear')"
                :aria-label="t('playground.clear')"
                @click="clearOutput"
              >
                <span :class="styles.icon" :style="trashIconStyle" aria-hidden="true" />
                <span :class="styles['pg-clear-btn__label']">{{ t('playground.clear') }}</span>
              </button>
            </div>

            <div :class="styles['pg-output-body']">
              <p v-if="!logs.length && !errorMsg && !running" :class="styles['pg-output-empty']">
                {{ t('playground.emptyOutput') }}
              </p>

              <div
                v-for="(entry, idx) in logs"
                :key="idx"
                :class="[styles['pg-log-item'], styles[`pg-log-item--${entry.level}`]]"
              >
                <pre :class="styles['pg-log-text']">{{ entry.text }}</pre>
              </div>

              <div v-if="errorMsg" :class="[styles['pg-log-item'], styles['pg-log-item--error']]">
                <pre :class="styles['pg-log-text']">{{ errorMsg }}</pre>
              </div>
            </div>
          </template>
        </section>
      </div>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { Select, createListCollection } from '@ark-ui/vue/select'
import { Tabs } from '@ark-ui/vue/tabs'
import { Collapsible } from '@ark-ui/vue/collapsible'
import styles from '~~/.storybook/modules/PlaygroundDialog.module.scss'
import type { PlaygroundLanguage, WebFiles, WebTab } from '~/composables/usePlayground'
import { usePlayground } from '~/composables/usePlayground'
import { DEFAULT_LANGUAGE_SNIPPETS } from '~/stores/playground'
import { useTheme } from '~/composables/useTheme'
import type { ConsoleEntry, RunDiagnostic } from '~/utils/code-runner'
import {
  runPlaygroundCode,
  validateCSharpCode,
  ensureCSharpRunner,
  ensureClangCompiler
} from '~/utils/code-runner'
import { registerCSharpIntelliSense } from '~/utils/csharp-intellisense'
import { registerCppIntelliSense } from '~/utils/cpp-intellisense'

import playIcon from '~/assets/image/play-svgrepo-com.svg'
import restartIcon from '~/assets/image/restart-svgrepo-com.svg'
import closeIcon from '~/assets/image/close-circle-svgrepo-com.svg'
import trashIcon from '~/assets/image/trash-bin-trash-svgrepo-com.svg'
import codeIcon from '~/assets/image/code-square-svgrepo-com.svg'

const { t } = useI18n()
const { isDark } = useTheme()
const {
  isOpen,
  code,
  language,
  filename,
  langCodeMap,
  activeWebTab,
  webFiles,
  isWebMode,
  setWebTab,
  resetCode,
  closePlayground
} = usePlayground()

const languageOptions: Array<{ value: PlaygroundLanguage; label: string; badge?: string }> = [
  { value: 'html', label: 'Web (HTML/CSS/JS)', badge: 'DOM' },
  { value: 'typescript', label: 'TypeScript', badge: 'TS' },
  { value: 'javascript', label: 'JavaScript', badge: 'JS' },
  { value: 'csharp', label: 'C# (.NET)', badge: 'WASM' },
  { value: 'c', label: 'C (Clang)', badge: 'WASM' },
  { value: 'cpp', label: 'C++ (Clang)', badge: 'WASM' }
]

const languageCollection = createListCollection({ items: languageOptions })

function handleLanguageValueChange(details: { value: string[] }) {
  const next = details.value[0] as PlaygroundLanguage | undefined
  if (next) {
    language.value = next
  }
}

function handleWebTabValueChange(details: { value: string }) {
  handleSelectWebTab(details.value as WebTab)
}

const webTabOptions: Array<{ value: WebTab; label: string; badge: string }> = [
  { value: 'html', label: 'index.html', badge: 'HTML' },
  { value: 'css', label: 'style.css', badge: 'CSS' },
  { value: 'javascript', label: 'script.js', badge: 'JS' }
]

function hasWebTabContent(tab: WebTab): boolean {
  return Boolean(webFiles.value[tab]?.trim())
}

const currentLangLabel = computed(
  () => languageOptions.find((o) => o.value === language.value)?.label ?? 'TypeScript'
)

function makeMaskStyle(url: string) {
  return {
    '-webkit-mask-image': `url("${url}")`,
    'mask-image': `url("${url}")`
  }
}

const playIconStyle = makeMaskStyle(playIcon)
const restartIconStyle = makeMaskStyle(restartIcon)
const closeIconStyle = makeMaskStyle(closeIcon)
const trashIconStyle = makeMaskStyle(trashIcon)
const codeIconStyle = makeMaskStyle(codeIcon)

// 运行输出状态
const running = ref(false)
const logs = ref<ConsoleEntry[]>([])
const errorMsg = ref<string>('')
const lastDurationMs = ref<number | null>(null)

// Web 预览状态（iframe srcdoc + 底部可折叠控制台）
const previewIframeRef = ref<HTMLIFrameElement | null>(null)
const iframeSrcDoc = ref('')
const webConsoleOpen = ref(false)
let webPreviewTimer: ReturnType<typeof setTimeout> | null = null
let previewRunSeq = 0

function clearOutput() {
  logs.value = []
  errorMsg.value = ''
  lastDurationMs.value = null
}

/**
 * 构建注入到右侧 iframe 的完整文档：
 * - 包含 #pg-live-style 标签，支持修改 CSS Tab 时通过 postMessage 零闪烁热更新
 * - 包含 console 与异常拦截桥接脚本，将 JS Tab 的日志实时同步回父窗口
 */
function buildIframeDocument(files: WebFiles, seq: number): string {
  const closeScriptTag = '</scr' + 'ipt>'
  const safeJs = files.javascript.replace(/<\/script>/gi, '<\\/script>')
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style id="pg-base-style">
    *, *::before, *::after { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 16px;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #1f1f29;
      background: transparent;
    }
  </style>
  <style id="pg-live-style">${files.css}</style>
  <script>
    (function() {
      var formatVal = function(v) {
        if (v === undefined) return 'undefined';
        if (v === null) return 'null';
        if (typeof v === 'string') return v;
        if (v instanceof Error) return v.stack || (v.name + ': ' + v.message);
        if (typeof v === 'object') {
          try { return JSON.stringify(v, null, 2); } catch (e) { return String(v); }
        }
        return String(v);
      };
      var send = function(type, payload) {
        try {
          window.parent.postMessage(Object.assign({ source: 'kiriyama-pg-iframe', seq: ${seq}, type: type }, payload), '*');
        } catch (e) {}
      };
      ['log', 'info', 'warn', 'error'].forEach(function(level) {
        var orig = console[level];
        console[level] = function() {
          var args = Array.prototype.slice.call(arguments);
          send('log', { level: level, text: args.map(formatVal).join(' '), timestamp: Date.now() });
          if (orig) orig.apply(console, args);
        };
      });
      window.addEventListener('error', function(e) {
        send('error', { error: e.message || 'Runtime Error' });
      });
      window.addEventListener('unhandledrejection', function(e) {
        send('error', { error: 'Unhandled Promise Rejection: ' + formatVal(e.reason) });
      });
      window.addEventListener('message', function(e) {
        if (e.data && e.data.type === 'pg-update-css') {
          var styleEl = document.getElementById('pg-live-style');
          if (styleEl) styleEl.textContent = e.data.css;
        }
      });
    })();
  ${closeScriptTag}
</head>
<body>
${files.html}
<script>
try {
${safeJs}
} catch (err) {
  window.parent.postMessage({
    source: 'kiriyama-pg-iframe',
    seq: ${seq},
    type: 'error',
    error: err instanceof Error ? (err.stack || err.message) : String(err)
  }, '*');
}
${closeScriptTag}
</body>
</html>`
}

function rebuildWebPreviewImmediate() {
  if (webPreviewTimer) {
    clearTimeout(webPreviewTimer)
    webPreviewTimer = null
  }
  clearOutput()
  iframeSrcDoc.value = buildIframeDocument(webFiles.value, ++previewRunSeq)
}

function scheduleWebPreviewUpdate(changedTab: WebTab) {
  // 如果仅修改了 CSS Tab，且 iframe 已经渲染，直接通过 postMessage 热更新样式（0ms 无闪烁，保留 DOM 状态与动画）
  if (changedTab === 'css' && iframeSrcDoc.value && previewIframeRef.value?.contentWindow) {
    previewIframeRef.value.contentWindow.postMessage(
      {
        type: 'pg-update-css',
        css: webFiles.value.css
      },
      '*'
    )
    return
  }

  if (webPreviewTimer) {
    clearTimeout(webPreviewTimer)
  }
  webPreviewTimer = setTimeout(() => {
    rebuildWebPreviewImmediate()
  }, 320)
}

function handleIframeMessage(event: MessageEvent) {
  const data = event.data
  if (!data || data.source !== 'kiriyama-pg-iframe' || data.seq !== previewRunSeq) return

  if (data.type === 'log') {
    logs.value.push({
      level: data.level ?? 'log',
      text: data.text ?? '',
      timestamp: data.timestamp ?? Date.now()
    })
  } else if (data.type === 'error') {
    errorMsg.value = data.error ?? 'Error in preview script'
    webConsoleOpen.value = true
  }
}

onMounted(() => {
  window.addEventListener('message', handleIframeMessage)
})

// Monaco Editor 按需加载与多 Model 实例管理
const editorContainerRef = ref<HTMLElement | null>(null)
const editorLoading = ref(false)

type MonacoModule = typeof import('monaco-editor')
type MonacoEditorInstance = import('monaco-editor').editor.IStandaloneCodeEditor
type MonacoTextModel = import('monaco-editor').editor.ITextModel
type MonacoViewState = import('monaco-editor').editor.ICodeEditorViewState

let monacoMod: MonacoModule | null = null
const editorInstance = shallowRef<MonacoEditorInstance | null>(null)
let themesDefined = false
let suppressContentChange = false

// Web 模式下常驻的 3 个 Model 与对应的光标/滚动/撤回栈状态（对标 VS Code 标签页架构）
const webModels: Partial<Record<WebTab, MonacoTextModel>> = {}
const webViewStates: Partial<Record<WebTab, MonacoViewState | null>> = {}

async function ensureMonacoLoaded(): Promise<MonacoModule> {
  if (monacoMod) return monacoMod

  editorLoading.value = true
  try {
    const monaco = await import('monaco-editor')

    if (!themesDefined) {
      monaco.editor.defineTheme('kiriyama-light', {
        base: 'vs',
        inherit: true,
        rules: [],
        colors: {
          'editor.background': '#f6f8fa',
          'editorGutter.background': '#f6f8fa',
          'editor.lineHighlightBackground': '#f0f0fe90',
          'editorLineNumber.foreground': '#6e6e70',
          'editorLineNumber.activeForeground': '#212122',
          'editor.selectionBackground': '#d6d8b799',
          'editorOverviewRuler.border': '#00000000'
        }
      })

      monaco.editor.defineTheme('kiriyama-dark', {
        base: 'vs-dark',
        inherit: true,
        rules: [],
        colors: {
          'editor.background': '#1f1f29',
          'editorGutter.background': '#1f1f29',
          'editor.lineHighlightBackground': '#24242f90',
          'editorLineNumber.foreground': '#9b9ba8',
          'editorLineNumber.activeForeground': '#fdfdf7',
          'editor.selectionBackground': '#34372acc',
          'editorOverviewRuler.border': '#00000000'
        }
      })

      const tsNs = monaco.typescript ?? monaco.languages?.typescript
      if (tsNs) {
        tsNs.typescriptDefaults.setCompilerOptions({
          target: tsNs.ScriptTarget.ESNext,
          module: tsNs.ModuleKind.ESNext,
          moduleResolution: tsNs.ModuleResolutionKind.NodeJs,
          allowNonTsExtensions: true,
          strict: true,
          noEmit: false
        })
        tsNs.typescriptDefaults.setDiagnosticsOptions({
          noSemanticValidation: false,
          noSyntaxValidation: false
        })
      }

      registerCSharpIntelliSense(monaco)
      registerCppIntelliSense(monaco)

      themesDefined = true
    }

    monacoMod = monaco
    return monaco
  } finally {
    editorLoading.value = false
  }
}

const LANG_EXT_MAP: Record<Exclude<PlaygroundLanguage, 'html'>, string> = {
  typescript: 'ts',
  javascript: 'js',
  csharp: 'cs',
  c: 'c',
  cpp: 'cpp'
}

let modelSeq = 0
let csharpValidateTimer: ReturnType<typeof setTimeout> | null = null

function createFreshCodeModel(
  monaco: MonacoModule,
  value: string,
  lang: Exclude<PlaygroundLanguage, 'html'>
): MonacoTextModel {
  const ext = LANG_EXT_MAP[lang] ?? 'ts'
  const uri = monaco.Uri.parse(`inmemory://playground/snippet-${++modelSeq}.${ext}`)
  return monaco.editor.createModel(value, lang, uri)
}

function ensureWebModels(monaco: MonacoModule) {
  const tabs: Array<{ tab: WebTab; ext: string }> = [
    { tab: 'html', ext: 'html' },
    { tab: 'css', ext: 'css' },
    { tab: 'javascript', ext: 'js' }
  ]
  for (const { tab, ext } of tabs) {
    if (!webModels[tab] || webModels[tab]!.isDisposed()) {
      const uri = monaco.Uri.parse(`inmemory://playground/web-${++modelSeq}.${ext}`)
      webModels[tab] = monaco.editor.createModel(webFiles.value[tab], tab, uri)
    } else if (webModels[tab]!.getValue() !== webFiles.value[tab]) {
      webModels[tab]!.setValue(webFiles.value[tab])
    }
  }
}

function disposeWebModels() {
  for (const tab of ['html', 'css', 'javascript'] as WebTab[]) {
    webModels[tab]?.dispose()
    webModels[tab] = undefined
    webViewStates[tab] = undefined
  }
}

function handleSelectWebTab(nextTab: WebTab) {
  if (activeWebTab.value === nextTab || !editorInstance.value || !monacoMod) return

  // 1. 保存当前 Tab 的光标、选中区域与滚动位置
  webViewStates[activeWebTab.value] = editorInstance.value.saveViewState()

  // 2. 更新 Pinia Store 中的激活 Tab 并切换 Model
  setWebTab(nextTab)
  ensureWebModels(monacoMod)
  const targetModel = webModels[nextTab]!

  suppressContentChange = true
  try {
    editorInstance.value.setModel(targetModel)
  } finally {
    suppressContentChange = false
  }

  // 3. 恢复目标 Tab 的光标与滚动状态
  if (webViewStates[nextTab]) {
    editorInstance.value.restoreViewState(webViewStates[nextTab]!)
  }
  editorInstance.value.focus()
}

function applyCompilerMarkers(
  owner: Exclude<PlaygroundLanguage, 'html'>,
  diagnostics: RunDiagnostic[]
) {
  if (!monacoMod || !editorInstance.value || language.value !== owner) return
  const model = editorInstance.value.getModel()
  if (!model) return

  const markers = diagnostics.map((d) => {
    const line = Math.min(Math.max(1, d.line ?? 1), model.getLineCount())
    const col = Math.max(1, d.column ?? 1)
    const maxCol = model.getLineMaxColumn(line)
    return {
      severity:
        d.severity === 'warning'
          ? monacoMod!.MarkerSeverity.Warning
          : monacoMod!.MarkerSeverity.Error,
      message: d.id ? `${d.id}: ${d.message}` : d.message,
      startLineNumber: line,
      startColumn: col,
      endLineNumber: line,
      endColumn: Math.max(col + 1, maxCol)
    }
  })
  monacoMod.editor.setModelMarkers(model, owner, markers)
}

function scheduleCSharpValidation(source: string) {
  if (csharpValidateTimer) {
    clearTimeout(csharpValidateTimer)
    csharpValidateTimer = null
  }
  if (language.value !== 'csharp') return
  csharpValidateTimer = setTimeout(async () => {
    if (!isOpen.value || language.value !== 'csharp' || running.value) return
    const diagnostics = await validateCSharpCode(source)
    if (
      isOpen.value &&
      language.value === 'csharp' &&
      editorInstance.value?.getValue() === source
    ) {
      applyCompilerMarkers('csharp', diagnostics)
    }
  }, 650)
}

async function mountOrSyncEditor() {
  if (!isOpen.value) return
  await nextTick()
  const container = editorContainerRef.value
  if (!container) return

  const monaco = await ensureMonacoLoaded()
  if (!isOpen.value || !editorContainerRef.value) return

  let targetModel: MonacoTextModel
  if (language.value === 'html') {
    ensureWebModels(monaco)
    targetModel = webModels[activeWebTab.value]!
  } else {
    targetModel = createFreshCodeModel(monaco, code.value, language.value)
  }

  if (!editorInstance.value) {
    const editor = monaco.editor.create(editorContainerRef.value, {
      model: targetModel,
      theme: isDark.value ? 'kiriyama-dark' : 'kiriyama-light',
      automaticLayout: true,
      colorDecorators: true,
      minimap: { enabled: false },
      overviewRulerBorder: false,
      overviewRulerLanes: 0,
      fontSize: 13.5,
      lineHeight: 22,
      fontFamily:
        "'JetBrains Mono', 'Fira Code', 'Cascadia Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
      padding: { top: 16, bottom: 16 },
      scrollBeyondLastLine: false,
      tabSize: 2,
      smoothScrolling: true,
      cursorBlinking: 'smooth'
    })

    editor.onDidChangeModelContent(() => {
      if (suppressContentChange) return
      const val = editor.getValue()

      if (language.value === 'html') {
        const currentTab = activeWebTab.value
        if (webFiles.value[currentTab] !== val) {
          webFiles.value[currentTab] = val
          scheduleWebPreviewUpdate(currentTab)
        }
        return
      }

      if (val !== code.value) {
        code.value = val
      }
      langCodeMap.value[language.value] = val

      if (language.value === 'csharp') {
        scheduleCSharpValidation(val)
      } else if (monacoMod && (language.value === 'c' || language.value === 'cpp')) {
        const model = editor.getModel()
        if (model) {
          monacoMod.editor.setModelMarkers(model, language.value, [])
        }
      }
    })

    // 快捷键 Ctrl+Enter / Cmd+Enter 直接运行
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      handleRun()
    })

    editorInstance.value = editor
  } else {
    const oldModel = editorInstance.value.getModel()
    suppressContentChange = true
    try {
      editorInstance.value.setModel(targetModel)
    } finally {
      suppressContentChange = false
    }
    const isOldWebModel = Object.values(webModels).includes(oldModel ?? undefined)
    if (oldModel && !isOldWebModel && oldModel !== targetModel) {
      oldModel.dispose()
    }
    monaco.editor.setTheme(isDark.value ? 'kiriyama-dark' : 'kiriyama-light')
  }
}

function disposeEditor() {
  if (csharpValidateTimer) {
    clearTimeout(csharpValidateTimer)
    csharpValidateTimer = null
  }
  if (webPreviewTimer) {
    clearTimeout(webPreviewTimer)
    webPreviewTimer = null
  }
  if (editorInstance.value) {
    const currentModel = editorInstance.value.getModel()
    const isCurrentWebModel = Object.values(webModels).includes(currentModel ?? undefined)
    editorInstance.value.dispose()
    if (currentModel && !isCurrentWebModel) {
      currentModel.dispose()
    }
    editorInstance.value = null
  }
  disposeWebModels()
}

watch(isOpen, async (open) => {
  if (open) {
    clearOutput()
    webConsoleOpen.value = false
    await mountOrSyncEditor()

    if (language.value === 'html') {
      rebuildWebPreviewImmediate()
    } else if (language.value === 'typescript' || language.value === 'javascript') {
      await handleRun()
    } else if (language.value === 'csharp') {
      ensureCSharpRunner()
        .then(() => scheduleCSharpValidation(code.value))
        .catch(() => {})
    } else if (language.value === 'c' || language.value === 'cpp') {
      ensureClangCompiler(language.value).catch(() => {})
    }
  } else {
    disposeEditor()
  }
})

watch(isDark, (dark) => {
  if (monacoMod) {
    monacoMod.editor.setTheme(dark ? 'kiriyama-dark' : 'kiriyama-light')
  }
})

watch(language, (newLang, oldLang) => {
  if (oldLang && oldLang !== 'html' && editorInstance.value) {
    langCodeMap.value[oldLang] = editorInstance.value.getValue()
  } else if (oldLang === 'html' && editorInstance.value) {
    webViewStates[activeWebTab.value] = editorInstance.value.saveViewState()
  }

  clearOutput()

  if (newLang === 'html') {
    if (monacoMod && editorInstance.value) {
      const oldModel = editorInstance.value.getModel()
      ensureWebModels(monacoMod)
      const nextModel = webModels[activeWebTab.value]!
      suppressContentChange = true
      try {
        editorInstance.value.setModel(nextModel)
      } finally {
        suppressContentChange = false
      }
      const isOldWebModel = Object.values(webModels).includes(oldModel ?? undefined)
      if (oldModel && !isOldWebModel) {
        oldModel.dispose()
      }
      if (webViewStates[activeWebTab.value]) {
        editorInstance.value.restoreViewState(webViewStates[activeWebTab.value]!)
      }
    }
    rebuildWebPreviewImmediate()
    return
  }

  const targetCode = langCodeMap.value[newLang] ?? DEFAULT_LANGUAGE_SNIPPETS[newLang]
  code.value = targetCode

  if (monacoMod && editorInstance.value) {
    const oldModel = editorInstance.value.getModel()
    const nextModel = createFreshCodeModel(monacoMod, targetCode, newLang)
    suppressContentChange = true
    try {
      editorInstance.value.setModel(nextModel)
    } finally {
      suppressContentChange = false
    }
    const isOldWebModel = Object.values(webModels).includes(oldModel ?? undefined)
    if (oldModel && !isOldWebModel) {
      oldModel.dispose()
    }
  }

  if (newLang === 'csharp') {
    ensureCSharpRunner()
      .then(() => scheduleCSharpValidation(targetCode))
      .catch(() => {})
  } else if (newLang === 'c' || newLang === 'cpp') {
    ensureClangCompiler(newLang).catch(() => {})
  }
})

function handleReset() {
  resetCode()
  if (language.value === 'html') {
    if (monacoMod) {
      suppressContentChange = true
      try {
        ensureWebModels(monacoMod)
      } finally {
        suppressContentChange = false
      }
    }
    rebuildWebPreviewImmediate()
    return
  }

  if (editorInstance.value && editorInstance.value.getValue() !== code.value) {
    suppressContentChange = true
    try {
      editorInstance.value.setValue(code.value)
    } finally {
      suppressContentChange = false
    }
  }
  clearOutput()
}

async function handleRun() {
  if (language.value === 'html') {
    rebuildWebPreviewImmediate()
    return
  }

  if (running.value) return
  running.value = true
  clearOutput()
  try {
    const currentCode = editorInstance.value ? editorInstance.value.getValue() : code.value
    const result = await runPlaygroundCode(language.value, currentCode)
    logs.value = result.entries
    errorMsg.value = result.error ?? ''
    lastDurationMs.value = result.durationMs

    if (language.value === 'csharp' || language.value === 'c' || language.value === 'cpp') {
      applyCompilerMarkers(language.value, result.diagnostics ?? [])
    }
  } finally {
    running.value = false
  }
}

onBeforeUnmount(() => {
  window.removeEventListener('message', handleIframeMessage)
  disposeEditor()
})
</script>
