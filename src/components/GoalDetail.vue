<script setup lang="ts">
import { onMounted, ref, watch} from 'vue';
import { useRoute , useRouter} from 'vue-router';
import type { Goal } from '../types/goal';
import { getGoal as getGoalApi} from '../api/goalApi';
import axios from 'axios';
const route = useRoute()
const router = useRouter()

const goal = ref<Goal | null>(null)
const isLoading = ref(false)
const errorMessage = ref('')

console.log(route.params.id)
console.log(route.path)

function goBack(){
    router.push('/goals')
}

async function loadGoal() {
    try{
        isLoading.value = true
        errorMessage.value = ''
        goal.value = null
        const id = Number(route.params.id)
        
        goal.value = await getGoalApi(id)
        console.log("取得目標成功")
    }catch(error){
        console.error("取得目標失敗", error)

        if(axios.isAxiosError(error)){
            errorMessage.value = error.response?.data?.message ?? "取得目標失敗"
        }
        else{
            errorMessage.value = "發生未知錯誤"
        }
    }finally{
        isLoading.value = false
    }
}


watch(
    () => route.params.id,
    loadGoal,
    {immediate : true}
)
</script>

<template>
    <main>
        <h1>目標詳細資料</h1>
        
        <p v-if="isLoading">載入中...</p>

        <p v-else-if="errorMessage">
            {{ errorMessage }}
        </p>

        <section v-else-if="goal">
            <p>目標名稱:{{goal.title}}</p>
            <p>優先級:{{ goal.priority }}</p>
            <p>分類:{{ goal.categoryName }}</p>
        </section>

        <button 
            @click="goBack"
            >
            返回目標列表
        </button>
    </main>
</template>