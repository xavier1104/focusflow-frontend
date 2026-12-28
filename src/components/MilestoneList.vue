<script setup lang="ts">
import type { Milestone } from '../types/milestone';

defineProps<{
    milestones:Milestone[]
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
                {{ milestone.title }}
                (權重:{{ milestone.weight }}%)
            </li>
        </ul>
    </section>
</template>