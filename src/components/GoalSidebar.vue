<script setup lang="ts">
import { onMounted, ref } from 'vue';
import type { Goal } from '../types/goal';
import { getGoals as getGoalsApi } from '../api/goalApi';
import { useRoute, useRouter } from 'vue-router';
import GoalForm from './GoalForm.vue';

const goalName = ref('')
const goals = ref<Goal[]>([])
onMounted(async () => {
    goals.value = await getGoalsApi();
})

const router = useRouter()
const route = useRoute()

function selectGoal(goalId:number){
    router.push(`/goals/${goalId}`)
}

function isSelected(goalId:number){
    return Number(route.params.id) === goalId
}

const showGoalForm = ref(false)
function openGoalForm(){
    showGoalForm.value = true
}

function closeGoalForm(){
    showGoalForm.value = false
    goalName.value = ''
}

</script>

<template>
    <aside class="goal-sidebar">
        <div class="sidebar-header">
            <h2>我的目標</h2>

            <button @click="openGoalForm">
                + 新增目標
            </button>
        </div>

        <Teleport to="body">
            <div
                v-if="showGoalForm"
                class="modal-overlay"
                @click.self="closeGoalForm"
            >
                <div class="modal-content">
                    <h3>新增目標</h3>
                    <GoalForm class="goal-form"
                        v-model.trim.capitalize="goalName"
                        :is-editing="showGoalForm"
                        :is-submitting="false"
                        @cancel="closeGoalForm"
                    >
                    </GoalForm>
                </div>
            </div>
        </Teleport>

        <div class="goal-list">
            <div
                v-for="goal in goals"
                :key="goal.id"
                class="goal-item"
                :class="{active:isSelected(goal.id)}"
                @click="selectGoal(goal.id)"
            >
            {{ goal.title }}
        </div>
        </div>
    </aside>
</template>

<style scoped>
    .goal-sidebar{
        width: 280px;
        height: 100%;
        padding: 20px;
        background-color: #f8fafc;
        border-right: 1px solid #e2e8f0;
    }

    .sidebar-header{
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
    }

    .goal-list{
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .goal-item{
        padding: 12px;
        background-color: white;
        border: 1px solid #d4d7db;
        border-radius: 8px;
        cursor: pointer;
    }

    .goal-item:hover{
        background-color: #e0f2fe;
    }

    .goal-item.active{
        background-color: #dbeafe;
        border-color: #3b82f6;
        color: #1d4ed8;
        font-weight: bold;
    }

    .goal-form{
        margin-bottom: 16px;
    }

    .modal-overlay{
        position: fixed;
        inset: 0;
        background-color: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
    }

    .modal-content{
        width: 400px;
        max-width: calc(100% - 400px);
        padding: 24px;
        background-color: white;
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    }
</style>