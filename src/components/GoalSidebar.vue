<script setup lang="ts">
import { onMounted, ref, onUnmounted } from 'vue';
import type { Goal } from '../types/goal';
import { 
    createGoal as createGoalApi, 
    getGoals as getGoalsApi,
    deleteGoal as deleteGoalApi,
    updateGoal as updateGoalApi
 } from '../api/goalApi';
import { useRoute, useRouter } from 'vue-router';
import GoalForm from './GoalForm.vue';
import axios from 'axios';

const goalName = ref('')
const isSubmitting = ref(false)
const successMessage = ref('')
const createErrorMessage = ref('')
let successTimer: ReturnType<typeof setTimeout> | null = null

const editingId = ref<number | null>(null)
const updateErrorMessage = ref('')

const deletingId = ref<number | null>(null)
const deleteErrorMessage = ref('')

const goals = ref<Goal[]>([])
onMounted(async () => {
    goals.value = await getGoalsApi();
})

const router = useRouter()
const route = useRoute()

function selectGoal(goalId:number){
    router.push(`/goals/${goalId}`)
}

function isSelected(goalId:number){
    return Number(route.params.id) === goalId
}

const showGoalForm = ref(false)
function openGoalForm(){
    showGoalForm.value = true
}

function closeGoalForm(){
    showGoalForm.value = false
    goalName.value = ''
    createErrorMessage.value = ''
    editingId.value = null
    updateErrorMessage.value = ''
}

async function addGoal(){
    const name = goalName.value.trim()

    if(name === '' || isSubmitting.value){
        return
    }

    isSubmitting.value = true
    successMessage.value = ''
    createErrorMessage.value = ''
    updateErrorMessage.value = ''

    try{
        if(editingId === null){
            const goal = await createGoalApi({
                title:name,
                priority:1,
                categoryId:1
            })
    
            goals.value.push(goal)
            goalName.value = ''
            closeGoalForm()
            console.log("新增目標成功", goal)
            showSuccess("新增目標成功")
        }
        else{
            const index = goals.value.findIndex(
                goal => goal.id === editingId.value
            )

            if(index === -1) {return}

            const oldGoal = goals.value[index]
            const updatedGoal = await updateGoalApi(
                oldGoal.id,
                {
                    title:goalName.value,
                    priority:oldGoal.priority,
                    categoryId:oldGoal.categoryId
                }
            )

            goals.value[index] = updatedGoal
            closeGoalForm()
            console.log("更新目標成功")
        }
    }catch(error){
        console.error("新增目標失敗", error)
        const errorMessage = 
            axios.isAxiosError(error)? error.response?.data?.message || 
            (editingId.value === null? "新增目標失敗" : "編輯目標失敗") : "未知的錯誤"

        if(editingId.value === null){
            createErrorMessage.value = errorMessage 
        }
        else{
            updateErrorMessage.value = errorMessage
        }
    }finally{
        isSubmitting.value = false
    }
}

function showSuccess(message:string){
  successMessage.value = message

  if(successTimer !== null){
    clearTimeout(successTimer);
  }

  successTimer = setTimeout(() =>{
    successMessage.value = ''
    successTimer = null
  }, 3000)
}

onUnmounted(()=>{
  if(successTimer !== null){
    clearTimeout(successTimer)
    successTimer = null
  }
})

function editGoal(goal:Goal){
    editingId.value = goal.id
    goalName.value = goal.title
    createErrorMessage.value = ''
    updateErrorMessage.value = ''
    showGoalForm.value = true
}

async function deleteGoal(id:number){
    if(deletingId.value !== null) {return}
    const index = goals.value.findIndex(goal => goal.id === id)
    if(index === -1){return}
    console.log("刪除目標:", id)

    if(!confirm("確定要刪除這個目標嗎?")){
        return
    }

    deletingId.value = id
    deleteErrorMessage.value = ''

    try{
        await deleteGoalApi(id)
        goals.value.splice(index, 1)
        
        if(id === editingId.value){
            closeGoalForm()
        }

        if(id === Number(route.params.id)){
            router.push('/goals')
        }

        console.log("刪除目標成功")
    }catch(error){
        console.error("刪除目標失敗", error)

        deleteErrorMessage.value = axios.isAxiosError(error)?
            error.response?.data?.message ||
            "刪除目標失敗" : "發生未知錯誤"
    }finally{
        deletingId.value = null
    }
}
</script>

<template>
    <aside class="goal-sidebar">
        <p v-if="successMessage" class="success-message">
            {{ successMessage }}
        </p>
        <div class="sidebar-header">
            <h2>我的目標</h2>

            <button @click="openGoalForm">
                + 新增目標
            </button>
        </div>

        <Teleport to="body">
            <div
                v-if="showGoalForm"
                class="modal-overlay"
                @click.self="closeGoalForm"
            >
                <div class="modal-content">
                    <h3>{{ editingId === null? "新增目標":"編輯目標"}}</h3>
                    <GoalForm 
                        class="goal-form"
                        v-model.trim.capitalize="goalName"
                        :is-editing="editingId !== null"
                        :is-submitting="isSubmitting"
                        @cancel="closeGoalForm"
                        @submit="addGoal"
                    >
                    </GoalForm>
                    <p v-if="createErrorMessage" class="error-message">
                        {{ createErrorMessage }}
                    </p>
                    <p v-if="updateErrorMessage" class="error-message">
                        {{ updateErrorMessage }}
                    </p>
                    <p v-if="deleteErrorMessage" class="error-message">
                        {{ deleteErrorMessage }}
                    </p>
                </div>
            </div>
        </Teleport>

        <div class="goal-list">
            <div
                v-for="goal in goals"
                :key="goal.id"
                class="goal-item"
                :class="{active:isSelected(goal.id)}"
                @click="selectGoal(goal.id)"
            >
            <span>{{ goal.title }}</span>

            <div class="goal-actions">
                <button
                    @click.stop="editGoal(goal)"
                >
                    編輯
                </button>

                <button
                    :disabled="deletingId === goal.id"
                    @click.stop="deleteGoal(goal.id)"
                >
                    {{ deletingId === goal.id? "刪除中" : "刪除" }}
                </button>
            </div>
        </div>
        </div>
    </aside>
</template>

<style scoped>
    .goal-sidebar{
        width: 280px;
        height: 100%;
        padding: 20px;
        background-color: #f8fafc;
        border-right: 1px solid #e2e8f0;
    }

    .sidebar-header{
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
    }

    .goal-list{
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .goal-item{
        padding: 12px;
        background-color: white;
        border: 1px solid #d4d7db;
        border-radius: 8px;
        cursor: pointer;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .goal-item:hover{
        background-color: #e0f2fe;
    }

    .goal-item.active{
        background-color: #dbeafe;
        border-color: #3b82f6;
        color: #1d4ed8;
        font-weight: bold;
    }

    .goal-form{
        margin-bottom: 16px;
    }

    .modal-overlay{
        position: fixed;
        inset: 0;
        background-color: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
    }

    .modal-content{
        width: 400px;
        max-width: calc(100% - 400px);
        padding: 24px;
        background-color: white;
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    }

    .success-message{
        color:#16a64a;
        background: #dcfce7;
        padding: 10px;
        border-radius: 8px;
    }

    .error-message{
        color:#f0afaf;
        background: #6b0707;
        padding: 10px;
        border-radius: 8px;
    }

    .goal-actions{
        display: flex;
        gap: 6px;
        flex-shrink: 0;
    }

    .goal-item span{
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
</style>