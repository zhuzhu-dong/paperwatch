<script setup lang="ts">
import LanguagePicker from "../components/LanguagePicker.vue"
import {uiText} from '../i18n'
</script>
<template>
<section id="settings" hidden><h1>{{ uiText("设置") }}</h1><LanguagePicker/>
<section><h2>{{ uiText("模型 API") }}</h2><p class="note">{{ uiText("密钥以明文保存在本机工作区数据库中；留空可沿用已保存的密钥。价格用于控制预算。") }}</p><form id="modelForm">
<label>{{ uiText("Chat Completions 完整 HTTPS 地址") }}<input id="modelUrl" type="url" required placeholder="https://api.example.com/v1/chat/completions"></label>
<label>{{ uiText("模型名称") }}<input id="modelName" required></label>
<label>{{ uiText("API 密钥") }}<input id="modelKey" type="password" autocomplete="off"></label>
<div class="grid"><label>{{ uiText("输入价格（美元 / 百万 token）") }}<input id="modelInputRate" type="number" min="0" step="any" required></label><label>{{ uiText("输出价格（美元 / 百万 token）") }}<input id="modelOutputRate" type="number" min="0" step="any" required></label></div>
<button class="primary">{{ uiText("保存模型配置") }}</button> <button type="button" id="clearModel">{{ uiText("清除工作区配置") }}</button><p id="modelStatus" role="status"></p></form></section><hr>
<div id="accountSettings"><form id="profileForm"><label>{{ uiText("登录邮箱") }}<input id="profileEmail" type="email" readonly></label><label>{{ uiText("昵称") }}<input id="nickname" maxlength="60" :placeholder="uiText('留空时显示邮箱')"></label><label>{{ uiText("学校或机构") }}<input id="affiliation" maxlength="120"></label><label>{{ uiText("研究兴趣") }}<textarea id="interests" maxlength="300"></textarea></label><button class="primary">{{ uiText("保存资料") }}</button></form><hr>
<button type="button" id="openPassword" aria-haspopup="dialog">{{ uiText("修改密码") }}</button>
<dialog id="passwordDialog" aria-labelledby="passwordTitle"><h2 id="passwordTitle">{{ uiText("修改密码") }}</h2><form id="passwordForm" method="post">
<label>{{ uiText("当前密码") }}<input name="current_password" type="password" autocomplete="current-password" required minlength="6" maxlength="256"></label>
<label>{{ uiText("新密码（至少 6 个字符）") }}<input name="new_password" type="password" autocomplete="new-password" required minlength="6" maxlength="256"></label>
<label>{{ uiText("确认新密码") }}<input name="confirmation" type="password" autocomplete="new-password" required minlength="6" maxlength="256"></label>
<p>{{ uiText("保存后，其他登录会话需要重新登录。") }}</p><button type="button" id="cancelPassword">{{ uiText("取消") }}</button><button class="primary">{{ uiText("保存新密码") }}</button><p id="passwordStatus" role="status"></p>
</form></dialog><hr><button class="danger" id="deleteAccount">{{ uiText("注销账号") }}</button></div></section>
<dialog id="deletionDialog"><form id="deletionForm"><h2>{{ uiText("注销账号") }}</h2><p>{{ uiText("此操作将永久删除此工作区的账号、课题、论文记录、笔记、简报和运行历史，并退出所有会话。") }}</p><label>{{ uiText("输入当前密码确认") }}<input id="deletionPassword" type="password" autocomplete="current-password" required></label><p role="alert" id="deletionError"></p><button type="button" id="cancelDeletion">{{ uiText("取消") }}</button><button class="danger">{{ uiText("永久注销账号") }}</button></form></dialog>
</template>
