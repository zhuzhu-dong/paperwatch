import {createApp, h, nextTick} from 'vue'
import {RouterView} from 'vue-router'
import {router} from './workspace'
import {startWorkspace} from './app.js'

async function mount() {
  const app = createApp({render:()=>h(RouterView)})
  app.use(router)
  await router.isReady()
  app.mount('#app')
  await nextTick()
  startWorkspace()
}
void mount()
