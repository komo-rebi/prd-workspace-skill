#!/usr/bin/env node
/**
 * prd-workspace CLI（bin/cli.js）
 *
 * install:   备份目标旧版 → 把 skills/prd-workspace/ 镜像安装到 agent 技能目录（默认 pi）
 * update:    从 GitHub 仓库拉最新版并安装（先备份；--spec 可换源）
 * status:    对比安装源与目标，列出差异文件
 * rollback:  回滚目标到最近一次备份
 * mirror:    把 skills/prd-workspace/ 镜像到仓库内 .agents/
 * preflight: 推送前静态自检（文件齐全、frontmatter、版本一致、语法、无个人路径、镜像一致）
 * init:      在项目内初始化 requirements/ 数据目录（8 项全局资产 + manifest.md）
 * check:     结构检查（完整性 + 模板标识 + 卫生 + 表格结构 + 交互实体原型覆盖）
 */
'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const pkgRoot = path.join(__dirname, '..');
const pkgJson = JSON.parse(fs.readFileSync(path.join(pkgRoot, 'package.json'), 'utf8'));
const TODAY = new Date().toISOString().slice(0, 10);

// 唯一编辑点：skill 本体（安装单位）
const LOCAL = path.join(pkgRoot, 'skills', 'prd-workspace');
const CHANGELOG = path.join(LOCAL, 'CHANGELOG.md');

// 全局资产清单（与 defaults.md 第 10 节保持一致；改动时两处同步）
const GLOBAL_ASSETS = [
  'glossary.md',
  'domain-model.md',
  'exception-catalog.md',
  'interaction-spec.md',
  'business-rules.md',
  'product-background.md',
  'nfr.md',
  'acceptance-standards.md',
];

// 安装目标映射（--target；自定义目录用 --dir）
// 默认 agents = ~/.agents/skills（git 安装默认位置，pi 1.10+ / Claude Code 等原生读取）；
// pi / claude 目标保留给特殊需要——canonical 副本已存在时再装会形成重复副本，安装时会警告。用户规则：一个 skill 全机只留一份物理副本。
const TARGETS = {
  agents: path.join(os.homedir(), '.agents', 'skills', 'prd-workspace'),
  pi: path.join(os.homedir(), '.pi', 'agent', 'skills', 'prd-workspace'),
  claude: path.join(os.homedir(), '.claude', 'skills', 'prd-workspace'),
};

function log(msg) { console.log(msg); }
function die(msg) { console.error('错误：' + msg); process.exit(1); }

function readArg(argv, flag) {
  const i = argv.indexOf(flag);
  return i > -1 && argv[i + 1] ? argv[i + 1] : null;
}

function copyFile(src, dst) {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
}

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function rmDir(dir) {
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
}

// 技能本体相对文件清单（不含 CHANGELOG.md、不含点文件/点目录）
function walkSkill(dir, base = '') {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'CHANGELOG.md' || entry.name.startsWith('.')) continue;
    const rel = base ? base + '/' + entry.name : entry.name;
    if (entry.isDirectory()) out.push(...walkSkill(path.join(dir, entry.name), rel));
    else out.push(rel);
  }
  return out;
}

function md5(file) {
  return crypto.createHash('md5').update(fs.readFileSync(file)).digest('hex').slice(0, 8);
}

// skill 文本指纹：skills/prd-workspace 下运行文本（除 CHANGELOG.md、点文件）的 sha256 前 12 位
function skillFingerprint() {
  const h = crypto.createHash('sha256');
  for (const f of walkSkill(LOCAL).sort()) {
    h.update(f + '\0' + fs.readFileSync(path.join(LOCAL, f), 'utf8').replace(/\r\n/g, '\n') + '\0');
  }
  return h.digest('hex').slice(0, 12);
}
function cmdFingerprint() {
  log(skillFingerprint());
}

