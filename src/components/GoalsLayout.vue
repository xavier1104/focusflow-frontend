<script setup lang="ts">
import GoalSidebar from './GoalSidebar.vue';
</script>

<template>
    <div class="goals-layout">
        <GoalSidebar/>

        <main class="main-content">
            <RouterView></RouterView>
        </main>
    </div>
</template>

<style scoped>
    .goals-layout{
        display: flex;
        min-height: 80vh;
    }

    .main-content{
        flex:1;
        min-width: 0;
        padding: 24px;
    }
</style>