import App from './components/App.vue'
import { createApp} from 'vue'
import { useSelectionSetStore, useCommandLineStore, useProgressStore, useViewStore } from 'sgcad';
import { createPinia } from 'pinia'
import vLoading from 'element-plus/es/components/loading/src/directive'
import 'element-plus/es/components/loading/style/css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import './style.css'
import '@mlightcad/ribbon/style.css'

const pinia = createPinia()
const app = createApp(App)
useSelectionSetStore(pinia)
useCommandLineStore(pinia)
useProgressStore(pinia)
useViewStore(pinia)
//const userStore = useUserStore(pinia)
app.use(pinia)
app.directive('loading', vLoading)
app.mount('#app')

//await userStore.initialize()


