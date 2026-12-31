<script setup lang="ts">
import { ref, computed, onMounted, watch, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type {Goal} from '../types/goal';
import { getGoals } from '../api/goalApi';
import axios from 'axios';

const goals = ref<Goal[]>([])
const route = useRoute()
const router = useRouter()
const searchText = ref(String(route.query.keyword?? ''))
let debounceTimer: ReturnType<typeof setTimeout> | null = null
const isLoading = ref(true)
const errorMessage = ref('')

const page = computed(() => {
    return Number(route.query.page?? 1)
})

const keyword = computed(() => {
    return String(route.query.keyword?? '')
})

const filteredGoals = computed(() => {
    return goals.value
        .filter(goal => goal.title.includes(keyword.value))
})

async function loadGoals() {
    isLoading.value = true
    errorMessage.value = ''
    try{
        goals.value = await getGoals()
        console.log("載入目標成功")
    }catch(error){
        console.error("載入目標失敗", error)
        errorMessage.value = axios.isAxiosError(error)? error.response?.data.message || '載入目標失敗' : '發生未知錯誤'
    }finally{
        isLoading.value = false
    }
}

onMounted(loadGoals)

watch(searchText, (newValue, oldValue, onCleanup) => {
    if (debounceTimer){
        clearTimeout(debounceTimer)
    }

    debounceTimer = setTimeout(() => {
        router.replace({
            query:{
                ...route.query,
                keyword: newValue || undefined
            }
        })
    }, 500)

    onCleanup(() => {
        if(debounceTimer){
            clearTimeout(debounceTimer)
        }
    })
})

watch(
    () => route.query.keyword,
    (newValue) => {
        searchText.value = String(newValue?? '')
    }
)

onUnmounted(() => {
    if(debounceTimer){
        clearTimeout(debounceTimer)
    }
})

</script>

<template>
    <section>
        <h2>所有目標</h2>
        <input
            v-model="searchText"
            placeholder="搜尋目標..."
        />
        <p>這裡將顯示目標列表</p>
        <p>目前頁數{{page}}</p>

        <p v-if="isLoading">正在載入目標...</p>
        <p v-else-if="errorMessage">{{ errorMessage }}</p>
        <p v-else-if="filteredGoals.length === 0">
            找不到符合的目標
        </p>
        <ul v-else>
            <li
            v-for="goal in filteredGoals"
            :key="goal.id"
        >
            {{ goal.title }}
        </li>
        </ul>
    </section>
</template>