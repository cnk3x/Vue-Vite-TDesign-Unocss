import { createApp, h } from 'vue';
import { createPinia } from 'pinia';
import { RouterView } from 'vue-router';
import { router } from './router';

import 'virtual:uno.css';
import 'tdesign-vue-next/es/style/index.css';
import './styles';

const app = createApp(() => h(RouterView));
app.use(createPinia());
app.use(router);
app.mount('#app');
