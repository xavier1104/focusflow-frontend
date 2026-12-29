<script setup lang="ts">
import type { Milestone } from '../types/milestone';

defineProps<{
    milestones:Milestone[]
}>()

const emit = defineEmits<{
    toggleCompleted:[
        milestoneId:number,
        completed:boolean
    ]
    delete:[milestoneId:number]
}>()
</script>

<template>
    <section>
        <h3>目標里程碑</h3>
        
        <p v-if="milestones.length === 0">
            目前還沒有里程碑
        </p>
        <ul v-else>
            <li
                v-for="milestone in milestones"
                :key="milestone.id"
            >
                <label>
                    <input
                        type="checkbox"
                        :checked="milestone.completed"
                        @change="emit(
                            'toggleCompleted',
                            milestone.id,
                            !milestone.completed
                        )"
                    />
                    {{ milestone.title }}
                    (權重:{{ milestone.weight }}%)
                </label>
                <button
                    @click="emit('delete', milestone.id)"
                >
                    刪除
                </button>
            </li>
        </ul>
    </section>
</template>