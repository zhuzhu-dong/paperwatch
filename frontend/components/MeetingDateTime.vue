<script setup lang="ts">
import {uiText} from '../i18n'
</script>
<template>
  <label for="meetingDue">{{ uiText("交付时间（本地时间）") }}</label>
  <input id="meetingDue" type="datetime-local" required>
</template>
