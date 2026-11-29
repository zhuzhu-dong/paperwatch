<script setup lang="ts">
import {uiText} from '../i18n'
</script>
<template>
<section id="editor" hidden><h2 id="editorTitle">{{ uiText("课题配置") }}</h2>
<label>{{ uiText("课题名称") }} <input id="name" maxlength="300"></label>
<label>{{ uiText("研究意图（必填）") }}<textarea id="intent" maxlength="300"></textarea></label>
<label>{{ uiText("研究背景（可选）") }}<textarea id="background" maxlength="1000"></textarea></label>
<label>{{ uiText("研究模式") }} <select id="mode"><option value="focused">{{ uiText("目标明确型") }}</option><option value="exploratory">{{ uiText("方向探索型") }}</option></select></label>
<label>{{ uiText("草案费用上限（美元）") }} <input id="draftBudget" value="0.10" inputmode="decimal" size="5"></label>
<button id="draft">{{ uiText("生成草案") }}</button>
<div id="suggestions" aria-live="polite"></div>
<h3>{{ uiText("监测范围与预算") }}</h3><div class="grid">
<label>{{ uiText("分类范围（逗号分隔，留空 = 全部 arXiv）") }}<input id="categories" :placeholder="uiText('例如 cs.AI, cs.CL；留空 = 全 arXiv')"></label>
<label>{{ uiText("种子版本（逗号分隔）") }}<input id="seeds" :placeholder="uiText('例如 2305.20050v1')"></label>
<label>{{ uiText("回看天数（1–30）") }}<input id="lookback" type="number" min="1" max="30"></label>
<label>{{ uiText("监测方式") }}<select id="scheduleMode"><option value="once">{{ uiText("单次运行") }}</option><option value="repeat">{{ uiText("持续监测（按周期运行）") }}</option></select></label><label id="intervalLabel" hidden>{{ uiText("监测间隔（分钟，至少 30）") }}<input id="interval" type="number" min="30" max="43200"></label>
<label>{{ uiText("运行费用上限（美元）") }}<input id="maxCost" inputmode="decimal"></label>
</div><button id="broaden" type="button">{{ uiText("放宽到全 arXiv") }}</button>
<details><summary>{{ uiText("高级配置（JSON：问题 / 查询 / 额度等）") }}</summary><textarea id="config" spellcheck="false"></textarea></details>
<label id="pendingWrap" hidden>{{ uiText("模型待确认项") }} <ul id="pending" style="margin:4px 0 4px 18px;padding:0"></ul></label>
<pre id="reviewConfig" :aria-label="uiText('课题确认摘要')"></pre>
<button id="save">{{ uiText("检查配置") }}</button>
</section>
</template>
