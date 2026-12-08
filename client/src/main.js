import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import './styles/tokens.css'
import App from './App.vue'
import Dashboard from './views/Dashboard.vue'
import Inventory from './views/Inventory.vue'
import Orders from './views/Orders.vue'
import Demand from './views/Demand.vue'
import Spending from './views/Spending.vue'
import Reports from './views/Reports.vue'

const router = createRouter({
  history: createWebHistory(),
  // Route meta drives the sidebar (AppSidebar) and the top bar title: title/section are i18n keys,
  // icon is an AppIcon name. Declaration order is the sidebar order, so Demand sits with Operations.
  routes: [
    { path: '/', component: Dashboard, meta: { title: 'nav.overview', icon: 'dashboard', section: 'nav.sectionOperations' } },
    { path: '/inventory', component: Inventory, meta: { title: 'nav.inventory', icon: 'box', section: 'nav.sectionOperations' } },
    { path: '/orders', component: Orders, meta: { title: 'nav.orders', icon: 'cart', section: 'nav.sectionOperations' } },
    { path: '/demand', component: Demand, meta: { title: 'nav.demandForecast', icon: 'trending', section: 'nav.sectionOperations' } },
    { path: '/spending', component: Spending, meta: { title: 'nav.finance', icon: 'wallet', section: 'nav.sectionFinance' } },
    { path: '/reports', component: Reports, meta: { title: 'nav.reports', icon: 'chart', section: 'nav.sectionFinance' } }
  ]
})

const app = createApp(App)
app.use(router)
app.mount('#app')
