<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type {Goal} from '../types/goal'
import GoalList from './GoalList.vue'
import GoalForm from './GoalForm.vue'
import { getGoals, deleteGoal as deleteGoalApi, createGoal as createGoalApi, updateGoal as updateGoalApi } from '../api/goalApi.ts'
import axios from 'axios'

const isLoading = ref(true)
const goalName = ref('')
const goals = ref<Goal[]>([])
const editingId = ref<number | null>(null)
const errorMessage = ref('')
const deleteErrorMessage = ref('')
const createErrorMessage = ref('')
const updateErrorMessage = ref('')
const successMessage = ref('')

let nextId = 100;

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

async function addGoal(){
  if(goalName.value.trim() === ''){
    return
  }
  const name = goalName.value.trim();
  createErrorMessage.value = ''
  updateErrorMessage.value = ''
  successMessage.value = ''

  if(editingId.value === null){
    try{
      const newGoal = await createGoalApi({
        title: name,
        priority:1,
        categoryId:1
      })

      goals.value.push(newGoal)
      goalName.value = ''
      successMessage.value = "新增目標成功" 
      setTimeout(() => {
        successMessage.value = ''
      }, 3000);
      console.log("新增目標成功:", newGoal)
    }catch(error){
      console.error("新增目標失敗:", error)
      if(axios.isAxiosError(error)){
        createErrorMessage.value = error.response?.data?.message || "新增目標失敗，請稍後再試"
      }
      else{
        createErrorMessage.value = "發生未知錯誤"
      }
    }
  }
  else {
    const index = goals.value.findIndex(goal => goal.id === editingId.value)
    if(index === -1){return}

    const goal = goals.value[index]
    if(goal === null){ return }
      try{
      
      const updatedGoal = await updateGoalApi(goal.id, {
        title:name,
        priority:goal.priority,
        categoryId:goal.categoryId
      })

      goals.value[index] = updatedGoal
      editingId.value = null
      goalName.value = ''
      successMessage.value = "更新目標成功"
      setTimeout(() => {
        successMessage.value = ''
      }, 3000);
      console.log("更新目標成功", updatedGoal)
    }catch(error){
      console.error("更新目標失敗", error)
      if(axios.isAxiosError(error)){
        updateErrorMessage.value = error.response?.data?.message || "更新目標失敗，請稍後再試"
      }
      else{
        updateErrorMessage.value = "未知的錯誤"
      }
    }
  }

}

async function deleteGoal(id:number){
  deleteErrorMessage.value = ''
  const index = goals.value.findIndex(goal => goal.id === id)
  if(index === -1){
    return
  }

  if(editingId.value === id){
    cancelEdit()
  }

  try{
    await deleteGoalApi(id)
    goals.value.splice(index, 1)
    console.log("刪除目標成功:", id)
  }catch(error){
    console.error("刪除目標失敗:", error)
    deleteErrorMessage.value = "刪除目標失敗，請稍後再試"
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
</script>

<template>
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
      @delete="deleteGoal"
      @edit="editGoal"
      />
  </template>
</template>

<style scoped>
.success-message{
  color:#16a64a;
  background: #dcfce7;
  padding: 10px;
  border-radius: 8px;
}
</style>