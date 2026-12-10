import { createApp } from 'vue';
import { Quasar } from 'quasar';
import langEs from 'quasar/lang/es';
import '@quasar/extras/material-icons/material-icons.css';
import 'quasar/dist/quasar.css';
import './style.css';
import App from './App.vue';
import {registerPwa} from './pwa.js';
createApp(App).use(Quasar,{lang:langEs,config:{brand:{primary:'#a84632',secondary:'#6b332a',positive:'#287a55',negative:'#ad3542'}}}).mount('#app');

registerPwa();
