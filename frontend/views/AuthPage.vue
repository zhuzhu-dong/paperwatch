<script setup lang="ts">
import LanguagePicker from "../components/LanguagePicker.vue"
import {uiText} from '../i18n'
</script>
<template>
<div class="auth" id="auth" hidden><div class="cover"><div class="brand">PaperWatch</div><div class="hero">{{ uiText("研究工作台") }}</div></div>
<form class="login" id="accountForm" method="post" autocomplete="on"><h1 id="accountTitle">{{ uiText("登录") }}</h1><p id="accountHint"></p>
<label>{{ uiText("邮箱") }}<input type="email" id="email" name="username" required autocomplete="username"></label>
<label>{{ uiText("密码") }}<input type="password" id="password" name="password" autocomplete="current-password" minlength="6" :placeholder="uiText('至少 6 个字符')" maxlength="256" required></label>
<div class="login-actions">
  <button type="submit" class="primary" id="accountSubmit">{{ uiText("登录") }}</button>
  <button type="button" id="accountSwitch">{{ uiText("注册") }}</button>
</div>
<p id="accountError" role="alert"></p>
<div class="login-language"><LanguagePicker/></div>
</form></div>
</template>
