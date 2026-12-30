import { createRouter, createWebHistory } from "vue-router";
import Dashboard from "../components/Dashboard.vue";
import GoalsLayout from "../components/GoalsLayout.vue";
import GoalsHome from "../components/GoalsHome.vue";
import GoalDetail from "../components/GoalDetail.vue";
import { ref } from 'vue'

const routes = [
    {
        path:'/',
        redirect:'/dashboard'
    },
    {
        path:'/dashboard',
        name:'Dashboard',
        component:Dashboard,
        meta:{
            requireAuth: false,
            title: '儀表板'
        }
    },
    {
        path:'/goals',
        component:GoalsLayout,
        meta: {
            requireAuth: true,
            title: '目標管理'
        },
        children:[
            {
                path: '',
                name: 'Goals',
                component: GoalsHome
            },
            {
                path: ':id',
                name: 'GoalDetail',
                component:GoalDetail
            }
        ]
    }
]

const router = createRouter({
    history:createWebHistory(),
    routes
})

export const isLoggedIn = ref(false)

router.beforeEach((to, from) => {
    if(to.meta.requireAuth && !isLoggedIn.value){
        return {
            path:'/dashboard',
            query: {
                redirect: to.fullPath
            }
        }
    }
})

export default router