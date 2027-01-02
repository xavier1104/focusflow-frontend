<script setup lang="ts">
import type { Goal } from '../types/goal';


defineProps<{
    goal:Goal
}>()
</script>

<template>
    <section>
        <p>目標名稱:{{goal.title}}</p>
        <p>優先級:{{ goal.priority }}</p>
        <p>分類:{{ goal.categoryName }}</p>
    </section>
</template>