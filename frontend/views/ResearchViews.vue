<template>
<section id="meetingsPanel" hidden><h2>组会阅读简报</h2>
<form id="meetingForm"><div class="grid"><label>交付时间（本地时间）<input id="meetingDue" type="datetime-local" required></label>
<label>最多推荐篇数<input id="meetingMax" type="number" min="1" max="10" value="2" required></label></div>
<p class="note">交付时，从已核查并获推荐的论文和导入资料中选读。</p>
<button id="meetingSave" class="primary">安排交付</button></form>
<p id="meetingStatus" role="status"></p><div id="meetingList"></div></section>
<section id="qaPanel" hidden><h2>课题问答</h2>
<form id="qaForm"><label>向课题中的论文和资料提问<textarea id="qaQuestion" required maxlength="300" placeholder="哪些来源最值得先读，依据是什么？"></textarea></label>
<label>本次问答费用上限（美元）<input id="qaBudget" type="number" step="any" min="0.000001" max="2" value="0.03" required></label>
<button class="primary" id="qaSubmit">提问</button></form><p id="qaStatus" role="status"></p>
<div id="qaAnswers"></div></section>
</template>
