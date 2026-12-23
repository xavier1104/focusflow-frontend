<script setup lang="ts">
import { ref } from 'vue'
import type {Goal} from '../types/goal'
import GoalList from './GoalList.vue'
import GoalForm from './GoalForm.vue'

const goalName = ref('')
const goals = ref<Goal[]>([])
const editingId = ref<number | null>(null)
let nextId = 1;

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
