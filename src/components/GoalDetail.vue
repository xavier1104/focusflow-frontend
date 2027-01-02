<script setup lang="ts">
import { computed, ref, watch} from 'vue';
import { useRoute , useRouter} from 'vue-router';
import type { Goal } from '../types/goal';
import { getGoal as getGoalApi} from '../api/goalApi';
import axios from 'axios';
import type { CreateMilestoneRequest, Milestone } from '../types/milestone';
import { createMilestone as createMilestoneApi,
     getMilestones as getMilestonesApi, 
     updateMilestoneCompleted as updateMilestoneCompletedApi,
     deleteMilestone as deleteMilestoneApi
    } from '../api/milestoneApi';
import MilestoneForm from './MilestoneForm.vue';
import GoalIinfo from './GoalInfo.vue';
import GoalInfo from './GoalInfo.vue';
const route = useRoute()
const router = useRouter()

const goal = ref<Goal | null>(null)
const isLoading = ref(false)
const errorMessage = ref('')

const milestones = ref<Milestone[]>([])
const milestoneErrorMessage = ref('')
const milestoneProgress = computed(() => {
    return milestones.value
        .filter(milestone => milestone.completed)
        .reduce((total, milestone) => {
            return total + milestone.weight
        }, 0)
})

const completedCount = computed(() => {
    return milestones.value
        .filter(milestone => milestone.completed)
        .length
})

const totalMilestoneCount = computed(() => {
    return milestones.value.length
})

const remainMilestoneCount = computed(() => {
    return totalMilestoneCount.value - completedCount.value
})

const isMilestoneSubmitting = ref(false)
const milestoneResetKey = ref(0)
const milestoneCreateErrorMessage = ref('')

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

        loadMilestones(goal.value.id)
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

async function loadMilestones(goalId:number){
    milestoneErrorMessage.value = ''
    try{
        milestones.value = await getMilestonesApi(goalId)
        console.log("取得里程碑成功")
    }catch(error){
        console.error("取得里程碑失敗", error)
        milestoneErrorMessage.value = axios.isAxiosError(error)?
            error.response?.data?.message || 
            "取得里程碑失敗" : "發生未知錯誤"
    }
}

async function addMilestone(data:CreateMilestoneRequest){
    if(isMilestoneSubmitting.value ||  goal.value === null){return}

    isMilestoneSubmitting.value = true
    milestoneCreateErrorMessage.value = ''

    try{
        await createMilestoneApi(
            goal.value.id,
            data
        )

        await loadMilestones(goal.value.id)
        milestoneResetKey.value++

        console.log("新增里程碑成功")
    }catch(error){
        console.error("新增里程碑失敗", error)

        milestoneCreateErrorMessage.value = axios.isAxiosError(error)?
            error.response?.data?.message ||
            "新增里程碑失敗" : "未知的錯誤"
    }finally{
        isMilestoneSubmitting.value = false
    }
}

async function toggleMilestone(milestoneId:number, completed:boolean) {
    if(goal.value === null){return}

    try{
        await updateMilestoneCompletedApi(goal.value.id, milestoneId, {
            completed
        })

        await loadMilestones(goal.value.id)
        console.log("更新里程碑狀態成功")
    }catch(error){
        console.error("更新里程碑狀態失敗", error)
    }
}

async function deleteMilestone(milestoneId:number){
    if(goal.value === null) {return}

    if(!confirm("確定要刪除這個里程碑嗎")){
        return
    }

    try{
        await deleteMilestoneApi(goal.value.id, milestoneId)
        await loadMilestones(goal.value.id)

        console.log("刪除里程碑成功")
    }catch(error){
        console.error("刪除里程碑失敗", error)
    }
}
</script>

<template>
    <main>
        <h1>目標詳細資料</h1>
        
        <p v-if="isLoading">載入中...</p>

        <p v-else-if="errorMessage">
            {{ errorMessage }}
        </p>

        <section v-else-if="goal">
            <GoalInfo
                :goal="goal"
            ></GoalInfo>

            <hr>

            <h3>里程碑</h3>
            
            

            <p v-if="milestoneErrorMessage">
                {{ milestoneErrorMessage }}
            </p>

            <p v-else-if="milestones.length === 0">
                目前還沒有里程碑，快來新增第一個吧
            </p>
            <ul v-else>
                <section>
                    <h3>目標完成進度</h3>

                    <div class="progress-content">
                        <div
                            class="progress-fill"
                            :style="{width:`${milestoneProgress}%`}"
                        >

                        </div>
                    </div>

                    <p>{{ milestoneProgress }}%</p>

                    <p>
                        已完成{{completedCount}} / {{ totalMilestoneCount }} 個里程碑
                    </p>

                    <p>
                        尚有{{remainMilestoneCount}} 個待完成
                    </p>
                </section>
                <li
                    v-for="milestone in milestones"
                    :key="milestone.id"    
                >
                    <input
                        type="checkbox"
                        :checked="milestone.completed"
                        @change="toggleMilestone(milestone.id, 
                        ($event.target as HTMLInputElement).checked)"
                    />
                    {{ milestone.title }} ({{ milestone.weight }}%)
                    
                    <button
                        @click="deleteMilestone(milestone.id)"
                    >
                        刪除
                    </button>
                </li>
            </ul>
        </section>

        <hr>

        <MilestoneForm
            :is-submitting="isMilestoneSubmitting"
            :reset-key="milestoneResetKey"
            @submit="addMilestone"
        >
        </MilestoneForm>

        <p v-if="milestoneCreateErrorMessage">
            {{ milestoneCreateErrorMessage }}
        </p>

        <button 
            @click="goBack"
            >
            返回目標列表
        </button>
    </main>
</template>

<style scoped>
    .progress-content{
        width: 100%;
        height: 16px;
        background-color: #e5e7eb;
        border-radius: 10px;
        overflow: hidden;
    }

    .progress-fill{
        height: 100%;
        background-color: #22c55e;
        border-radius: 10px;
        transition: width 0.3s ease;
    }
</style>