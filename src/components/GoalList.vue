<script setup lang="ts">
import type {Goal} from '../types/goal'
import GoalItem from './GoalItem.vue';

defineProps<{
    goals:Goal[]
    deletingId:number | null
}>()

const emit = defineEmits<{
    delete:[id:number]
    edit:[goal:Goal]
    select:[id:number]
}>()
</script>

<template>
    <section>
        <h2>全部目標</h2>
        <p v-if="goals.length === 0">
            目前還沒有目標
        </p>

        <ol v-else>
            <GoalItem 
                v-for="goal in goals"
                :key="goal.id"
                :goal="goal"
                :deleting-id="deletingId"
                @delete="emit('delete', $event)"
                @edit="emit('edit', $event)"
                @select="emit('select', $event)"
            />
        </ol>
    </section>
</template>