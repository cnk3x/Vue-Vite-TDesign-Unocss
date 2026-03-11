import { router } from './router';
import './styles';

const app = createApp(() => h(RouterView));
app.use(createPinia());
app.use(router);
app.mount('#app');
