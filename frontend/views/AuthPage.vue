<template>
<div class="auth" id="auth" hidden><div class="cover"><div class="brand">PaperWatch</div><div class="hero">研究工作台</div></div>
<form class="login" id="accountForm" method="post" autocomplete="on"><nav class="tabs" aria-label="账号入口"><button type="button" id="loginTab">登录</button><button type="button" id="registerTab">注册</button></nav><h1 id="accountTitle">登录</h1><p id="accountHint"></p>
<label>邮箱<input type="email" id="email" name="username" required autocomplete="username"></label>
<label>密码<input type="password" id="password" name="password" autocomplete="current-password" minlength="6" placeholder="至少 6 个字符" maxlength="256" required></label>
<button class="primary" id="accountSubmit">登录</button><p id="accountError" role="alert"></p></form></div>
</template>
