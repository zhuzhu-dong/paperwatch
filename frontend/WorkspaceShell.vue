<script setup lang="ts">
import {uiText} from './i18n'

import AuthPage from "./views/AuthPage.vue"
import AccountSettings from "./views/AccountSettings.vue"
import TopicEditor from "./views/TopicEditor.vue"
import RunMonitor from "./views/RunMonitor.vue"
import TopicLibrary from "./views/TopicLibrary.vue"
import ResearchViews from "./views/ResearchViews.vue"
</script>
<template>
<div id="evidencePanel"></div><AuthPage/>
<a class="skip-link" href="#workspaceMain">{{ uiText("跳至正文") }}</a>
<div class="shell" id="shell" hidden>
  <div class="masthead"><div class="mast-inner">
    <a class="wordmark" href="/home"><i class="book-mark" aria-hidden="true"></i>PaperWatch</a>
    <nav class="global-nav" :aria-label="uiText('主导航')">
      <button data-page="home">{{ uiText("研究工作台") }}</button><button data-page="collections">{{ uiText("资料库") }}</button>
    </nav>
    <div class="account-box"><button id="accountMenuButton" aria-expanded="false" aria-controls="accountMenu"><span id="avatar" aria-hidden="true"></span><span id="displayName"></span></button><div id="accountMenu" hidden><button data-page="settings">{{ uiText("设置") }}</button><button id="logout">{{ uiText("退出登录") }}</button></div></div>
  </div></div>
  <main id="workspaceMain" tabindex="-1">
    <div class="locator"><small id="crumb"></small></div><div id="message" role="status"></div><div id="notice" role="status" hidden></div>
    <AccountSettings/>
    <div id="home">
      <header class="page-head"><div><p class="page-eyebrow">PAPERWATCH</p><h1>{{ uiText("研究工作台") }}</h1><p class="page-subtitle">{{ uiText("围绕你的研究问题，持续发现和整理文献。") }}</p></div><button id="newTopic" class="primary">{{ uiText("＋ 创建课题") }}</button></header>
      <div id="homeLead" class="folio"></div>
      <div class="section-head"><h2>{{ uiText("我的课题") }} <small id="topicCount"></small></h2><button class="text-button" id="example">{{ uiText("从示例开始") }}</button></div>
      <div id="topicCards"></div>
    </div>
    <div id="collections" hidden><header class="page-head"><h1>{{ uiText("资料库") }}</h1></header><h2>{{ uiText("按研究课题浏览") }}</h2><div id="collectionCards"></div></div>
    <div id="topicContext" hidden>
      <header class="page-head"><div><small id="topicMode"></small><h1 id="libraryName"></h1></div><button id="editTopic">{{ uiText("研究设置") }}</button></header>
      <nav class="tabs context-tabs" :aria-label="uiText('课题导航')">
        <button id="overviewTab">{{ uiText("研究概览") }}</button><button id="monitorTab">{{ uiText("调查进展") }}</button>
        <button id="papersTab">{{ uiText("论文") }}</button><button id="notesTab">{{ uiText("资料") }}</button><details class="nav-more"><summary>{{ uiText("更多") }}</summary><div><button id="qaTab">{{ uiText("课题问答") }}</button><button id="meetingsTab">{{ uiText("组会简报") }}</button></div></details>
      </nav>
    </div>
    <label id="topicPicker" hidden>{{ uiText("切换课题") }}<select id="topic"></select></label>
    <section id="overview" hidden></section>
<ResearchViews/>
<TopicEditor/>
<RunMonitor/>
<TopicLibrary/>
</main></div><dialog id="reviewDialog" aria-labelledby="reviewTitle"><form id="reviewForm"><h2 id="reviewTitle">{{ uiText("确认课题配置") }}</h2><div id="reviewItems"></div><p id="reviewCost"></p><div class="row"><button type="button" id="revise">{{ uiText("返回修改") }}</button><button type="submit" value="save">{{ uiText("仅保存配置") }}</button><button type="submit" value="start" class="primary">{{ uiText("确认并开始实时运行") }}</button></div></form></dialog>
<dialog id="actionDialog" aria-labelledby="actionTitle" aria-describedby="actionText">
 <form method="dialog">
  <h2 id="actionTitle"></h2><p id="actionText"></p>
  <label id="actionInputLabel" hidden>{{ uiText("备注内容") }}<textarea id="actionInput" rows="3"></textarea></label>
  <div class="confirm-actions"><button value="cancel" autofocus>{{ uiText("取消") }}</button><button id="actionSubmit" value="accept"></button></div>
 </form>
</dialog>
</template>
