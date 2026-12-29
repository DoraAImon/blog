import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import 'katex/dist/katex.min.css'
import './style.css'
import Layout from './Layout.vue'
import MermaidBlock from './components/MermaidBlock.vue'
import HomePage from './components/HomePage.vue'
import CategoriesPage from './components/CategoriesPage.vue'
import ArchivesPage from './components/ArchivesPage.vue'
import ResourcesPage from './components/ResourcesPage.vue'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('MermaidBlock', MermaidBlock)
    app.component('HomePage', HomePage)
    app.component('CategoriesPage', CategoriesPage)
    app.component('ArchivesPage', ArchivesPage)
    app.component('ResourcesPage', ResourcesPage)
  }
} satisfies Theme
