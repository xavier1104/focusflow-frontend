<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import type {Goal} from '../types/goal'
import GoalList from './GoalList.vue'
import GoalForm from './GoalForm.vue'
import { getGoals, deleteGoal as deleteGoalApi, createGoal as createGoalApi, updateGoal as updateGoalApi } from '../api/goalApi.ts'
import axios from 'axios'
import type { Milestone } from '../types/milestone.ts'
import MilestoneList from './MilestoneList.vue'
import type { CreateMilestoneRequest } from '../types/milestone.ts'
import {
  getMilestones, createMilestone as createMilestoneApi, 
  updateMilestoneCompleted,
  deleteMilestone as deleteMilestoneApi
} from '../api/milestoneApi.ts'

import MilestoneForm from './MilestoneForm.vue'

const isLoading = ref(true)
const goalName = ref('')
const goals = ref<Goal[]>([])
const editingId = ref<number | null>(null)
const errorMessage = ref('')
const deleteErrorMessage = ref('')
const createErrorMessage = ref('')
const updateErrorMessage = ref('')
const successMessage = ref('')
const isSubmitting = ref(false)
const deletingId = ref<number | null>(null)

const milestones = ref<Milestone[]>([])
const selectedGoalId = ref<number | null>(null)
const isMilestoneSubmitting = ref(false)
const milestoneResetKey = ref(0)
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
let successTimer: ReturnType<typeof setTimeout> | null = null

onMounted(loadGoals)

async function loadGoals(){
  isLoading.value = true
  errorMessage.value = ''

  try{
    console.log("開始取得目標資料")
    

    // await new Promise(ok => setTimeout(ok, 2000))

    goals.value = await getGoals()

    console.log("FocusFlow 首頁已載入")
  }catch(error){
    console.error(error)
    errorMessage.value = "載入目標失敗，請稍後再試"
  }finally{
    isLoading.value = false
  }
}

onUnmounted(()=>{
  if(successTimer !== null){
    clearTimeout(successTimer)
    successTimer = null
  }
})

async function addGoal(){
  if(goalName.value.trim() === ''){
    return
  }

  if (isSubmitting.value){return}
  isSubmitting.value = true

  const name = goalName.value.trim();
  createErrorMessage.value = ''
  updateErrorMessage.value = ''
  successMessage.value = ''

  try{
    if(editingId.value === null){
        const newGoal = await createGoalApi({
          title: name,
          priority:1,
          categoryId:1
        })
  
        goals.value.push(newGoal)
        goalName.value = ''
        showSuccess("新增目標成功")
        console.log("新增目標成功:", newGoal)

    }
    else {
      const index = goals.value.findIndex(goal => goal.id === editingId.value)
      if(index === -1){return}
  
      const goal = goals.value[index]
        const updatedGoal = await updateGoalApi(goal.id, {
          title:name,
          priority:goal.priority,
          categoryId:goal.categoryId
        })
  
        goals.value[index] = updatedGoal
        editingId.value = null
        goalName.value = ''
        showSuccess("更新目標成功")
        console.log("更新目標成功", updatedGoal)
      }
  }catch(error){
    console.error("目標操作失敗:", error)
    
    const message = axios.isAxiosError(error)? error.response?.data?.message || '操作失敗，請稍後再試' : '發生未知錯誤'
    if(editingId.value === null){
      createErrorMessage.value = message
    }
    else{
      updateErrorMessage.value = message
    }
  }finally{
    isSubmitting.value = false
  }

}

async function deleteGoal(id:number){
  if(deletingId.value !== null){return}
  
  deleteErrorMessage.value = ''
  successMessage.value = ''
  const index = goals.value.findIndex(goal => goal.id === id)
  if(index === -1){
    return
  }

  if(editingId.value === id){
    cancelEdit()
  }

  deletingId.value = id
  
  try{
    await deleteGoalApi(id)
    goals.value.splice(index, 1)
    showSuccess("刪除目標成功")
    console.log("刪除目標成功:", id)
  }catch(error){
    console.error("刪除目標失敗:", error)

    deleteErrorMessage.value = axios.isAxiosError(error)? error.response?.data?.message || '刪除目標失敗，請稍後再試' : "發生未知錯誤"

  }finally{
    deletingId.value = null
  }
}

function editGoal(targetGoal:Goal){
  const index = goals.value.findIndex(goal => goal.id === targetGoal.id)
  if(index === -1){
    return
  }

  editingId.value = targetGoal.id
  goalName.value = targetGoal.title
}

