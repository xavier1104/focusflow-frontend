<script setup lang="ts">
import type {Goal} from '../types/goal'

defineProps<{
    goal:Goal
    deletingId:number | null
}>()

const emit = defineEmits<{
    delete:[id:number]
    edit:[goal:Goal]
}>()

</script>

<template>
    <li>
        <h3>{{ goal.title }}</h3>
        <p>分類:{{ goal.categoryName }}</p>
        <p>優先級:{{goal.priority}}</p>

        <button 
            :disabled="deletingId === goal.id"
            @click="emit('delete', goal.id)">
            {{ deletingId === goal.id? "刪除中..." : "刪除" }}
        </button>
        <button @click="emit('edit', goal)">
            編輯
        </button>
    </li>
</template>