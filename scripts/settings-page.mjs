export const SETTINGS_PAGE_HTML = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>小猫娘 · 桌宠设置</title>
  <link rel="stylesheet" href="/standalone-ai/settings.css">
  <script src="/standalone-ai/settings.js" defer></script>
</head>
<body>
  <main>
    <header class="hero">
      <div>
        <p class="eyebrow">小猫娘 · Antigravity 桌宠控制中心</p>
        <h1>桌宠设置</h1>
        <p class="intro">集中管理多开桌宠实例、物理拖拽手感、外观字体、表情包开关与本机 AI 对话模型。所有配置仅保存在本机。</p>
      </div>
      <div class="quota-card" id="quota-card">
        <div class="quota-title">Antigravity 实时剩余额度</div>
        <div class="quota-value" id="quota-text">读取中…</div>
        <div class="quota-actions">
          <button type="button" class="btn-ghost" id="btn-quota-refresh">刷新</button>
          <button type="button" class="btn-secondary" id="btn-quota-broadcast">播报到桌宠</button>
        </div>
      </div>
    </header>

    <nav class="tabs" role="tablist">
      <button type="button" class="tab active" data-tab="pets" role="tab" aria-selected="true">🐾 桌宠实例</button>
      <button type="button" class="tab" data-tab="physics" role="tab" aria-selected="false">🎾 物理与外观</button>
      <button type="button" class="tab" data-tab="ai" role="tab" aria-selected="false">🤖 AI 对话与碎碎念</button>
    </nav>

    <!-- Tab 1: Pets -->
    <section class="panel active" id="panel-pets">
      <div class="panel-head">
        <div>
          <h2>桌宠实例列表（支持多开）</h2>
          <p class="hint">可同时养多只桌宠，每只独立控制大小、初始位置、显示形态、工作状态联动与专属人设。</p>
        </div>
        <button type="button" class="btn-secondary" id="btn-add-pet">+ 添加桌宠</button>
      </div>
      <div id="pets-list" class="pets-list"></div>
      <div class="bar">
        <button type="button" class="btn-danger-ghost" id="btn-reset-config">恢复默认配置</button>
        <div class="bar-right">
          <span class="status-msg" id="pet-status"></span>
          <button type="button" class="btn-primary" id="btn-save-pets">保存桌宠配置并重载</button>
        </div>
      </div>
    </section>

    <!-- Tab 2: Physics & Appearance -->
    <section class="panel" id="panel-physics">
      <fieldset>
        <legend>拖拽与抛掷物理手感</legend>
        <div class="grid-3">
          <div><label for="phys-gravity">重力 (px/s²，0=无重力)</label><input id="phys-gravity" type="number" step="50" min="0" max="10000"></div>
          <div><label for="phys-restitution">碰壁反弹系数 (0~1)</label><input id="phys-restitution" type="number" step="0.02" min="0" max="1"></div>
          <div><label for="phys-friction">地面摩擦衰减 (/s)</label><input id="phys-friction" type="number" step="0.1" min="0" max="30"></div>
          <div><label for="phys-throw">甩抛总力度 (>0)</label><input id="phys-throw" type="number" step="0.1" min="0.1" max="5"></div>
          <label class="check self-end"><input id="phys-ceiling" type="checkbox">顶部边缘反弹</label>
          <label class="check self-end"><input id="phys-collision" type="checkbox">多宠物互相碰撞</label>
        </div>
      </fieldset>

      <fieldset>
        <legend>气泡字体与显示</legend>
        <div class="grid-3">
          <div>
            <label for="font-family">气泡字体</label>
            <select id="font-family">
              <option value="candy">上首软糖体（内置默认）</option>
              <option value="yahei">微软雅黑 / 苹方</option>
              <option value="youyuan">幼圆</option>
              <option value="kaiti">楷体</option>
              <option value="simsun">宋体</option>
              <option value="comic">漫画体</option>
              <option value="system">系统默认</option>
            </select>
          </div>
          <div><label for="font-size">气泡字号 (4~200 px)</label><input id="font-size" type="number" min="4" max="200" step="1"></div>
          <label class="check self-end"><input id="font-follow" type="checkbox">字号随宠物等比缩放</label>
        </div>
      </fieldset>

      <fieldset>
        <legend>屏幕边界、通知与表情包</legend>
        <div class="grid-2">
          <label class="check"><input id="cfg-confine" type="checkbox">锁定在当前屏幕（多屏时不跨屏）</label>
          <label class="check"><input id="cfg-notify" type="checkbox">启用系统通知</label>
          <label class="check"><input id="cfg-whisper-img" type="checkbox">碎碎念随机配表情包</label>
          <label class="check"><input id="cfg-chat-img" type="checkbox">对话时自动配表情包</label>
          <div><label for="cfg-mem-rounds">对话携带记忆轮数 (0=不带)</label><input id="cfg-mem-rounds" type="number" min="0" max="50" step="1"></div>
          <div><label for="cfg-img-limit">对话表情包清单上限 (0=不限)</label><input id="cfg-img-limit" type="number" min="0" max="100" step="1"></div>
        </div>
      </fieldset>

      <div class="bar">
        <button type="button" class="btn-danger-ghost" id="btn-reset-config-2">恢复默认配置</button>
        <div class="bar-right">
          <span class="status-msg" id="phys-status"></span>
          <button type="button" class="btn-primary" id="btn-save-physics">保存物理与外观并重载</button>
        </div>
      </div>
    </section>

    <!-- Tab 3: Local AI -->
    <section class="panel" id="panel-ai">
      <form id="ai-form">
        <fieldset>
          <legend>本机模型连接（用于右键「对话」与「碎碎念」）</legend>
          <label for="protocol">接口协议</label>
          <select id="protocol" name="protocol">
            <option value="openai-compatible">OpenAI 兼容（DeepSeek / OpenAI / 中转站）</option>
            <option value="anthropic">Anthropic</option>
          </select>
          <label for="baseUrl">接口地址（Base URL）</label>
          <input id="baseUrl" name="baseUrl" type="url" placeholder="https://api.deepseek.com/v1" maxlength="2048" spellcheck="false">
          <p class="hint">填写基础接口地址（通常以 /v1 结尾），不要把密钥放进地址。</p>
          <label for="model">模型名称</label>
          <input id="model" name="model" type="text" maxlength="200" placeholder="例如 deepseek-chat / gpt-4o-mini" spellcheck="false">
          <div class="key-heading">
            <label for="apiKey">API 密钥</label>
            <span id="key-state" class="hint">尚未读取</span>
          </div>
          <input id="apiKey" name="apiKey" type="password" autocomplete="new-password" maxlength="8192" placeholder="留空保留已保存的密钥">
          <label class="check clear"><input id="clearApiKey" type="checkbox">清除已保存的密钥，并关闭 AI</label>
          <label class="check enabled"><input id="enabled" type="checkbox">启用 AI 对话</label>
          <div class="test-row">
            <button id="test-btn" type="button" class="btn-secondary">测试连接</button>
            <span id="test-result" class="test-result" role="status" aria-live="polite"></span>
          </div>
        </fieldset>

        <fieldset>
          <legend>定时自动碎碎念</legend>
          <label class="check"><input id="automaticWhispers" type="checkbox">开启自动碎碎念</label>
          <p class="notice">开启后将按设定间隔定时调用模型说话（产生 API 费用）。关闭时，右键手动「对话」与「碎碎念」仍可用。</p>
          <div class="grid-2">
            <div><label for="whisperIntervalSec">碎碎念间隔（秒，≥60）</label><input id="whisperIntervalSec" type="number" min="60" max="86400" step="1" value="300" required></div>
            <div><label for="maxTokens">单次输出上限（tokens）</label><input id="maxTokens" type="number" min="128" max="4096" step="1" value="1024" required></div>
          </div>
        </fieldset>

        <div class="bar">
          <span class="hint">密钥与设置仅保存在本机 <code>~/.agy-gemini-pet/dsh-pet/standalone-ai.json</code></span>
          <div class="bar-right">
            <span class="status-msg" id="ai-status">正在读取…</span>
            <button id="save-ai" type="submit" class="btn-primary" disabled>保存 AI 设置</button>
          </div>
        </div>
      </form>
    </section>
  </main>
