<script setup lang="ts">
import LanguagePicker from "../components/LanguagePicker.vue"
import {uiText as t} from '../i18n'
</script>
<template>
<div class="auth" id="auth" hidden>
  <div class="auth-cover">
    <div class="wordmark"><i class="book-mark" aria-hidden="true"></i>PaperWatch</div>
    <div class="cover-story">
      <h2>{{ t("让研究问题") }}<br>{{ t("持续生长。") }}</h2>
      <p>{{ t("围绕你的课题持续发现论文，核对原文，交付有据可查的阅读简报。") }}</p>
      <figure class="specimen">
        <figcaption>{{ t("阅读简报节选") }} <span>arXiv · 2305.20050v1</span></figcaption>
        <h3>Let’s Verify Step by Step</h3>
        <p>{{ t("作者请标注者逐步评价解题过程，区分正确、错误和中性步骤。") }}</p>
        <a href="https://arxiv.org/pdf/2305.20050v1#page=4" target="_blank" rel="noopener">{{ t("查阅原文") }} <span>p. 4 ↗</span></a>
      </figure>
    </div>
  </div>
  <div class="auth-entry"><div class="login-language"><LanguagePicker/></div>
    <form class="login" id="accountForm" method="post" autocomplete="on">
      <h1 id="accountTitle">{{ t("登录") }}</h1><p id="accountHint"></p>
      <label>{{ t("邮箱") }}<input type="email" id="email" name="username" required autocomplete="username" placeholder="name@university.edu"></label>
      <label>{{ t("密码") }}<input type="password" id="password" name="password" autocomplete="current-password" minlength="6" :placeholder="t('至少 6 个字符')" maxlength="256" required></label>
      <p id="accountError" role="alert"></p>
      <button type="submit" class="primary" id="accountSubmit">{{ t("登录") }}</button>
      <button type="button" class="text-button" id="accountSwitch">{{ t("注册") }}</button>
    </form>
  </div>
</div>
</template>
