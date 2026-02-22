import axios from 'axios'
console.log(axios);
axios.defaults.baseURL = 'http://localhost:7000'
axios.defaults.withCredentials = true

import { createApp } from 'vue'
import App from './App.vue'

createApp(App)
.mount('#app')
