<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type {Goal} from '../types/goal'
import GoalList from './GoalList.vue'
import GoalForm from './GoalForm.vue'
import { getGoals } from '../api/goalApi.ts'

const isLoading = ref(true)
const goalName = ref('')
const goals = ref<Goal[]>([])
const editingId = ref<number | null>(null)
const errorMessage = ref('')

let nextId = 4;

onMounted(loadGoals)

async function loadGoals(){
  isLoading.value = true
  errorMessage.value = ''

  try{
    console.log("開始取得目標資料")
    

    // await new Promise(ok => setTimeout(ok, 2000))

    goals.value = await getGoals()

    isLoading.value = false
    console.log("FocusFlow 首頁已載入")
  }catch(error){
    console.log(error)
    errorMessage.value = "載入目標失敗，請稍後再試"
  }finally{
    isLoading.value = false
  }
}

function addGoal(){
  if(goalName.value.trim() === ''){
    return
  }
  const name = goalName.value.trim();

  if(editingId.value === null){
    goals.value.push({
      id:nextId,
      title:name
    })
    nextId++
  }
  else {
    const index = goals.value.findIndex(goal => goal.id === editingId.value)
    if(index === -1){ return }
    goals.value[index].title = name
    editingId.value = null
  }

  goalName.value = ''
}

function deleteGoal(id:number){
  const index = goals.value.findIndex(goal => goal.id === id)
  if(index === -1){
    return
  }

  if(editingId.value === id){
    cancelEdit()
  }

  goals.value.splice(index, 1)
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
    <GoalList 
      :goals="goals"
      @delete="deleteGoal"
      @edit="editGoal"
      />
  </template>
</template>
