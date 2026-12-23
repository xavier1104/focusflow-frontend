<script setup lang="ts">
import type {Goal} from '../types/goal'

defineProps<{
    goal:Goal
}>()

const emit = defineEmits<{
    delete:[id:number]
    edit:[goal:Goal]
}>()

</script>

<template>
    <li>
        {{ goal.title }}
        <button @click="emit('delete', goal.id)">
            刪除
        </button>
        <button @click="emit('edit', goal)">
            編輯
        </button>
    </li>
</template>