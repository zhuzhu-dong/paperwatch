<script setup lang="ts">
import {onMounted, onBeforeUnmount, ref} from 'vue'
import flatpickr from 'flatpickr'
import calendarStyle from 'flatpickr/dist/flatpickr.min.css?inline'
import {language, uiText} from '../i18n'

const field = ref<HTMLInputElement>()
let picker: import('flatpickr/dist/types/instance').Instance | undefined
let styles: HTMLStyleElement | undefined

function resetCalendar() {
  picker?.clear(false)
  picker?.close()
}

onMounted(() => {
  const input = field.value
  if (language !== 'en' || !input) return
  styles = document.createElement('style')
  styles.textContent = calendarStyle
  document.head.append(styles)
  picker = flatpickr(input, {
    locale: 'en',
    disableMobile: true,
    enableTime: true,
    time_24hr: true,
    dateFormat: 'Y-m-d\\TH:i',
    altInput: true,
    altFormat: 'Y/m/d H:i',
    onReady(_, __, instance) {
      const calendar = instance.calendarContainer
      calendar.lang = 'en'
      const visible = instance.altInput!
      visible.id = 'meetingDueDisplay'
      visible.setAttribute('aria-label', 'Delivery time (local time)')
      visible.setAttribute('aria-haspopup', 'dialog')
      calendar.setAttribute('role', 'dialog')
      calendar.setAttribute('aria-label', 'Choose delivery date and time')
      const actions = document.createElement('div')
      actions.className = 'meeting-date-actions'
      function button(label: string, action: () => void) {
        const control = document.createElement('button')
        control.type = 'button'
        control.textContent = label
        control.addEventListener('click', action)
        actions.append(control)
      }
      function finish() {
        visible.focus()
        instance.close()
      }
      button('Clear', () => { instance.clear(); finish() })
      button('Today', () => {
        const today = new Date()
        const selected = instance.selectedDates[0]
        if (selected) today.setHours(selected.getHours(), selected.getMinutes())
        instance.setDate(today, true)
      })
      button('Done', finish)
      calendar.append(actions)
    }
  })
  input.form?.addEventListener('reset', resetCalendar)
})

onBeforeUnmount(() => {
  field.value?.form?.removeEventListener('reset', resetCalendar)
  picker?.destroy()
  styles?.remove()
})
</script>
<template>
  <div>
    <label :for="language === 'en' ? 'meetingDueDisplay' : 'meetingDue'">{{ uiText("交付时间（本地时间）") }}</label>
    <input id="meetingDue" ref="field" :type="language === 'en' ? 'text' : 'datetime-local'"
           :placeholder="language === 'en' ? 'yyyy/mm/dd HH:mm' : undefined" required>
  </div>
</template>