function cancelEdit(){
  editingId.value = null;
  goalName.value = ''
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

async function loadMilestones(goalId:number){
  try{
    milestones.value = await getMilestones(goalId)
    selectedGoalId.value = goalId
  }catch(error){
    console.log("取得里程碑失敗", error)
  }
}

async function addMilestone(data:CreateMilestoneRequest){
  if(isMilestoneSubmitting.value){return}
  
  if(selectedGoalId.value === null){
    return
  }

  isMilestoneSubmitting.value = true
  try{
    await createMilestoneApi(selectedGoalId.value, data)
    
    await loadMilestones(selectedGoalId.value)
    milestoneResetKey.value++
    console.log("新增里程碑成功")
  }catch(error){
    console.error("新增里程碑失敗", error)
  }finally{
    isMilestoneSubmitting.value = false
  }
}

async function toggleMilestoneCompleted(
  milestoneId:number,
  completed:boolean
){
  if(selectedGoalId.value === null){
    return
  }

  try{
    await updateMilestoneCompleted(selectedGoalId.value, milestoneId, {
      completed
    })

    await loadMilestones(selectedGoalId.value)
    console.log("更新里程碑完成狀態成功")
  }catch(error){
    console.error("更新里程碑完成狀態失敗", error)
  }
}

async function removeMilestone(
  milestoneId:number
){
  if(selectedGoalId.value === null){return}

  try{
    await deleteMilestoneApi(selectedGoalId.value, milestoneId)
    await loadMilestones(selectedGoalId.value)
    console.log("刪除里程碑成功")
  }catch(error){
    console.error("刪除里程碑失敗", error)
  }
}
</script>

<template>
    <main>
        <h1>Focus Flow 儀表板</h1>
        <p>歡迎回來!持續累積你的努力</p>
        <p v-if="isLoading">
            正在載入目標資料...
        </p>
        <p v-else-if="errorMessage">
            {{ errorMessage }}
            <button @click="loadGoals">
            重新載入
            </button>
        </p>
        <template v-else>
            <GoalForm
            v-model.trim.capitalize="goalName"
            :is-editing="editingId !== null"
            :is-submitting="isSubmitting"
            @submit="addGoal"
            @cancel="cancelEdit"
            />
            <p>目前輸入:{{goalName}}</p>
            <p v-if="deleteErrorMessage">
            {{ deleteErrorMessage }}
            </p>
            <p v-if="createErrorMessage">
            {{ createErrorMessage }}
            </p>
            <p v-if="updateErrorMessage">
            {{ updateErrorMessage }}
            </p>
            <p v-if="successMessage" class="success-message">
            {{ successMessage }}
            </p>
            <GoalList 
            :goals="goals"
            :deleting-id="deletingId"
            @delete="deleteGoal"
            @edit="editGoal"
            @select="loadMilestones"
            />
            <section v-if="selectedGoalId !== null && totalMilestoneCount > 0">
            <h3>目標完成進度</h3>
            
            <div class="progress-container">
                <div
                class="progress-fill"
                :style="{width:`${milestoneProgress}%`}"
                ></div>
            </div>

            <p>{{ milestoneProgress }}%</p>
            
            </section>
            <p v-if="milestones.length === 0">
            目前還沒有里程碑，快來新增第一個吧
            </p>
            <div v-else>
            <p>
                已完成{{ completedCount }} / {{ totalMilestoneCount }} 里程碑
            </p>

            <p>
                尚有{{ totalMilestoneCount - completedCount }} 個待完成
            </p>
            </div>
            <MilestoneList
            v-if="selectedGoalId !== null"
            :milestones="milestones"
            @toggle-completed="toggleMilestoneCompleted"
            @delete="removeMilestone"
            >
            </MilestoneList>
            
            <MilestoneForm
            v-if="selectedGoalId !== null"
            :is-submitting="isMilestoneSubmitting"
            :reset-key="milestoneResetKey"
            @submit="addMilestone"
            >
            </MilestoneForm>
        </template>
    </main>
</template>

<style scoped>
.success-message{
  color:#16a64a;
  background: #dcfce7;
  padding: 10px;
  border-radius: 8px;
}

.progress-container{
  width: 100%;
  height: 16px;
  background-color: #e5e7eb;
  border-radius: 10px;
  overflow: hidden
}

.progress-fill{
  height: 100%;
  background-color: #22c55e;
  border-radius: 10px;
  transition: width 0.3s ease;
}
</style>