<script setup lang="ts">
import {uiText} from '../i18n'
</script>
<template>
<section id="editor" hidden><h1 id="editorTitle">{{ uiText("课题配置") }}</h1>
<div class="intent-sheet"><label class="intent-label">{{ uiText("你想持续研究什么问题？") }}<textarea id="intent" maxlength="300" required :placeholder="uiText('描述想跟踪的问题、已有判断，或希望从论文中确认的证据。')"></textarea></label>
<label>{{ uiText("课题名称") }} <input id="name" maxlength="300"></label>
<label>{{ uiText("研究背景（可选）") }}<textarea id="background" maxlength="1000"></textarea></label>
<label>{{ uiText("研究模式") }} <select id="mode"><option value="focused">{{ uiText("目标明确型") }}</option><option value="exploratory">{{ uiText("方向探索型") }}</option></select></label>
</div><div class="draft-controls"><label>{{ uiText("草案费用上限（美元）") }} <input id="draftBudget" value="0.10" inputmode="decimal" size="5"></label>
<button id="draft">{{ uiText("生成草案") }}</button></div>
<div id="suggestions" aria-live="polite"></div>
<section class="question-editor" aria-labelledby="questionsHeading"><h2 id="questionsHeading">{{ uiText("研究问题与筛选依据") }}</h2>
<p class="note">{{ uiText("这些内容决定论文如何筛选。研究方向变化时，请一并检查相关性依据、决定性条件和检索词。") }}</p>
<div id="questionFields"></div><p id="questionEditNotice" class="note" aria-live="polite"></p></section>
<section class="question-editor" aria-labelledby="searchHeading"><h2 id="searchHeading">{{ uiText("论文检索") }}</h2>
<p class="note">{{ uiText("每条查询单独检索。每行是一组同义词，组内用英文逗号分隔；多行需要同时匹配。使用英文词组。") }}</p>
<div id="queryFields"></div><button id="addQuery" type="button">{{ uiText("添加查询") }}</button></section>
<section class="question-editor" aria-labelledby="scopeHeading"><h2 id="scopeHeading">{{ uiText("研究范围") }}</h2>
<p class="note">{{ uiText("可为每个问题说明核心概念、相邻方向和排除范围。这些约束影响相关性判断。") }}</p>
<div id="scopeFields"></div></section>
<section class="question-editor"><h2>{{ uiText("持续追踪") }}</h2><p class="note">{{ uiText("服务运行时按设定间隔自动调查；关闭服务后暂停，重启后继续。") }}</p>
<label>{{ uiText("监测方式") }}<select id="scheduleMode"><option value="once">{{ uiText("单次运行") }}</option><option value="repeat">{{ uiText("持续监测（按周期运行）") }}</option></select></label><label id="intervalLabel" hidden>{{ uiText("监测间隔（分钟，至少 30）") }}<input id="interval" type="number" min="30" max="43200"></label></section>
<details class="fold"><summary>{{ uiText("监测范围与预算") }}</summary><div class="grid">
<label>{{ uiText("分类范围（逗号分隔，留空 = 全部 arXiv）") }}<input id="categories" :placeholder="uiText('例如 cs.AI, cs.CL；留空 = 全 arXiv')"></label>
<label>{{ uiText("种子版本（逗号分隔）") }}<input id="seeds" :placeholder="uiText('例如 2305.20050v1')"></label>
<label>{{ uiText("回看天数（1–30）") }}<input id="lookback" type="number" min="1" max="30"></label>
<label>{{ uiText("运行费用上限（美元）") }}<input id="maxCost" inputmode="decimal"></label>
</div><button id="broaden" type="button">{{ uiText("放宽到全 arXiv") }}</button>
</details><details class="fold"><summary>{{ uiText("高级配置（JSON：问题 / 查询 / 额度等）") }}</summary><textarea id="config" spellcheck="false"></textarea></details>
<label id="pendingWrap" hidden>{{ uiText("模型待确认项") }} <ul id="pending" style="margin:4px 0 4px 18px;padding:0"></ul></label>
<details class="fold"><summary>{{ uiText("课题确认摘要") }}</summary><pre id="reviewConfig" :aria-label="uiText('课题确认摘要')"></pre></details>
<button class="primary" id="save">{{ uiText("检查配置") }}</button>
</section>
</template>
