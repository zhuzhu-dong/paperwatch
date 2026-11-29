<script setup lang="ts">
import {uiText} from '../i18n'
</script>
<template>
<section id="paperPanel" hidden><h2>{{ uiText("课题论文") }}</h2>
<label>{{ uiText("搜索（标题 / 摘要 / 事实 / 阅读卡片）") }}<input id="search" :placeholder="uiText('关键词')"></label>
<label>RQ ID <input id="rq" :placeholder="uiText('全部')"></label>
<label>{{ uiText("推荐") }} <select id="decision"><option value="">{{ uiText("全部") }}</option><option value="include">{{ uiText("推荐阅读") }}</option><option value="review">{{ uiText("待复核") }}</option><option value="skip">{{ uiText("未推荐") }}</option></select></label>
<label>{{ uiText("优先级") }} <select id="priority"><option value="">{{ uiText("全部") }}</option><option value="high">{{ uiText("高") }}</option><option value="normal">{{ uiText("普通") }}</option></select></label>
<label>{{ uiText("排序") }} <select id="sort"><option value="">{{ uiText("最近优先") }}</option><option value="priority">{{ uiText("优先级") }}</option><option value="decision">{{ uiText("结论") }}</option><option value="version">{{ uiText("版本") }}</option></select></label>
<label><input id="excluded" type="checkbox"> {{ uiText("显示已排除") }}</label>
<button id="library">{{ uiText("刷新文献库") }}</button><button id="more" hidden>{{ uiText("加载更多") }}</button>
<div id="paperCards"></div><div id="papers"></div><div id="uploadedPapers"></div>
</section>
<section id="notesSection" hidden><h2>{{ uiText("课题资料") }}</h2>
<div id="docCards"></div><div id="importMount"></div><label hidden>{{ uiText("已保存资料") }} <select id="noteList"></select></label>
<div id="notePanel" hidden><button id="closeNote">{{ uiText("关闭详情") }}</button>
<div><label>{{ uiText("重新分析预算（美元）") }}<input id="noteBudget" inputmode="decimal"></label><div id="noteResult" aria-live="polite"></div>
<details id="sourceDetails"><summary>{{ uiText("查看提取文本与引用位置") }}</summary><pre id="noteSource" style="max-height:24rem;overflow:auto"></pre></details></div>
<button id="deleteDocument" class="danger" type="button">{{ uiText("删除资料") }}</button></div>
</section>
</template>
