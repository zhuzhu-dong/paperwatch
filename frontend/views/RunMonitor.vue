<template>
<section id="monitor" hidden><h2>运行监控</h2>
<button id="live">实时运行</button><button id="fixture">固定候选运行</button><button id="stop" title="取消当前运行；定时监测按配置继续">停止本轮</button>
<div id="estimate" class="note"></div>
<div id="schedule" class="note"></div>
<label>历史运行 <select id="runs"></select></label>
<div id="runProgress"></div><div id="status" aria-live="polite"></div>
<pre id="events"></pre>
<button id="viewBrief" hidden>阅读简报</button> <a id="brief" hidden download>下载 Markdown</a>
<div id="deferredPanel"></div>
<div id="historyPanel"></div>
<div id="report"></div>
</section>
</template>
