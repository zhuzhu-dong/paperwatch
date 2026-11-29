<script setup lang="ts">
import AuthPage from "./views/AuthPage.vue"
import AccountSettings from "./views/AccountSettings.vue"
import TopicEditor from "./views/TopicEditor.vue"
import RunMonitor from "./views/RunMonitor.vue"
import TopicLibrary from "./views/TopicLibrary.vue"
import ResearchViews from "./views/ResearchViews.vue"
</script>
<template>
<div id="evidencePanel"></div><AuthPage/>
<div class="shell" id="shell" hidden><aside><div class="brand">PaperWatch</div><button data-page="home">首页</button><button data-page="collections">资料库</button><button data-page="monitor">运行监控</button><div class="spacer"></div><div class="account-box"><button id="accountMenuButton" aria-expanded="false" aria-controls="accountMenu"><span id="avatar" aria-hidden="true"></span><span id="displayName"></span></button><div id="accountMenu" hidden><button data-page="settings">设置</button><button id="logout">退出登录</button></div></div></aside><main>
<small id="crumb"></small><div id="message" role="status"></div><div id="notice" role="status" hidden></div>
<AccountSettings/>
<div id="home"><header><h1>研究首页</h1></header><div class="banner"><h2>开始一个研究课题</h2><p>设定研究问题和预算，持续跟踪新论文。</p><button id="newTopic">＋ 创建课题</button><div><button id="example" type="button">从示例开始</button></div></div><h2>我的课题</h2><div id="topicCards"></div></div>
<div id="collections" hidden><header><h1>资料库</h1></header><h2>选择课题</h2><div id="collectionCards"></div></div>
<label id="topicPicker" hidden>当前课题<select id="topic"></select></label>
<div id="libraryNav" hidden><header><h1 id="libraryName"></h1><button data-page="collections">切换课题</button></header><div class="tabs"><button id="papersTab">论文</button><button id="notesTab">资料</button><button id="qaTab">课题问答</button><button id="meetingsTab">组会简报</button><button id="openImport" class="primary" hidden>＋ 导入资料</button></div></div>
<section id="overview" hidden></section>
<ResearchViews/>
<TopicEditor/>
<RunMonitor/>
<TopicLibrary/>
</main></div><dialog id="reviewDialog"><form id="reviewForm"><h2>确认课题配置</h2><div id="reviewItems"></div><p id="reviewCost"></p><div class="row"><button type="button" id="revise">返回修改</button><button type="submit" value="save">仅保存配置</button><button type="submit" value="start" class="primary">确认并开始实时运行</button></div></form></dialog>
<dialog id="actionDialog" aria-labelledby="actionTitle" aria-describedby="actionText">
 <form method="dialog">
  <h2 id="actionTitle"></h2><p id="actionText"></p>
  <label id="actionInputLabel" hidden>备注内容<textarea id="actionInput" rows="3"></textarea></label>
  <div class="confirm-actions"><button value="cancel" autofocus>取消</button><button id="actionSubmit" value="accept"></button></div>
 </form>
</dialog>
</template>