</body>
</html>`;

export const SETTINGS_PAGE_CSS = `
:root{color-scheme:light;--ink:#1b3242;--muted:#587080;--blue:#156594;--blue-dark:#0d4c72;--blue-soft:#e8f3fa;--line:#cfe0ea;--paper:#fff;--bg:#eef5fa;--danger:#b8322a}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.55 "Microsoft YaHei UI","PingFang SC",system-ui,sans-serif}
main{max-width:920px;margin:32px auto;padding:0 20px 48px}
.hero{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;margin-bottom:22px;flex-wrap:wrap}
.eyebrow{margin:0 0 6px;font-size:13px;font-weight:600;color:var(--blue)}
h1{margin:0 0 8px;font-size:30px;line-height:1.2}
h2{margin:0 0 4px;font-size:18px}
.intro{margin:0;color:var(--muted);max-width:520px;font-size:14px}
.quota-card{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:14px 16px;min-width:290px;box-shadow:0 2px 10px rgba(21,101,148,.06)}
.quota-title{font-size:12px;font-weight:600;color:var(--muted);margin-bottom:6px}
.quota-value{font-size:14px;font-weight:700;color:var(--blue-dark);margin-bottom:10px;word-break:break-word}
.quota-actions{display:flex;gap:8px}
.tabs{display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap}
.tab{border:1px solid var(--line);background:var(--paper);color:var(--ink);border-radius:10px;padding:10px 18px;font:600 14px/1.2 inherit;cursor:pointer;transition:.15s}
.tab:hover{border-color:var(--blue);color:var(--blue)}
.tab.active{background:var(--blue);border-color:var(--blue);color:#fff}
.panel{display:none;background:var(--paper);border:1px solid var(--line);border-radius:16px;padding:24px 26px;box-shadow:0 4px 16px rgba(21,101,148,.05)}
.panel.active{display:block}
.panel-head{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;margin-bottom:18px;flex-wrap:wrap}
fieldset{border:0;border-bottom:1px solid var(--line);padding:0 0 22px;margin:0 0 22px;min-width:0}
fieldset:last-of-type{border-bottom:0;padding-bottom:6px}
legend{font-size:16px;font-weight:700;margin-bottom:14px;padding:0;color:var(--ink)}
label{display:block;font-weight:600;font-size:13px;margin:10px 0 5px}
input:not([type=checkbox]):not([type=range]),select,textarea{display:block;width:100%;border:1px solid #aac1cf;border-radius:8px;background:#fff;color:var(--ink);padding:8px 11px;font:inherit;font-size:14px}
textarea{min-height:66px;resize:vertical}
input[type=checkbox]{accent-color:var(--blue);width:17px;height:17px;margin:0;flex-shrink:0}
.check{display:flex;align-items:center;gap:8px;font-weight:500;cursor:pointer;margin:8px 0}
.self-end{align-self:end;padding-bottom:8px}
.hint{font-size:12px;color:var(--muted);margin:5px 0 0}
.notice{font-size:13px;color:#734c11;background:#fff7e8;border-left:3px solid #c99235;padding:10px 12px;border-radius:4px;margin:10px 0 14px}
.grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 18px}
.grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 18px}
.pets-list{display:flex;flex-direction:column;gap:16px}
.pet-card{border:1px solid var(--line);border-radius:12px;padding:16px 18px;background:#fafdff}
.pet-card-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding-bottom:10px;border-bottom:1px dashed var(--line)}
.pet-badge{font-weight:700;font-size:15px;color:var(--blue-dark)}
.switches{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:8px}
.bar{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:20px;padding-top:16px;border-top:1px solid var(--line);flex-wrap:wrap}
.bar-right{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.status-msg{font-size:13px;color:var(--blue);font-weight:500}
.status-msg[data-error=true]{color:var(--danger)}
button{border-radius:8px;font:600 14px/1.3 inherit;cursor:pointer;padding:9px 16px;transition:.15s}
button:disabled{opacity:.55;cursor:wait}
.btn-primary{border:0;background:var(--blue);color:#fff}
.btn-primary:hover{background:var(--blue-dark)}
.btn-secondary{border:1.5px solid var(--blue);background:#fff;color:var(--blue);padding:7px 14px}
.btn-secondary:hover{background:var(--blue-soft)}
.btn-ghost{border:1px solid var(--line);background:#fff;color:var(--muted);padding:7px 12px;font-size:13px}
.btn-ghost:hover{border-color:var(--blue);color:var(--blue)}
.btn-danger-ghost{border:1px solid #e7c2bf;background:#fff;color:var(--danger);padding:7px 13px;font-size:13px}
.btn-danger-ghost:hover{background:#fff2f1}
.key-heading{display:flex;justify-content:space-between;align-items:center;margin-top:10px}
.key-heading label,.key-heading .hint{margin:0}
.clear{font-weight:400;color:var(--muted);font-size:13px}
.enabled{margin-top:12px}
.test-row{display:flex;align-items:center;gap:12px;margin-top:14px;flex-wrap:wrap}
.test-result{font-size:13px}
.test-success{color:#1a7f37;font-weight:600}
.test-error{color:var(--danger)}
.reply-preview{display:block;color:var(--muted);font-weight:400;font-size:12px;margin-top:3px}
@media(max-width:680px){.grid-2,.grid-3{grid-template-columns:1fr}.panel{padding:18px 16px}}
`;

export const SETTINGS_PAGE_JS = `'use strict';
(() => {
  const token = new URLSearchParams(location.hash.slice(1)).get('token') || '';
  if (token) history.replaceState(null, '', location.pathname);
  const $ = (id) => document.getElementById(id);

  // Tabs
  document.querySelectorAll('.tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach((b) => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
      document.querySelectorAll('.panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      $('panel-' + btn.dataset.tab).classList.add('active');
    });
  });

  function setStatus(id, text, isErr = false) {
    const el = $(id);
    if (!el) return;
    el.textContent = text;
    el.dataset.error = String(Boolean(isErr));
  }

  async function api(url, method = 'GET', body) {
    const res = await fetch(url, {
      method,
      credentials: 'omit',
      cache: 'no-store',
      headers: {
        'X-DSH-Pet-Token': token,
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 403) throw new Error('访问凭据已失效，请从桌宠右键「桌宠设置」重新打开。');
      throw new Error(data.error || data.message || ('请求失败 HTTP ' + res.status));
    }
    return data;
  }

  // ---- Antigravity Quota ----
  async function loadQuota() {
    $('quota-text').textContent = '读取中…';
    try {
      const q = await api('/agy/quota', 'GET');
      if (q && q.ok && q.data) {
        $('quota-text').textContent = '最低剩余 ' + q.data.total + q.data.unit;
      } else {
        $('quota-text').textContent = (q && q.error) || '暂未获取到额度';
      }
    } catch (e) {
      $('quota-text').textContent = e.message;
    }
  }
  $('btn-quota-refresh').addEventListener('click', loadQuota);
  $('btn-quota-broadcast').addEventListener('click', async () => {
    try {
      await api('/dsh-pet-7340/balance', 'POST', {});
      await loadQuota();
    } catch (e) {
      $('quota-text').textContent = e.message;
    }
  });

  // ---- Pet Config (main-config.jsonc via /dsh-pet-7340/config) ----
  let mainConfig = null;

  function renderPets() {
    const list = $('pets-list');
    list.innerHTML = '';
    const pets = (mainConfig && Array.isArray(mainConfig.pets)) ? mainConfig.pets : [];
    pets.forEach((pet, idx) => {
      const card = document.createElement('div');
      card.className = 'pet-card';
      const pos = pet.position || { corner: 'top-right', marginX: 24, marginY: 100 };
      card.innerHTML = \`
        <div class="pet-card-head">
          <span class="pet-badge">#\${idx + 1} \${escapeHtml(pet.name || pet.id || '未命名')}</span>
          \${pets.length > 1 ? '<button type="button" class="btn-danger-ghost btn-del-pet">删除</button>' : '<span class="hint">主实例</span>'}
        </div>
        <div class="grid-3">
          <div><label>宠物名称</label><input data-f="name" type="text" value="\${escapeAttr(pet.name || '')}"></div>
          <div><label>唯一 ID</label><input data-f="id" type="text" value="\${escapeAttr(pet.id || '')}"></div>
          <div><label>宽度 (px)</label><input data-f="size" type="number" min="100" max="1000" step="10" value="\${Number(pet.size) || 462}"></div>
          <div>
            <label>显示位置</label>
            <select data-f="display">
              <option value="desktop" \${pet.display === 'desktop' ? 'selected' : ''}>仅桌面小窗（推荐）</option>
              <option value="both" \${pet.display === 'both' ? 'selected' : ''}>桌面 + 网页</option>
              <option value="web" \${pet.display === 'web' ? 'selected' : ''}>仅网页</option>
              <option value="none" \${pet.display === 'none' ? 'selected' : ''}>隐藏</option>
            </select>
          </div>
          <div>
            <label>初始角落</label>
            <select data-f="corner">
              <option value="top-right" \${pos.corner === 'top-right' ? 'selected' : ''}>右上角</option>
              <option value="top-left" \${pos.corner === 'top-left' ? 'selected' : ''}>左上角</option>
              <option value="bottom-right" \${pos.corner === 'bottom-right' ? 'selected' : ''}>右下角</option>
              <option value="bottom-left" \${pos.corner === 'bottom-left' ? 'selected' : ''}>左下角</option>
            </select>
          </div>
          <div class="grid-2">
            <div><label>边距 X</label><input data-f="marginX" type="number" step="4" value="\${Number(pos.marginX ?? 24)}"></div>
            <div><label>边距 Y</label><input data-f="marginY" type="number" step="4" value="\${Number(pos.marginY ?? 100)}"></div>
          </div>
        </div>
        <div class="switches">
          <label class="check"><input data-f="balanceEnabled" type="checkbox" \${pet.balanceEnabled !== false ? 'checked' : ''}>额度展示与钱袋动画</label>
          <label class="check"><input data-f="workStatusEnabled" type="checkbox" \${pet.workStatusEnabled !== false ? 'checked' : ''}>Antigravity 工作状态联动</label>
          <label class="check"><input data-f="whisperEnabled" type="checkbox" \${pet.whisperEnabled === true ? 'checked' : ''}>允许碎碎念</label>
          <label class="check"><input data-f="fixedEnabled" type="checkbox" \${pet.fixedEnabled === true ? 'checked' : ''}>固定位置（不自己乱走）</label>
        </div>
        <label>专属人设提示词（留空使用默认小猫娘人设）</label>
        <textarea data-f="whisperPrompt" placeholder="例如：你是主人桌面上的Q版蓝发小女仆，温柔乖巧带点俏皮…">\${escapeHtml(pet.whisperPrompt || '')}</textarea>
      \`;

      const delBtn = card.querySelector('.btn-del-pet');
      if (delBtn) {
        delBtn.addEventListener('click', () => {
          collectPetsFromDom();
          mainConfig.pets.splice(idx, 1);
          renderPets();
        });
      }
      list.appendChild(card);
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function escapeAttr(s) {
    return escapeHtml(s).replace(/"/g, '&quot;');
  }

  function collectPetsFromDom() {
    if (!mainConfig) return;
    const cards = document.querySelectorAll('#pets-list .pet-card');
    const pets = [];
    cards.forEach((card, i) => {
      const q = (f) => card.querySelector('[data-f="' + f + '"]');
      const prompt = q('whisperPrompt').value.trim();
      const item = {
        id: q('id').value.trim() || ('pet-' + (i + 1)),
        name: q('name').value.trim() || ('桌宠 ' + (i + 1)),
        size: Number(q('size').value) || 462,
        balanceEnabled: q('balanceEnabled').checked,
        whisperEnabled: q('whisperEnabled').checked,
        workStatusEnabled: q('workStatusEnabled').checked,
        fixedEnabled: q('fixedEnabled').checked,
        display: q('display').value,
        position: {
          corner: q('corner').value,
          marginX: Number(q('marginX').value) || 0,
          marginY: Number(q('marginY').value) || 0,
        },
      };
      if (prompt) item.whisperPrompt = prompt;
      pets.push(item);
    });
    mainConfig.pets = pets;
  }

  function populatePhysicsAndGlobal() {
    if (!mainConfig) return;
    const p = mainConfig.physics || {};
    $('phys-gravity').value = p.gravity ?? 1400;
    $('phys-restitution').value = p.restitution ?? 0.78;
    $('phys-friction').value = p.groundFriction ?? 2.5;
    $('phys-throw').value = p.throwPower ?? 1;
    $('phys-ceiling').checked = p.ceilingBounce !== false;
    $('phys-collision').checked = p.petCollision === true;

    const f = mainConfig.font || {};
    $('font-family').value = f.family || 'candy';
    $('font-size').value = f.size ?? 21;
    $('font-follow').checked = f.followPet !== false;

    $('cfg-confine').checked = mainConfig.confineToScreen === true;
    $('cfg-notify').checked = mainConfig.notificationsEnabled !== false;
    $('cfg-whisper-img').checked = mainConfig.whisperImageEnabled !== false;
    $('cfg-chat-img').checked = mainConfig.chatImageEnabled !== false;
    $('cfg-mem-rounds').value = mainConfig.chatMemoryRounds ?? 5;
    $('cfg-img-limit').value = mainConfig.chatImageLimit ?? 10;
  }

  function collectFullConfigPayload() {
    collectPetsFromDom();
    return {
      pets: mainConfig.pets,
      notificationsEnabled: $('cfg-notify').checked,
      whisperImageEnabled: $('cfg-whisper-img').checked,
      chatImageEnabled: $('cfg-chat-img').checked,
      confineToScreen: $('cfg-confine').checked,
      chatMemoryRounds: Number($('cfg-mem-rounds').value),
      chatImageLimit: Number($('cfg-img-limit').value),
      physics: {
        gravity: Number($('phys-gravity').value),
        restitution: Number($('phys-restitution').value),
        groundFriction: Number($('phys-friction').value),
        ceilingBounce: $('phys-ceiling').checked,
        throwPower: Number($('phys-throw').value),
        petCollision: $('phys-collision').checked,
      },
      font: {
        family: $('font-family').value,
        size: Number($('font-size').value),
        followPet: $('font-follow').checked,
      },
    };
  }

  async function loadPetConfig() {
    setStatus('pet-status', '正在读取配置…');
    try {
      const all = await api('/dsh-pet-7340/config', 'GET');
      mainConfig = all.main || Object.values(all)[0];
      renderPets();
      populatePhysicsAndGlobal();
      setStatus('pet-status', '配置已就绪');
    } catch (e) {
      setStatus('pet-status', e.message, true);
    }
  }

  async function savePetConfig(statusElId) {
    setStatus(statusElId, '正在保存并重载桌宠…');
    try {
      const payload = collectFullConfigPayload();
      const updated = await api('/dsh-pet-7340/config', 'PUT', payload);
      mainConfig = updated.main || Object.values(updated)[0];
      renderPets();
      populatePhysicsAndGlobal();
      setStatus(statusElId, '✓ 已保存并自动重载桌宠');
    } catch (e) {
      setStatus(statusElId, '✗ ' + e.message, true);
    }
  }

  async function resetPetConfig(statusElId) {
    if (!confirm('确定要恢复 dsh-pet 默认配置吗？这会覆盖当前 main-config.jsonc 并重启桌宠窗口。')) return;
    setStatus(statusElId, '正在恢复默认配置…');
    try {
      const updated = await api('/dsh-pet-7340/config', 'POST', {});
      mainConfig = updated.main || Object.values(updated)[0];
      renderPets();
      populatePhysicsAndGlobal();
      setStatus(statusElId, '✓ 已恢复默认配置并重载');
    } catch (e) {
      setStatus(statusElId, '✗ ' + e.message, true);
    }
  }

  $('btn-add-pet').addEventListener('click', () => {
    collectPetsFromDom();
    const base = (mainConfig && mainConfig.pets && mainConfig.pets[0]) || {};
    const idx = (mainConfig.pets.length || 0) + 1;
    mainConfig.pets.push({
      id: 'pet-' + idx,
      name: '小猫娘 ' + idx,
      size: base.size || 462,
      balanceEnabled: false,
      whisperEnabled: false,
      workStatusEnabled: false,
      fixedEnabled: false,
      display: 'desktop',
      position: { corner: 'bottom-right', marginX: 24, marginY: 80 },
    });
    renderPets();
  });

  $('btn-save-pets').addEventListener('click', () => savePetConfig('pet-status'));
  $('btn-save-physics').addEventListener('click', () => savePetConfig('phys-status'));
  $('btn-reset-config').addEventListener('click', () => resetPetConfig('pet-status'));
  $('btn-reset-config-2').addEventListener('click', () => resetPetConfig('phys-status'));

  // ---- Local AI Settings ----
  function populateAi(data) {
    for (const id of ['protocol', 'baseUrl', 'model', 'whisperIntervalSec', 'maxTokens']) {
      if (data[id] !== undefined) $(id).value = String(data[id]);
    }
    for (const id of ['enabled', 'automaticWhispers']) $(id).checked = data[id] === true;
    $('key-state').textContent = data.hasKey ? '已保存 · 不回显' : '尚未设置';
    $('apiKey').value = '';
    $('clearApiKey').checked = false;
  }

  $('clearApiKey').addEventListener('change', () => {
    $('apiKey').disabled = $('clearApiKey').checked;
    if ($('clearApiKey').checked) {
      $('apiKey').value = '';
      $('enabled').checked = false;
      $('automaticWhispers').checked = false;
    }
  });

  $('test-btn').addEventListener('click', async () => {
    const btn = $('test-btn');
    const out = $('test-result');
    btn.disabled = true;
    out.className = 'test-result';
    out.textContent = '正在测试连接…';
    try {
      const data = await api('/standalone-ai/test', 'POST', {
        protocol: $('protocol').value,
        baseUrl: $('baseUrl').value.trim(),
        model: $('model').value.trim(),
        apiKey: $('apiKey').value.trim(),
      });
      if (data.ok) {
        out.className = 'test-result test-success';
        out.textContent = '✓ ' + data.message;
        if (data.reply) {
          const span = document.createElement('span');
          span.className = 'reply-preview';
          span.textContent = '回复: ' + data.reply;
          out.appendChild(span);
        }
      } else {
        out.className = 'test-result test-error';
        out.textContent = '✗ ' + (data.message || '测试失败');
      }
    } catch (e) {
      out.className = 'test-result test-error';
      out.textContent = '✗ ' + e.message;
    } finally {
      btn.disabled = false;
    }
  });

  $('ai-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const saveBtn = $('save-ai');
    saveBtn.disabled = true;
    setStatus('ai-status', '正在保存到本机…');
    const body = {
      protocol: $('protocol').value,
      baseUrl: $('baseUrl').value.trim(),
      model: $('model').value.trim(),
      apiKey: $('apiKey').value,
      clearApiKey: $('clearApiKey').checked,
      enabled: $('enabled').checked,
      automaticWhispers: $('automaticWhispers').checked,
      whisperIntervalSec: Number($('whisperIntervalSec').value),
      maxTokens: Number($('maxTokens').value),
    };
    $('apiKey').value = '';
    try {
      populateAi(await api('/standalone-ai/settings', 'POST', body));
      $('apiKey').disabled = false;
      setStatus('ai-status', '✓ AI 设置已保存');
    } catch (e) {
      setStatus('ai-status', '✗ ' + e.message, true);
    } finally {
      saveBtn.disabled = false;
    }
  });

  async function init() {
    if (!token) {
      setStatus('pet-status', '请从桌宠右键「桌宠设置」打开本页以携带访问凭据。', true);
      setStatus('ai-status', '缺少访问凭据。', true);
      return;
    }
    await Promise.all([
      loadQuota(),
      loadPetConfig(),
      api('/standalone-ai/settings', 'GET')
        .then((d) => { populateAi(d); $('save-ai').disabled = false; setStatus('ai-status', '设置已就绪'); })
        .catch((e) => setStatus('ai-status', e.message, true)),
    ]);
  }
  init();
})();`;
