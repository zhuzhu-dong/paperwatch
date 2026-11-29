<script setup lang="ts">
import {ref} from 'vue'
import {language, uiText} from '../i18n'

const saving = ref(false)
const error = ref('')
async function change(event: Event) {
  const select = event.target as HTMLSelectElement
  saving.value = true
  error.value = ''
  try {
    const response = await fetch('/api/account/language', {
      method: 'PUT', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({language: select.value})
    })
    if (!response.ok) throw new Error()
    location.reload()
  } catch {
    select.value = language
    error.value = uiText('语言设置保存失败，请重试。')
    saving.value = false
  }
}
</script>
<template>
  <label>{{ uiText('语言') }}
    <select :value="language" :disabled="saving" @change="change">
      <option value="zh-CN" lang="zh-CN">简体中文</option>
      <option value="en" lang="en">English</option>
    </select>
  </label>
  <p v-if="error" role="alert">{{ error }}</p>
</template>
