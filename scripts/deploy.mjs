#!/usr/bin/env node
/**
 * 生成静态站点并发布到 GitHub Pages（gh-pages 分支）。
 *
 * 用法：
 *   node scripts/deploy.mjs                # nuxi generate + 推送到 gh-pages
 *   node scripts/deploy.mjs --skip-build   # 只推送 .output/public 里已有的产物
 *
 * 环境变量：
 *   NUXT_APP_BASE_URL  覆盖站点子路径（默认按仓库名推断 /<repo>/，用户站点仓库为 /）
 *   DEPLOY_REMOTE_URL  覆盖推送地址（默认取 `git remote get-url origin`）
 *
 * 产物根目录会补一个 .nojekyll，让 GitHub Pages 不改用 Jekyll 处理 `_nuxt/`。
 */
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const outputDir = join(root, '.output/public')
const skipBuild = process.argv.includes('--skip-build')

function git(cwd, args, options = {}) {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8', ...options })
  if (result.error) throw result.error
  return result
}

function run(cmd, args, options = {}) {
  const result = spawnSync(cmd, args, { stdio: 'inherit', ...options })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}

const remoteUrl = (
  process.env.DEPLOY_REMOTE_URL || git(root, ['remote', 'get-url', 'origin']).stdout
).trim()

const match = remoteUrl.match(/github\.com[:/]([^/]+)\/([^/]+?)(?:\.git)?$/)
if (!match) throw new Error(`无法从远端地址解析 GitHub 仓库：${remoteUrl}`)
const [, owner, repo] = match
const isUserSite = repo.toLowerCase() === `${owner.toLowerCase()}.github.io`

const baseURL = (process.env.NUXT_APP_BASE_URL || (isUserSite ? '/' : `/${repo}/`)).replace(
  /\/?$/,
  '/'
)
const siteUrl = isUserSite ? `https://${owner}.github.io/` : `https://${owner}.github.io/${repo}/`

if (!skipBuild) {
  const nuxtBin = join(root, 'node_modules/nuxt/bin/nuxt.mjs')
  if (!existsSync(nuxtBin)) throw new Error('未找到 nuxt，请先安装依赖')
  console.log(`→ 生成静态站点（baseURL: ${baseURL}）`)
  run(process.execPath, [nuxtBin, 'generate'], {
    cwd: root,
    env: { ...process.env, NUXT_APP_BASE_URL: baseURL }
  })
}

if (!existsSync(join(outputDir, 'index.html'))) {
  throw new Error('没有找到 .output/public/index.html，请先执行构建')
}

writeFileSync(join(outputDir, '.nojekyll'), '')

const author = git(root, ['config', 'user.name']).stdout.trim() || 'github-actions[bot]'
const email =
  git(root, ['config', 'user.email']).stdout.trim() ||
  'github-actions[bot]@users.noreply.github.com'

// 暂存目录优先放在项目 node_modules/.cache（/tmp 常常是容量很小的 tmpfs，装不下整站产物）
const stagingParent = process.env.DEPLOY_TMPDIR || join(root, 'node_modules/.cache')
mkdirSync(stagingParent, { recursive: true })
const staging = mkdtempSync(join(stagingParent, 'gh-pages-'))
try {
  cpSync(outputDir, staging, { recursive: true })
  run('git', ['init', '-q', '-b', 'gh-pages'], { cwd: staging })
  run('git', ['add', '-A'], { cwd: staging })
  run(
    'git',
    [
      '-c',
      `user.name=${author}`,
      '-c',
      `user.email=${email}`,
      'commit',
      '-q',
      '-m',
      `chore(deploy): publish static site ${new Date().toISOString()}`
    ],
    { cwd: staging }
  )
  console.log('→ 推送到 gh-pages 分支')
  run('git', ['push', '--force', remoteUrl, 'gh-pages:gh-pages'], { cwd: staging })
} finally {
  try {
    rmSync(staging, { recursive: true, force: true })
  } catch {
    // 清理失败不影响已完成的推送，临时目录交给系统回收
  }
}

console.log(`✓ 已发布：${siteUrl}`)
