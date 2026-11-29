<template>
<section id="editor" hidden><h2 id="editorTitle">课题配置</h2>
<label>课题名称 <input id="name" maxlength="300"></label>
<label>研究意图（必填）<textarea id="intent" maxlength="300"></textarea></label>
<label>研究背景（可选）<textarea id="background" maxlength="1000"></textarea></label>
<label>研究模式 <select id="mode"><option value="focused">目标明确型</option><option value="exploratory">方向探索型</option></select></label>
<label>草案费用上限（美元） <input id="draftBudget" value="0.10" inputmode="decimal" size="5"></label>
<button id="draft">生成草案</button>
<div id="suggestions" aria-live="polite"></div>
<h3>监测范围与预算</h3><div class="grid">
<label>分类范围（逗号分隔，留空 = 全部 arXiv）<input id="categories" placeholder="例如 cs.AI, cs.CL；留空 = 全 arXiv"></label>
<label>种子版本（逗号分隔）<input id="seeds" placeholder="例如 2305.20050v1"></label>
<label>回看天数（1–30）<input id="lookback" type="number" min="1" max="30"></label>
<label>监测方式<select id="scheduleMode"><option value="once">单次运行</option><option value="repeat">持续监测（按周期运行）</option></select></label><label id="intervalLabel" hidden>监测间隔（分钟，至少 30）<input id="interval" type="number" min="30" max="43200"></label>
<label>运行费用上限（美元）<input id="maxCost" inputmode="decimal"></label>
</div><button id="broaden" type="button">放宽到全 arXiv</button>
<details><summary>高级配置（JSON：问题 / 查询 / 额度等）</summary><textarea id="config" spellcheck="false"></textarea></details>
<label id="pendingWrap" hidden>模型待确认项 <ul id="pending" style="margin:4px 0 4px 18px;padding:0"></ul></label>
<pre id="reviewConfig" aria-label="课题确认摘要"></pre>
<button id="save">检查配置</button>
</section>
</template>