function skillVersion(dir) {
  const p = path.join(dir, 'CHANGELOG.md');
  if (!fs.existsSync(p)) return null;
  const m = fs.readFileSync(p, 'utf8').match(/^## (v[\d.]+)/m);
  return m ? m[1] : null;
}

function resolveTarget(argv) {
  const customDir = readArg(argv, '--dir');
  const target = readArg(argv, '--target') || 'agents';
  const dst = customDir || TARGETS[target];
  if (!dst) {
    die(`未知安装目标：${target}（支持：${Object.keys(TARGETS).join('、')}，或用 --dir 指定目录）`);
  }
  return { dst, name: customDir ? `自定义目录(${customDir})` : `target=${target}` };
}

function backupsDir(dst) {
  return path.join(path.dirname(dst), '.skill-backups', 'prd-workspace');
}

// 镜像安装：备份旧版 → 整删重建（旧残留一律清掉）→ 剔除 CHANGELOG.md
function mirrorInstall(srcDir, dst, label, ver) {
  if (!fs.existsSync(srcDir)) die(`安装源不存在：${srcDir}`);
  if (dst !== TARGETS.agents && fs.existsSync(TARGETS.agents)) {
    log(`⚠ canonical 副本已存在：${TARGETS.agents}`);
    log(`  本次目标 ${dst} 会形成第二份物理副本；确认不会重复再继续，或直接不加 --target 重跑（默认装 canonical）。`);
  }
  const backup = backupsDir(dst);
  if (fs.existsSync(dst)) {
    const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
    copyDir(dst, path.join(backup, stamp));
    log(`已备份目标旧版 → ${path.join(backup, stamp)}`);
  }
  rmDir(dst);
  copyDir(srcDir, dst);
  try { fs.unlinkSync(path.join(dst, 'CHANGELOG.md')); } catch (e) { /* 已不存在 */ }
  if (ver) fs.writeFileSync(path.join(dst, '.version'), ver + '\n', 'utf8');
  log('');
  log('【安装完成】');
  log(`  版本：${ver || '未知'}`);
  log(`  目标：${label}（${dst}）`);
  log('');
  log('下一步：进入你的项目目录，说「开始需求设计」触发技能；');
  log('技能初始化（能力零）会在项目内生成 requirements/ 数据目录。');
  log('不满意本次更新可执行：prd rollback');
}

/* ---------- install ---------- */

function cmdInstall(argv) {
  const { dst, name } = resolveTarget(argv);
  mirrorInstall(LOCAL, dst, name, skillVersion(LOCAL));
}

/* ---------- mirror ---------- */

// 仓库内 .agents 镜像（npx skills add 的安装产物，发版第一步）
function mirrorAgents() {
  const dir = path.join(pkgRoot, '.agents', 'skills', 'prd-workspace');
  if (!fs.existsSync(path.join(pkgRoot, '.agents', 'skills'))) return false;
  rmDir(dir);
  copyDir(LOCAL, dir);
  return true;
}

function cmdMirror(argv = []) {
  // 防覆盖闸（2026-12-18 事故：.agents 镜像里未提交的 V1.10 修改被 mirror 盖回 V1.9）：镜像目录有未提交改动时拒绝，除非 --force
  const agDir = path.join(pkgRoot, '.agents', 'skills', 'prd-workspace');
  if (fs.existsSync(agDir) && !argv.includes('--force')) {
    const st = spawnSync('git', ['status', '--porcelain', '--', '.agents/skills/prd-workspace'], { cwd: pkgRoot, encoding: 'utf8' });
    const dirty = (st.stdout || '').split('\n').filter(Boolean);
    if (dirty.length) {
      die(`.agents/skills/prd-workspace 有 ${dirty.length} 个未提交改动，mirror 会用 skills/ 覆盖它们：\n  ${dirty.slice(0, 5).join('\n  ')}${dirty.length > 5 ? '\n  …' : ''}\n  先处理（git add/commit 或 git stash）；确认要丢弃再加 --force。`);
    }
  }
  if (!mirrorAgents()) die('仓库内无 .agents/skills/：先执行 npx skills add komo-rebi/prd-workspace-skill');
  log(`已镜像 ${skillVersion(LOCAL) || '未知'} → .agents/skills/prd-workspace（${walkSkill(LOCAL).length + 1} 个文件）`);
}

/* ---------- update ---------- */

function cmdUpdate(argv) {
  const { dst, name } = resolveTarget(argv);
  const spec = readArg(argv, '--spec') || repoSpec();
  const current = fs.existsSync(path.join(dst, 'SKILL.md'))
    ? (readInstalledVersion(dst) || '未知')
    : '未安装';

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prd-update-'));
  log(`正在拉取：${spec} ...`);
  if (!npmInstallSpec(tmp, spec)) {
    rmDir(tmp);
    die(`${spec} 拉取失败（检查网络、仓库名或版本号）`);
  }

  const srcDir = findPkgSkillDir(tmp);
  if (!srcDir) {
    rmDir(tmp);
    die(`包内缺 skills/prd-workspace/：${spec}`);
  }
  const nextVer = skillVersion(srcDir) || '未知';
  log(`当前版本：${current} → 目标版本：${nextVer}`);
  mirrorInstall(srcDir, dst, name, nextVer);
  rmDir(tmp);
}

// 更新源：默认从 package.json 的 repository 推导 GitHub 仓库 main 分支压缩包（无需 npm 发布，也不依赖本机 git/ssh）
function repoSpec() {
  const u = (pkgJson.repository && (pkgJson.repository.url || pkgJson.repository)) || '';
  const m = /github\.com[:/]([^/]+)\/([^/.]+?)(?:\.git)?\/?$/.exec(String(u));
  return m ? `https://github.com/${m[1]}/${m[2]}/archive/refs/heads/main.tar.gz` : `${pkgJson.name}@latest`;
}

// 用 npm 拉取并放到临时 prefix；若走代理失败，则去掉代理环境变量直连重试一次
function npmInstallSpec(tmp, spec) {
  const npmArgs = ['install', '--prefix', tmp, spec, '--no-save', '--no-package-lock', '--no-audit', '--no-fund', '--loglevel=error'];
  const run = (env) => process.platform === 'win32'
    ? spawnSync(['npm', ...npmArgs.map((a) => `"${a.replace(/"/g, '')}"`)].join(' '), { stdio: 'inherit', shell: true, env })
    : spawnSync('npm', npmArgs, { stdio: 'inherit', env });
  if (run(process.env).status === 0) return true;
  const proxyKeys = ['HTTP_PROXY', 'HTTPS_PROXY', 'http_proxy', 'https_proxy'];
  if (!proxyKeys.some((k) => process.env[k])) return false;
  log('代理环境下拉取失败，去掉代理变量直连重试 ...');
  const env = { ...process.env };
  for (const k of proxyKeys) delete env[k];
  return run(env).status === 0;
}

// 在临时 node_modules 里找出含 skills/prd-workspace 的包目录
function findPkgSkillDir(tmp) {
  const nm = path.join(tmp, 'node_modules');
  if (!fs.existsSync(nm)) return null;
  for (const d of fs.readdirSync(nm, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    const cand = path.join(nm, d.name, 'skills', 'prd-workspace');
    if (fs.existsSync(cand)) return cand;
  }
  return null;
}

function readInstalledVersion(dst) {
  const p = path.join(dst, '.version');
  if (!fs.existsSync(p)) return null;
  return fs.readFileSync(p, 'utf8').trim() || null;
}

/* ---------- status ---------- */

function cmdStatus(argv) {
  const { dst, name } = resolveTarget(argv);
  const lf = walkSkill(LOCAL);
  const gf = fs.existsSync(dst) ? walkSkill(dst) : [];
  const onlyLocal = lf.filter((f) => !gf.includes(f));
  const onlyGlobal = gf.filter((f) => !lf.includes(f));
  const diff = lf.filter((f) => gf.includes(f) && md5(path.join(LOCAL, f)) !== md5(path.join(dst, f)));
  log(`安装源版本 ${skillVersion(LOCAL) || '未知'}｜目标[${name}] ${fs.existsSync(dst) ? '已安装' + (readInstalledVersion(dst) ? '（' + readInstalledVersion(dst) + '）' : '') : '未安装'}`);
  log('安装源：', LOCAL);
  log('目标  ：', dst);
  if (onlyLocal.length) log('仅安装源：', onlyLocal.join(', '));
  if (onlyGlobal.length) log('仅目标：', onlyGlobal.join(', '));
  if (diff.length) log('内容不同：', diff.join(', '));
  if (!onlyLocal.length && !onlyGlobal.length && !diff.length) log('✅ 安装源与目标一致');
}

/* ---------- rollback ---------- */

function cmdRollback(argv) {
  const { dst, name } = resolveTarget(argv);
  const backup = backupsDir(dst);
  if (!fs.existsSync(backup)) die('无备份可回滚');
  const stamps = fs.readdirSync(backup, { withFileTypes: true })
    .filter((d) => d.isDirectory()).map((d) => d.name).sort();
  const last = stamps[stamps.length - 1];
  if (!last) die('无备份可回滚');
  rmDir(dst);
  copyDir(path.join(backup, last), dst);
  log(`已回滚 [${name}] ← 备份 ${last}（${dst}）`);
}

/* ---------- preflight ---------- */

function cmdPreflight() {
  const bad = [];
  const must = [
    'SKILL.md', 'defaults.md', 'CHANGELOG.md',
    'templates/prd-template.md', 'templates/tech-design-template.md', 'templates/decisions-template.md',
    'templates/issues-template.md', 'templates/slice-template.md', 'templates/scenario-template.md',
    'references/check-list.md', 'references/release-check.md',
    'references/atomic-slice-spec.md', 'references/domain-driven-design.md', 'references/prd-template.md',
    ...GLOBAL_ASSETS.map((f) => `templates/globals/${f}`),
  ];
  for (const f of must) if (!fs.existsSync(path.join(LOCAL, f))) bad.push(`缺文件 skills/prd-workspace/${f}`);

  const skPath = path.join(LOCAL, 'SKILL.md');
  if (fs.existsSync(skPath)) {
    const sk = fs.readFileSync(skPath, 'utf8');
    if (!/^---\nname: prd-workspace\n/.test(sk.replace(/\r\n/g, '\n'))) bad.push('SKILL.md frontmatter 缺 name: prd-workspace');
    if (!/^description: .+/m.test(sk)) bad.push('SKILL.md frontmatter 缺 description');
  }

  // 版本一致：package.json / CHANGELOG / package-lock
  const clVer = (skillVersion(LOCAL) || '').replace(/^v/, '');
  if (pkgJson.version !== clVer) bad.push(`package.json version(${pkgJson.version}) 与 CHANGELOG(${clVer || '缺失'}) 不一致`);
  const lockPath = path.join(pkgRoot, 'package-lock.json');
  if (fs.existsSync(lockPath)) {
    try {
      const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
      if (lock.version !== pkgJson.version) bad.push(`package-lock.json version(${lock.version}) 与 package.json(${pkgJson.version}) 不一致`);
    } catch (e) { bad.push('package-lock.json 解析失败'); }
  }

  // 发布清单完整性
  const files = pkgJson.files || [];
  for (const need of ['bin/', 'skills/prd-workspace/', 'README.md']) {
    if (!files.includes(need)) bad.push(`package.json files 缺 ${need}`);
  }

  // 语法
  try {
    const r = spawnSync(process.execPath, ['--check', path.join(pkgRoot, 'bin', 'cli.js')], { stdio: 'pipe' });
    if (r.status !== 0) bad.push('bin/cli.js 语法错误');
  } catch (e) { bad.push('bin/cli.js 语法检查失败'); }

  // 不得含本机个人路径
  const PERSONAL = /(\/d\/知识库|[A-Za-z]:[\\/]知识库|[A-Za-z]:[\\/]Users|wly32)/;
  const scanDirs = [LOCAL, path.join(pkgRoot, 'scenarios')];
  for (const dir of scanDirs) {
    if (!fs.existsSync(dir)) continue;
    const stack = [dir];
    while (stack.length) {
      const cur = stack.pop();
      for (const e of fs.readdirSync(cur, { withFileTypes: true })) {
        const p = path.join(cur, e.name);
        if (e.isDirectory()) { stack.push(p); continue; }
        if (!/\.(md|js|json)$/.test(e.name)) continue;
        const text = fs.readFileSync(p, 'utf8');
        if (PERSONAL.test(text)) bad.push(`${path.relative(pkgRoot, p)} 含本机个人路径`);
      }
    }
  }

  // 仓库内 .agents 镜像一致性（.agents 是 skills add 的安装产物，必须与唯一编辑点一致）
  const agentsDir = path.join(pkgRoot, '.agents', 'skills', 'prd-workspace');
  if (fs.existsSync(agentsDir)) {
    const srcFiles = walkSkill(LOCAL);
    const dstFiles = walkSkill(agentsDir);
    for (const f of srcFiles) if (!dstFiles.includes(f)) bad.push(`镜像 .agents 缺文件 ${f}`);
    for (const f of dstFiles) if (!srcFiles.includes(f)) bad.push(`镜像 .agents 多出文件 ${f}`);
    const norm = (s) => s.replace(/\r\n/g, '\n');
    for (const f of srcFiles) {
      const d = path.join(agentsDir, f);
      if (fs.existsSync(d) && norm(fs.readFileSync(path.join(LOCAL, f), 'utf8')) !== norm(fs.readFileSync(d, 'utf8'))) {
        bad.push(`镜像 .agents 内容漂移 ${f}（改完跑 node bin/cli.js mirror 同步）`);
      }
    }
  }

  // 流程图留存断言（docs/flow：每版必备快照，起点 = 索引表最小版本，之前的不回填）
  const flowDir = path.join(pkgRoot, 'docs', 'flow');
  const flowIndex = path.join(flowDir, 'README.md');
  if (!fs.existsSync(flowIndex)) bad.push('缺 docs/flow/README.md（流程图版本索引）');
  else {
    const idxSrc = fs.readFileSync(flowIndex, 'utf8');
    const idxVersions = [...idxSrc.matchAll(/^\|\s*\[?(v[\d.]+)/gm)].map((m) => m[1].replace(/^v/, ''));
    if (!idxVersions.length) bad.push('docs/flow/README.md 索引表里没有版本行');
    else {
      const topV = clVer;
      const chV = [...fs.readFileSync(CHANGELOG, 'utf8').matchAll(/^## (v[\d.]+)/gm)].map((m) => m[1].replace(/^v/, ''));
      const cmp = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i += 1) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };
      for (const v of idxVersions) if (!chV.includes(v)) bad.push(`docs/flow 索引含 CHANGELOG 不存在的版本 v${v}`);
      const base = idxVersions.slice().sort(cmp)[0];
      for (const v of chV) if (cmp(v, base) >= 0 && !idxVersions.includes(v)) bad.push(`CHANGELOG 版本 v${v} 缺流程图快照（docs/flow/README.md 索引加一行 + 建 docs/flow/flow-v${v}.md）`);
      for (const v of idxVersions) if (!fs.existsSync(path.join(flowDir, `flow-v${v}.md`))) bad.push(`缺流程图快照文件 docs/flow/flow-v${v}.md`);
      if (idxVersions[0] !== topV) bad.push(`docs/flow 索引第一行是 v${idxVersions[0]}，不是最新版本 v${topV}`);
      const rd = fs.readFileSync(path.join(pkgRoot, 'README.md'), 'utf8');
      if (!rd.includes(`当前流程图快照：v${topV}`)) bad.push(`README.md 流程图版本标注不是「当前流程图快照：v${topV}」（与 CHANGELOG 顶部同步改）`);
      const htmlPath = path.join(flowDir, 'flow-current.html');
      if (!fs.existsSync(htmlPath)) bad.push('缺 docs/flow/flow-current.html（HTML 增强版流程图）');
      else if (!fs.readFileSync(htmlPath, 'utf8').includes(`当前快照 v${topV}`)) bad.push(`docs/flow/flow-current.html 未更新到「当前快照 v${topV}」（HTML 版标题/胶囊与 CHANGELOG 顶部同步改）`);
      const fp = skillFingerprint();
      const topFlow = path.join(flowDir, `flow-v${topV}.md`);
      if (fs.existsSync(topFlow)) {
        const m = fs.readFileSync(topFlow, 'utf8').match(/skill\s*文本指纹[^|]*\|\s*([0-9a-f]{12})\s*\|/);
        if (!m) bad.push(`最新快照 docs/flow/flow-v${topV}.md 元信息表缺「skill 文本指纹」行（当前指纹 ${fp}）`);
        else if (m[1] !== fp) bad.push(`skill 文本已变更（当前指纹 ${fp}），但最新版本 v${topV} 快照记的是 ${m[1]}：改了 skill 没升版或没写新快照 → 升版 → 新建 flow-v<新版本>.md（元信息表填当前指纹 ${fp}）+ 索引顶部加行 + README/HTML 标注同步 → mirror → preflight`);
      }
    }
  }

  // 场景集齐全
  for (let i = 1; i <= 8; i += 1) {
    const n = String(i).padStart(2, '0');
    const dir = path.join(pkgRoot, 'scenarios');
    const hit = fs.existsSync(dir) && fs.readdirSync(dir).some((f) => f.startsWith(`S-${n}_`));
    if (!hit) bad.push(`缺场景 scenarios/S-${n}_*.md`);
  }

  if (bad.length) {
    log('preflight 失败：');
    for (const b of bad) log('  - ' + b);
    process.exitCode = 1;
    return;
  }
  log(`preflight 通过（版本 v${clVer}，skill 文件 ${walkSkill(LOCAL).length + 1} 个）`);
}

/* ---------- init ---------- */

function buildManifest() {
  const assetRows = GLOBAL_ASSETS
    .map((f) => `| ${f} | 已建 | V0.1 | ${TODAY} |`)
    .join('\n');
  return `# 需求工程状态清单（manifest）

> 本文件由 prd-workspace 技能维护，是需求定位与资产检查的依据。请勿手工删除。

## 产品信息
- 产品名：（待填写，可由技能初始化时询问）
- 全局资产版本：V0.1
- 最近更新：${TODAY}

## 全局资产状态
| 资产文件 | 状态 | 版本 | 最近更新 |
| --- | --- | --- | --- |
${assetRows}

## 迭代列表
| 编号 | 需求名 | 等级 | 状态 | 目录 |
| --- | --- | --- | --- | --- |

## 变更记录
| 时间 | 变更 | 依据条款 |
| --- | --- | --- |
| ${TODAY} | CLI init 初始化 8 项全局资产 + manifest | R2 |
`;
}

function cmdInit(argv) {
  const p = readArg(argv, '-p') || readArg(argv, '--path');
  const root = p ? path.resolve(p) : process.cwd();
  const reqDir = path.join(root, 'requirements');

  if (fs.existsSync(reqDir)) {
    log(`提示：${reqDir} 已存在，跳过初始化（不覆盖已有数据）。`);
    return;
  }

  const srcGlobals = path.join(LOCAL, 'templates', 'globals');
  if (!fs.existsSync(srcGlobals)) die(`包内模板缺失：${srcGlobals}`);

  fs.mkdirSync(path.join(reqDir, 'globals'), { recursive: true });
  for (const f of GLOBAL_ASSETS) {
    const src = path.join(srcGlobals, f);
    if (!fs.existsSync(src)) die(`全局资产模板缺失：${src}`);
    fs.copyFileSync(src, path.join(reqDir, 'globals', f));
  }
  fs.writeFileSync(path.join(reqDir, 'manifest.md'), buildManifest(), 'utf8');

  log('');
  log('【初始化完成】');
  log(`  数据目录：${reqDir}`);
  log('  全局资产：globals/ 下 8 项已生成');
  log('  状态清单：manifest.md 已生成（产品名待填写）');
  log('');
  log('下一步：说「开始需求设计」建立第一个迭代。');
}

/* ---------- check ---------- */

const EMPTY_ROW = /^\|[\s|]*\|$/;
const TIME_RE = /20\d{2}-\d{2}-\d{2} \d{2}:\d{2}/g;
const ROW_TIME = /^\| (20\d{2})-(\d{2})-(\d{2}) (\d{2}):(\d{2}) \|/;

function walkMd(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walkMd(p, out);
    else if (entry.name.endsWith('.md')) out.push(p);
  }
  return out;
}

function toDate(y, m, d, hh, mm) {
  return new Date(+y, +m - 1, +d, +hh, +mm);
}

function checkTables(file, lines, issues) {
  let i = 0;
  while (i < lines.length) {
    const t = lines[i].trim();
    if (!t.startsWith('|')) { i += 1; continue; }

    let j = i;
    while (j < lines.length && lines[j].trim().startsWith('|')) j += 1;

    const lastRow = lines[j - 1].trim();
    if (EMPTY_ROW.test(lastRow)) {
      issues.push({ file, line: j, type: '表格结构', msg: '表尾空占位行（|  |  |），会诱导在空行后追加' });
    }

    let k = j;
    while (k < lines.length && lines[k].trim() === '') k += 1;
    if (k < lines.length && k > j && lines[k].trim().startsWith('|')) {
      issues.push({ file, line: k + 1, type: '表格结构', msg: '表格中间有空行，表格在此被截断为普通文字' });
    }

    i = j;
  }
}

function checkTimes(file, lines, issues, now) {
  const text = lines.join('\n');
  const found = text.match(TIME_RE) || [];
  for (const s of found) {
    const m = s.match(/^(20\d{2})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/);
    if (!m) continue;
    if (toDate(m[1], m[2], m[3], m[4], m[5]) > now) {
      issues.push({ file, line: 0, type: '时间', msg: `时间晚于系统时间：${s}` });
    }
  }

  if (!/decisions\.md$/.test(file)) return;
  const rows = [];
  lines.forEach((line, idx) => {
    const m = line.match(ROW_TIME);
    if (m) rows.push({ ts: `${m[1]}-${m[2]}-${m[3]} ${m[4]}:${m[5]}`, line: idx + 1 });
  });

  for (let n = 1; n < rows.length; n += 1) {
    if (rows[n].ts < rows[n - 1].ts) {
      issues.push({ file, line: rows[n].line, type: '时间', msg: `留痕时间未升序：${rows[n - 1].ts} → ${rows[n].ts}` });
    }
  }

  let run = 1;
  for (let n = 1; n < rows.length; n += 1) {
    run = rows[n].ts === rows[n - 1].ts ? run + 1 : 1;
    if (run === 3) {
      issues.push({ file, line: rows[n].line, type: '时间', msg: `连续 3 行以上同一时间 ${rows[n].ts}（攒批写信号）` });
    }
  }
}

function checkTemplateId(file, lines, issues) {
  const head = lines.slice(0, 5).join('\n');
  const m = head.match(/prd-workspace-template:\s*([\w-]+)\s+v([\d.]+)\s*\|\s*required:\s*([^>]+?)\s*-->/);
  if (!m) {
    issues.push({ file, line: 1, type: '完整性', msg: '文件头缺模板标识' });
    return;
  }
  const heads = lines.filter((l) => /^#{1,4}\s/.test(l)).join('\n').replace(/\s+/g, '');
  for (const item of m[3].split(',').map((s) => s.trim().replace(/\s+/g, '')).filter(Boolean)) {
    if (!heads.includes(item)) {
      issues.push({ file, line: 1, type: '完整性', msg: `必备章节缺失：${item}` });
    }
  }
}

// 定位 PRD 章节区间起点（V1.14 双兼容：旧结构 07/10，新结构 06 功能需求设计）
function findSectionStart(lines, titles) {
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^##\s+(.*)$/);
    if (!m) continue;
    const name = m[1].trim().replace(/^\d+\s*/, ''); // 剩编号前缀：「08 验收标准」→「验收标准」
    for (const t of titles) if (name.startsWith(t)) return i + 1;
  }
  return -1;
}

function sectionEnd(lines, start) {
  let end = lines.length;
  for (let i = start; i < lines.length; i++) {
    if (/^##\s/.test(lines[i])) { end = i; break; }
  }
  return end;
}

function checkPrototypeCoverage(file, lines, issues) {
  const dir = path.dirname(file);
  const start = findSectionStart(lines, ['交互设计', '功能需求设计']); // 旧结构「10 交互设计」/ 新结构「06 功能需求设计」
  if (start < 0) return;
  const end = sectionEnd(lines, start);
  const secText = lines.slice(start, end).join('\n');
  if (/无\s*UI\s*交互实体|模块\s*10\s*不适用|模块\s*06\s*豁免/.test(secText)) {
    return; // 无 UI 需求豁免：不建清单、不出原型（MCP/纯后端类需求）
  }
  if (/页面与功能映射/.test(secText)) return checkV15Prototype(file, lines, start, end, issues);
  const ENT = /^###\s*(页面|弹窗|弹层|浮层|抽屉|提示层|轻提示|气泡|悬浮卡片)\s*(P-\d+)\s*/;
  const subHeads = [];
  for (let i = start; i < end; i++) if (/^###\s/.test(lines[i])) subHeads.push(i);
  const heads = [];
  for (const i of subHeads) {
    const m = lines[i].match(ENT);
    if (m) heads.push({ i, type: m[1], id: m[2], title: lines[i].slice(3).trim() });
  }
  const listRows = new Map();
  for (const i of subHeads) {
    if (!/^###\s*交互实体清单/.test(lines[i])) continue;
    let j = i + 1;
    while (j < end && !(j !== i && /^###\s/.test(lines[j]))) {
      const row = lines[j].match(/^\|\s*(P-\d+)\s*\|/);
      if (row) {
        const cells = lines[j].split('|').map((c) => c.trim());
        listRows.set(row[1], { line: j + 1, type: cells[2] || '', name: cells[3] || '', file: cells[4] || '', status: cells[5] || '' });
      }
      j++;
    }
  }
  if (!listRows.size) {
    issues.push({ file, line: start, type: '原型覆盖', msg: '模块 10 缺「交互实体清单」表（页面/弹窗/弹层/抽屉须集中列出并逐个核对原型状态）' });
  } else {
    const headIds = new Set(heads.map((h) => h.id));
    for (const h of heads) {
      if (!listRows.has(h.id)) {
        issues.push({ file, line: h.i + 1, type: '原型覆盖', msg: '交互实体 ' + h.id + '（' + h.title + '）未列入交互实体清单' });
      }
    }
    for (const [id, row] of listRows) {
      if (/待核对|待定|待补/.test(row.status)) {
        issues.push({ file, line: row.line, type: '原型覆盖', msg: '交互实体清单 ' + id + ' 状态为「' + row.status + '」，未完成核对' });
      }
      const refs = (row.file || '').match(/prototype\/[^\s)"'）|]+?\.(?:html|htm|png|jpg|jpeg|svg)/g) || [];
      for (const r of refs) {
        if (!fs.existsSync(path.join(dir, r))) {
          issues.push({ file, line: row.line, type: '原型覆盖', msg: '清单 ' + id + ' 引用的原型文件不存在：' + r });
        }
      }
      // 台账化形态（模块 10 只留清单+链接、无小节）兼容：不再要求「已有原型」对应交互小节，文件实存检查已覆盖
    }
  }
  for (const h of heads) {
    const idx = subHeads.indexOf(h.i);
    const stop = idx + 1 < subHeads.length ? subHeads[idx + 1] : end;
    const sec = lines.slice(h.i, stop).join('\n');
    const refs = sec.match(/prototype\/[^\s)"'）]+?\.(?:html|htm|png|jpg|jpeg|svg)/g) || [];
    if (h.type === '页面' && !sec.includes('页面数据来源')) {
      issues.push({ file, line: h.i + 1, type: '页面数据来源', msg: '页面 ' + h.id + '（' + h.title + '）缺「页面数据来源」行（页面小节第一行：数据区来源 / 状态域划分，V1.13）' });
    }
    if (!refs.length && !/无原型/.test(sec)) {
      issues.push({ file, line: h.i + 1, type: '原型覆盖', msg: '交互实体 ' + h.type + ' ' + h.id + '（' + h.title + '）无原型链接且未标注「无原型」' });
      continue;
    }
    for (const r of refs) {
      if (!fs.existsSync(path.join(dir, r))) {
        issues.push({ file, line: h.i + 1, type: '原型覆盖', msg: '引用的原型文件不存在：' + r });
      }
    }
  }
}

// ---------- 功能级细节清单（V1.13） ----------
// 维度枚举三处同步：defaults.md 第 13 节「功能级细节清单」行 + templates/prd-template.md 模块 07 注释 + 此处常量。
const DETAIL_DIMENSIONS = ['数据来源与口径', '查询与列表行为', '控件交互', '计算', '状态机', '按钮与操作流', '文案与提示', '策略与配置', '边界与异常'];
const DETAIL_REQUIRED = ['数据来源与口径', '按钮与操作流'];
const DETAIL_STATUS = ['明确', '待拍板', '不适用'];

// ---------- V1.15 功能自包含结构校验 ----------
// 新结构（页面与功能映射 + 功能节七张分表）专用；旧结构（交互实体清单 + 细节清单）走原逻辑，双兼容。
const FN_TABLES = [
  { mark: '① 数据与字段', name: '数据与字段（数据来源/字段格式/展示口径/计算排序）', req: true },
  { mark: '② 控件与交互', name: '控件与交互（类型/搜索多选匹配逻辑/默认值）', req: true },
  { mark: '③ 状态与流转', name: '状态与流转（状态枚举/进入与切换条件）', req: true },
  { mark: '④ 按钮与操作流', name: '按钮与操作流（出现时机/可点击条件/弹窗步骤）', req: true },
  { mark: '⑤ 规则与异常', name: '规则与异常（原文+角标 BR/EX/边界值）', req: true },
  { mark: '⑥ 策略与配置', name: '策略与配置（骨架与可变/内容填法）', req: true },
  { mark: '⑦ 权限与统计', name: '权限与统计（适用时）', req: false },
  { mark: '⑧ 系统行为与后续', name: '系统行为与后续（处理环节/系统做什么/成功后/失败后/后续与副作用，V1.18，无界面功能主表）', req: true },
];

function checkV15Prototype(file, lines, start, end, issues) {
  // 页面与功能映射表：| P-xxx | 类型 | 名称 | 承载功能 | 页面数据来源 | 原型文件 | 状态 |
  let tbl = -1;
  for (let i = start; i < end; i++) {
    if (/^\|\s*编号\s*\|\s*类型\s*\|/.test(lines[i].trim())) { tbl = i; break; }
  }
  if (tbl < 0) {
    issues.push({ file, line: start, type: '原型覆盖', msg: '缺「页面与功能映射」表（页面/弹窗/弹层/抽屉集中列出，含承载功能与页面数据来源列）' });
    return;
  }
  const dir = path.dirname(file);
  let rows = 0;
  for (let i = tbl + 2; i < end; i++) {
    const t = lines[i].trim();
    if (!t.startsWith('|')) break;
    if (!/^\|\s*P-\d+\s*\|/.test(t)) continue;
    if (/〈示例/.test(t)) continue;
    rows += 1;
    const cells = t.split('|').map((c) => c.trim());
    const id = cells[1], type = cells[2], fn = cells[4], src = cells[5], pf = cells[6], status = cells[7] || '';
    const pos = { file, line: i + 1 };
    if (/待核对|待定|待补/.test(status)) {
      issues.push({ ...pos, type: '原型覆盖', msg: `映射表 ${id} 状态为「${status}」，未完成核对` });
    }
    if (type === '页面' && (!src || /^〈/.test(src))) {
      issues.push({ ...pos, type: '页面数据来源', msg: `映射表 ${id} 页面数据来源为空（新页面先讲数据来源再讲功能：每个数据区从哪来必须写清，V1.15）` });
    }
    const refs = (pf || '').match(/prototype\/[^\s)"'）|]+?\.(?:html|htm|png|jpg|jpeg|svg)/g) || [];
    if (!refs.length && !/无原型/.test(status)) {
      issues.push({ ...pos, type: '原型覆盖', msg: `映射表 ${id}（${type}）无原型链接且未标注「无原型」` });
      continue;
    }
    for (const r of refs) {
      if (!fs.existsSync(path.join(dir, r))) {
        issues.push({ ...pos, type: '原型覆盖', msg: `映射表 ${id} 引用的原型文件不存在：${r}` });
      }
    }
  }
  if (!rows) {
    issues.push({ file, line: tbl + 1, type: '原型覆盖', msg: '「页面与功能映射」表为空（逐行列页面/弹窗实体，不留空表）' });
  }
}

function checkDetailMatrix(file, lines, issues, notes) {
  const start = findSectionStart(lines, ['功能详细说明', '功能需求设计']); // 旧结构「07 功能详细说明」/ 新结构「06 功能需求设计」
  if (start < 0) return; // required 章节缺失由模板标识检查负责
  const end = sectionEnd(lines, start);
  const secAll = lines.slice(start, end).join('\n');
  if (/####\s*详细说明表|页面与功能映射/.test(secAll)) return checkV15FunctionUnits(file, lines, start, end, issues, notes);
  const fnHeads = [];
  for (let i = start; i < end; i++) {
    const m = lines[i].match(/^###\s*功能\s*(F-\d+)/);
    if (m) fnHeads.push({ i, id: m[1] });
  }
  for (let n = 0; n < fnHeads.length; n++) {
    const h = fnHeads[n];
    const stop = n + 1 < fnHeads.length ? fnHeads[n + 1].i : end;
    const sec = lines.slice(h.i, stop);
    if (/无额外细节/.test(sec.join('\n'))) continue; // 豁免行
    let tbl = -1;
    for (let i = 0; i < sec.length; i++) {
      if (/^\|\s*编号\s*\|\s*维度\s*\|/.test(sec[i].trim())) { tbl = i; break; }
    }
    if (tbl < 0) {
      issues.push({ file, line: h.i + 1, type: '细节清单', msg: `功能 ${h.id} 缺「细节清单」表（模块 07 主表后必须跟；确无细节写一行「无额外细节」豁免）` });
      continue;
    }
    const dims = new Map();
    let rows = 0;
    for (let i = tbl + 2; i < sec.length; i++) { // 跳过表头 + 分隔行
      const t = sec[i].trim();
      if (!t.startsWith('|')) break;
      if (/^\|[\s:|-]+\|$/.test(t)) continue; // 分隔行
      const cells = t.split('|').map((c) => c.trim());
      const id = cells[1] || '';
      const dim = cells[2] || '';
      const status = cells[5] || '';
      if (/〈示例/.test(t)) continue; // 示例行不校验
      rows += 1;
      const pos = { file, line: h.i + i + 1 };
      if (dim && !DETAIL_DIMENSIONS.includes(dim)) {
        issues.push({ ...pos, type: '细节清单', msg: `功能 ${h.id} 细节维度「${dim}」不在枚举（defaults 第 13 节）：${DETAIL_DIMENSIONS.join(' / ')}` });
      }
      if (status && !DETAIL_STATUS.includes(status)) {
        notes.push({ ...pos, type: '细节清单', msg: `功能 ${h.id} 细节状态「${status}」非规范值（明确 / 待拍板 / 不适用）` });
      }
      if (/待拍板/.test(status) && release) {
        issues.push({ ...pos, type: '细节清单', msg: `功能 ${h.id} 细节「${dim}」仍待拍板，发布前需拍板或转遗留（模块 15）` });
      }
      if (id && !/^FD-\d{3}-\d{2}$/.test(id)) {
        notes.push({ ...pos, type: '细节清单', msg: `功能 ${h.id} 细节编号「${id}」建议格式 FD-〈F 序号三位〉-〈两位序号〉（如 FD-001-01）` });
      }
      const e = dims.get(dim) || { rows: 0, na: false };
      if (/不适用/.test(status) || /不适用/.test(cells[3] || '')) e.na = true; else e.rows += 1;
      dims.set(dim, e);
    }
    if (!rows) {
      issues.push({ file, line: h.i + tbl + 1, type: '细节清单', msg: `功能 ${h.id} 细节清单表为空（逐行填细节项，不留空表）` });
      continue;
    }
    for (const req of DETAIL_REQUIRED) {
      const e = dims.get(req);
      if (!e || (e.rows === 0 && !e.na)) {
        notes.push({ file, line: h.i + 1, type: '细节清单', msg: `功能 ${h.id} 必查维度「${req}」既无内容也无「不适用」声明，确认是否遗漏` });
      }
    }
  }
}

// V1.15 功能自包含：每功能五小节 + 七张分表（16 维度）+ ⑧ 系统行为与后续（V1.18），规则/异常写原文+角标
function checkV15FunctionUnits(file, lines, start, end, issues, notes) {
  const fnHeads = [];
  for (let i = start; i < end; i++) {
    const m = lines[i].match(/^###\s*功能\s*(F-\d+)/);
    if (m) fnHeads.push({ i, id: m[1] });
  }
  if (!fnHeads.length) {
    issues.push({ file, line: start, type: '功能明细', msg: '6.2 功能明细下无任何功能节（### 功能 F-xxx，每个功能一节自包含）' });
    return;
  }
  const FN_HEADS = ['功能描述', '触发与载体', '业务流程', '交互说明', '详细说明表'];
  for (let n = 0; n < fnHeads.length; n++) {
    const h = fnHeads[n];
    const stop = n + 1 < fnHeads.length ? fnHeads[n + 1].i : end;
    const sec = lines.slice(h.i, stop);
    const secText = sec.join('\n');
    for (const hn of FN_HEADS) {
      if (!new RegExp('####\\s*' + hn.replace(/[（）()]/g, '\\$&')).test(secText)) {
        issues.push({ file, line: h.i + 1, type: '功能明细', msg: `功能 ${h.id} 缺「#### ${hn}」小节（功能自包含五小节：描述/触发与载体/业务流程/交互说明/详细说明表，V1.18；V1.15~V1.17 存量按 R2 回填）` });
      }
    }
    if (/本功能无额外细节/.test(secText)) continue; // 豁免行：仍要求五小节齐全（上面已查）
    if (/\/api\/|(GET|POST|PUT|DELETE)\s+\/|配置中心\s*[`:]/.test(secText)) {
      notes.push({ file, line: h.i + 1, type: "功能明细", msg: `功能 ${h.id} 疑似含研发设计细节（接口路径 / 配置 key）——PRD 只写业务口径（从哪来/谁产生/什么条件），接口与字段定义进技术方案（V1.16 边界）` });
    }
    for (const t of FN_TABLES) {
      const idx = sec.findIndex((l) => l.includes(t.mark));
      if (idx < 0) {
        (t.req ? issues : notes).push({ file, line: h.i + 1, type: '功能明细', msg: `功能 ${h.id} 缺分表「${t.mark}」（覆盖：${t.name}；${t.req ? '必备' : '适用时提供，不适用可省'}）` });
        continue;
      }
      // 表下方必须有非空表体：至少 1 行数据或「N/A」声明，示例行不算
      let body = 0, na = false;
      for (let j = idx + 1; j < sec.length; j++) {
        const line = sec[j];
        const tt0 = line.trim();
        // N/A 声明优先判定（表格内 N/A 行与纯文本 N/A 行都算；纯文本行紧跟 mark 行，若不提前会被下方表头跳过逻辑漏掉）
        if (/本功能不涉及|不适用|N\/A/i.test(tt0)) { na = true; break; }
        if (/^####|^\*\*|^###/.test(tt0) && j > idx + 1) break;
        if (j <= idx + 2) continue; // 跳过表头行与分隔行，只数真实数据行
        const tt = tt0;
        if (!tt.startsWith('|')) continue;
        if (/^\|[\s:|-]+\|$/.test(tt)) continue;
        if (/〈示例/.test(tt)) continue;
        if (/N\/A|不涉及|不适用/.test(tt)) { na = true; break; }
        body += 1;
      }
      if (body === 0 && !na) {
        issues.push({ file, line: h.i + idx + 1, type: '功能明细', msg: `功能 ${h.id} 分表「${t.mark}」为空（填细节行；不涉及写一行「本功能不涉及（N/A）」，确无额外细节写「本功能无额外细节」+理由）` });
      }
    }
    // 规则与异常表角标列：只填了编号没写原文 → 异常（禁止只写编号不写原文）
    const reIdx = sec.findIndex((l) => l.includes('⑤ 规则与异常'));
    if (reIdx >= 0 && !/本功能无额外细节/.test(secText)) {
      for (let j = reIdx + 1; j < sec.length; j++) {
        const line = sec[j];
        if (/^####|^\*\*|^###/.test(line.trim()) && j > reIdx + 1) break;
        const tt = line.trim();
        if (!tt.startsWith('|') || /^\|[\s:|-]+\|$/.test(tt) || /〈示例/.test(tt)) continue;
        const cells = tt.split('|').map((c) => c.trim());
        const cond = cells[2] || '', res = cells[3] || '', mark = cells[5] || '';
        if (/^\[[A-Z]{2}-\d{3}\]$/.test(mark) && /^〈/.test(cond + res)) {
          issues.push({ file, line: h.i + j + 1, type: '功能明细', msg: `功能 ${h.id} 规则/异常行只写编号角标未写原文（条件与处理结果须写完整原文，编号仅作追溯角标，V1.15）` });
        }
      }
    }
  }
}

// ---------- 06 功能需求设计内部结构完整性（V1.14/V1.15） ----------
function checkSection06(file, lines, issues) {
  const start = findSectionStart(lines, ['功能需求设计']);
  if (start < 0) return; // 旧结构不查 6.x
  const end = sectionEnd(lines, start);
  const secText = lines.slice(start, end).join('\n');
  const noUi = /无\s*UI\s*交互实体|模块\s*06\s*豁免/.test(secText);
  const v15 = /页面与功能映射/.test(secText);
  const must = v15
    ? [
        { re: /端到端总流程/, id: '6.1', name: '公共层·端到端总流程' },
        { re: /####\s*页面与功能映射/, id: '6.1', name: '公共层·页面与功能映射（含页面数据来源列）' },
        { re: /^###\s*功能\s*F-\d+/m, id: '6.2', name: '功能明细（至少一个功能节，自包含）' },
      ]
    : [
        { re: /端到端业务流程|主流程/, id: '6.1', name: '端到端业务流程' },
        { re: /###\s*交互实体清单/, id: '6.2', name: '页面与交互实体（含实体清单）' },
        { re: /^###\s*功能\s*F-\d+/m, id: '6.3', name: '功能详细说明（至少一个功能卡）' },
        { re: /业务规则（本需求|BR-\d{3}/, id: '6.4', name: '业务规则（本需求新增 / 变更）' },
        { re: /异常处理（本需求|场景\s*\|\s*触发条件/, id: '6.5', name: '异常处理（本需求新增）' },
      ];
  for (const m of must) {
    if (m.re.source.includes('页面与功能映射') && noUi) continue; // 无 UI 豁免
    if (!m.re.test(secText)) {
      issues.push({ file, line: start, type: '章节结构', msg: `功能需求设计缺小节：${m.id} ${m.name}（${v15 ? 'V1.15' : 'V1.14'} 模板必备）` });
    }
  }
}

// ---------- AC ↔ 功能映射（V1.14：验收与功能/原型对齐） ----------
function checkAcCoverage(file, lines, issues, notes) {
  const acStart = findSectionStart(lines, ['验收标准']);
  if (acStart < 0) return;
  const acEnd = sectionEnd(lines, acStart);
  const acSec = lines.slice(acStart, acEnd);
  let tbl = -1, colIdx = -1;
  for (let i = 0; i < acSec.length; i++) {
    if (/^\|\s*验收编号\s*\|/.test(acSec[i].trim())) {
      const cells = acSec[i].split('|').map((c) => c.trim());
      colIdx = cells.indexOf('覆盖功能');
      tbl = i;
      break;
    }
  }
  if (tbl < 0 || colIdx < 0) return; // 旧结构无「覆盖功能」列，跳过（旧 PRD 兼容）
  const fnStart = findSectionStart(lines, ['功能详细说明', '功能需求设计']);
  const fnIds = new Set();
  if (fnStart >= 0) {
    const fnEnd = sectionEnd(lines, fnStart);
    for (let i = fnStart; i < fnEnd; i++) {
      const m = lines[i].match(/^###\s*功能\s*(F-\d+)/);
      if (m) fnIds.add(m[1]);
    }
  }
  const covered = new Set();
  for (let i = tbl + 2; i < acSec.length; i++) {
    const t = acSec[i].trim();
    if (!t.startsWith('|')) break;
    if (/^\|[\s:|-]+\|$/.test(t) || /〈示例/.test(t)) continue;
    const cells = t.split('|').map((c) => c.trim());
    const refs = (cells[colIdx] || '').match(/F-\d{3}/g) || [];
    for (const r of refs) {
      covered.add(r);
      if (fnIds.size && !fnIds.has(r)) {
        issues.push({ file, line: acStart + i + 1, type: '验收对齐', msg: `AC 引用了不存在的功能编号 ${r}（6.3 中无此功能卡）` });
      }
    }
  }
  for (const id of fnIds) {
    if (!covered.has(id)) {
      (release ? issues : notes).push({ file, line: acStart + 1, type: '验收对齐', msg: `功能 ${id} 未被任何 AC 覆盖（「覆盖功能」列填 F-xxx，每个功能至少一条 AC；${release ? 'release 模式计异常' : '草稿期提醒'}）` });
    }
  }
}

let release = false; // --release 模式（cmdCheck 置位，checkProcessTraces 读取）

// 过程痕迹：正文里的讨论过程、确认时间线、来源批注、未定项。
// 草稿态（默认）：记提醒（notes）；--release：记异常（issues），发布门禁零容忍。
// 只扫迭代 prd.md，不扫 decisions.md（那是过程留痕的合法位置）。
const TRACE_PATTERNS = [
  { re: /摘自|原始手稿|手稿整理稿/, msg: '来源批注（摘自/原始手稿），应只写 decisions.md' },
  { re: /待完善|待补充|待整理/, msg: '未完成标记，应只写 decisions.md' },
  { re: /(用户|产品|领导)?已确认[（(]\d{4}-\d{2}-\d{2}/, msg: '确认时间线，正文只留结论不写确认时间' },
  { re: /本版改为|本期改为|本次改为|相比上版/, msg: '版本间叙述，应只写评审与变更记录的变更记录表' },
  { re: /需产品确认|待讨论|待对齐/, msg: '过程措辞，应只写 decisions.md' },
  { re: /〈示例[^〉]*〉/, msg: '模板示例残留，发布前删除', releaseOnly: true },
  { re: /待定|待补|待确认|待填写|待核对|占位/, msg: '未定项，应集中登记「待定项」表（评审与变更记录模块）并在发布前清零' },
];
function getDocState(lines) {
  const ver = lines.find((l) => /^\|\s*文档版本\s*\|/.test(l));
  const st = lines.find((l) => /^\|\s*文档状态\s*\|/.test(l));
  const verVal = ver ? ver.split('|')[2].trim() : '';
  const stVal = st ? st.split('|')[2].trim() : '';
  return {
    version: (verVal.match(/[Vv]\d+(?:\.\d+)+/) || [''])[0].toUpperCase(),
    state: stVal,
    isBaseline: /已发布/.test(stVal),
  };
}
function checkProcessTraces(file, lines, issues, notes) {
  const doc = getDocState(lines);
  const isPrd = /prd\.md$/.test(file);
  let inPending = false, pendingRows = 0;
  lines.forEach((l, i) => {
    if (isPrd && /^###?\s*待定项/.test(l)) { inPending = true; return; }
    if (inPending && /^#{2,3}\s/.test(l)) inPending = false;
    if (inPending && /^\|\s*[A-Z]+-?\d+/.test(l) && !/\|\s*(已拍板|已关闭|已转遗留)\s*\|?\s*$/.test(l)) pendingRows++;
    if (!isPrd || /^#{2,3}\s*待定项/.test(l)) return;
    if (/^\|\s*(编号|项|评审角色|版本|文档版本|文档状态|需求优先级|计划上线时间)\s*\|/.test(l)) return; // 表头与文档信息表另行处理
    if (/^>\s*(所有交互实体|类型取值|编写期未定内容)/.test(l)) return; // 模板规则说明行，非过程痕迹
    for (const t of TRACE_PATTERNS) {
      if (t.re.test(l)) {
        // 模板示例在编写期允许存在，只在 --release 下计异常
        if (t.releaseOnly && !release) continue;
        (release ? issues : notes).push({ file, line: i + 1, type: '过程痕迹', msg: t.msg });
        break;
      }
    }
  });
  if (pendingRows > 0) {
    (release ? issues : notes).push({ file, line: 0, type: '待定项', msg: `「待定项」表有 ${pendingRows} 项未关闭，发布前需拍板或转遗留问题` });
  }
  if (doc.isBaseline) {
    const ok = /^V\d+\.\d+(\.\d+)?$/.test(doc.version) && !/^V0/.test(doc.version);
    if (!ok) (release ? issues : notes).push({ file, line: 0, type: '版本', msg: `状态已发布但版本号「${doc.version || '未填'}」不是基线格式（应为 V1.0 / V1.0.x / V1.1）` });
  }
  if (release && !doc.version) {
    issues.push({ file, line: 0, type: '版本', msg: '文档信息表未填「文档版本」，无法发布' });
  }
}

function cmdCheck(argv) {
  const p = readArg(argv, '-p') || readArg(argv, '--path') ||
    argv.find((a) => a !== '-p' && a !== '--path' && !a.startsWith('-')) || process.cwd();
  release = argv.includes('--release');
  const abs = path.resolve(p);
  let reqDir = abs;
  if (path.basename(abs) !== 'requirements') reqDir = path.join(abs, 'requirements');
  if (!fs.existsSync(reqDir)) {
    die(`找不到 ${reqDir}：先执行 prd init，或在参数里指定项目路径`);
  }

  const now = new Date();
  const issues = [];
  const notes = [];

  for (const f of GLOBAL_ASSETS) {
    if (!fs.existsSync(path.join(reqDir, 'globals', f))) {
      issues.push({ file: `globals/${f}`, line: 0, type: '完整性', msg: '全局资产缺失' });
    }
  }
  if (!fs.existsSync(path.join(reqDir, 'manifest.md'))) {
    issues.push({ file: 'manifest.md', line: 0, type: '完整性', msg: 'manifest.md 缺失' });
  }
  const iterRoot = path.join(reqDir, 'iterations');
  if (fs.existsSync(iterRoot)) {
    for (const entry of fs.readdirSync(iterRoot, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      for (const f of ['prd.md', 'decisions.md']) {
        if (!fs.existsSync(path.join(iterRoot, entry.name, f))) {
          issues.push({ file: `iterations/${entry.name}/${f}`, line: 0, type: '完整性', msg: '迭代文件缺失' });
        }
      }
    }
  }

  const SANITARY = /(草稿|临时|draft|\btmp\b|todo|backup|\.bak|副本)/i;
  const mdFiles = fs.existsSync(reqDir) ? walkMd(reqDir, []) : [];
  for (const f of fs.readdirSync(reqDir, { withFileTypes: true })) {
    if (f.isFile() && SANITARY.test(f.name)) {
      notes.push({ file: f.name, msg: '临时/过程文档，建议归档到 archive/ 或删除（删除属 C5，先问用户）' });
    }
  }

  for (const file of mdFiles) {
    const lines = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n'); // 归一化行尾：CRLF 文件下 findSectionStart 的 (.*)$ 遇 \r 失配，节定位会静默失效
    checkTables(file, lines, issues);
    checkTimes(file, lines, issues, now);
    if (/globals/.test(file) || /(prd|decisions|issues)\.md$/.test(file)) checkTemplateId(file, lines, issues);
    if (/[\\/]iterations[\\/]/.test(file) && /(prd)\.md$/.test(file)) checkPrototypeCoverage(file, lines, issues);
    if (/[\\/]iterations[\\/]/.test(file) && /(prd)\.md$/.test(file)) checkSection06(file, lines, issues);
    if (/[\\/]iterations[\\/]/.test(file) && /(prd)\.md$/.test(file)) checkDetailMatrix(file, lines, issues, notes);
    if (/[\\/]iterations[\\/]/.test(file) && /(prd)\.md$/.test(file)) checkAcCoverage(file, lines, issues, notes);
    if (/[\\/]iterations[\\/]/.test(file) && /(prd)\.md$/.test(file)) checkProcessTraces(file, lines, issues, notes);
  }

  issues.sort((a, b) => (a.file === b.file ? a.line - b.line : a.file.localeCompare(b.file)));
  const rel = (f) => (f.startsWith(reqDir) ? path.relative(reqDir, f) : f);

  log('');
  log('【结构检查结果】');
  log(`  检查目录：${reqDir}`);
  log(`  当前时间：${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`);
  log(`  扫描文件：${mdFiles.length} 个`);
  log('');
  log(`【正常项】${issues.length === 0 ? '全部通过' : `共 ${issues.length} 项异常`}`);
  if (issues.length) {
    log('【异常项】');
    for (const it of issues) {
      const pos = it.line ? `:${it.line}` : '';
      log(`  - ${rel(it.file)}${pos} ${it.type}：${it.msg}`);
    }
  } else {
    log('  - 全局资产 8/8 齐全；迭代文件齐全；模板标识与必备章节匹配；表格结构与时间通过；交互实体原型覆盖通过；页面数据来源与功能细节清单通过');
  }
  log('【建议动作】');
  const traceNotes = notes.filter((n) => n.type === '过程痕迹' || n.type === '待定项' || n.type === '版本');
  if (traceNotes.length) {
    log(`  【过程痕迹提醒】${release ? '（--release 模式已计为异常）' : '草稿期允许，发布前需清零（skill 第 6.5 节）'}：`);
    for (const n of traceNotes.slice(0, 40)) {
      const pos = n.line ? `:${n.line}` : '';
      log(`  - ${rel(n.file)}${pos} ${n.msg}`);
    }
    if (traceNotes.length > 40) log(`  - ...另外 ${traceNotes.length - 40} 处`);
  }
  const otherNotes = notes.filter((n) => n.type !== '过程痕迹' && n.type !== '待定项' && n.type !== '版本');
  if (otherNotes.length) {
    for (const n of otherNotes) log(`  - ${rel(n.file)}${n.line ? `:${n.line}` : ''} ${n.msg}`);
  } else if (!traceNotes.length) {
    log('  - 无');
  }
  if (release) {
    log('');
    log(issues.length ? '【发布门禁】未通过：存在异常，先定稿再发布（skill 第 6.5 节第 2 步）' : '【发布门禁】通过：零异常，可进正文净化与版本定格（skill 第 6.5 节第 3~4 步）');
  }
  if (issues.length) {
    log('');
    log('异常项按 skill 第 5 节分级决策处理（补建属 R，删除属 C5 先问用户）。');
  }
  process.exitCode = issues.length ? 1 : 0;
}

/* ---------- help ---------- */

function cmdHelp() {
  log(`prd-workspace CLI（命令名 prd）

安装与更新：
  prd install [--target agents|pi|claude] [--dir <目录>]  备份旧版 → 镜像安装（默认 agents=~/.agents/skills，全机唯一物理副本）
  prd update  [--target agents|pi|claude] [--dir <目录>]  从 GitHub 仓库拉最新版并安装（先备份）
  prd status  [--target pi|claude] [--dir <目录>]   对比安装源 vs 目标，列出差异
  prd rollback [--target pi|claude] [--dir <目录>]  回滚目标到最近一次备份

项目内使用：
  prd init [-p <项目路径>]    在项目内初始化 requirements/ 数据目录
  prd check [path]            结构完整性 + 模板标识 + 卫生 + 表格结构 + 交互实体原型覆盖检查（过程痕迹草稿态只提醒）
  prd check --release [path]  发布门禁：过程痕迹/待定项/版本格式零容忍，skill 6.5「准备发布」第 2 步用

开发与发版：
  prd mirror                  镜像 skills/prd-workspace/ → 仓库内 .agents/（发版第一步）
  prd fingerprint             打印当前 skill 文本指纹（写新快照元信息表要填这个值）
  prd preflight               推送前静态自检（含流程图留存/指纹锁断言）
  prd help                    显示本帮助

一次性安装（从 GitHub 压缩包，不依赖 npm 发布）：
  npm i -g https://github.com/komo-rebi/prd-workspace-skill/archive/refs/heads/main.tar.gz
  npx https://github.com/komo-rebi/prd-workspace-skill/archive/refs/heads/main.tar.gz install [--target pi|claude]
  npx skills add komo-rebi/prd-workspace-skill
更新：重新执行上面任意一条，或已装好后跑 prd update / prd rollback`);
}

/* ---------- 入口 ---------- */

const argv = process.argv.slice(2);
const cmd = argv[0];

switch (cmd) {
  case 'install': cmdInstall(argv.slice(1)); break;
  case 'mirror': cmdMirror(argv.slice(1)); break;
  case 'fingerprint': cmdFingerprint(); break;
  case 'update': cmdUpdate(argv.slice(1)); break;
  case 'status': cmdStatus(argv.slice(1)); break;
  case 'rollback': cmdRollback(argv.slice(1)); break;
  case 'preflight': cmdPreflight(); break;
  case 'init': cmdInit(argv.slice(1)); break;
  case 'check': cmdCheck(argv.slice(1)); break;
  case 'help':
  case '--help':
  case '-h':
  case undefined: cmdHelp(); break;
  default: die(`未知命令：${cmd}（运行 prd help 查看用法）`);
}
