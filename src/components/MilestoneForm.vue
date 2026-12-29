<script setup lang="ts">
import {ref, watch} from 'vue'
import type{CreateMilestoneRequest} from '../types/milestone'

const title = ref('')
const weight = ref(30)

const props = defineProps<{
    isSubmitting: boolean
    resetKey: number
}>()

const emit = defineEmits<{
    submit:[data:CreateMilestoneRequest]
}>()

watch(() => props.resetKey, ()=>{
    title.value = ''
    weight.value = 30
})

function submitForm(){
    emit('submit', {
        title:title.value,
        weight:weight.value
    })
}

</script>

<template>
    <section>
        <h3>
            新增里程碑
        </h3>

        <div>
            <label>里程碑名稱</label>
            <input
                v-model="title"
                placeholder="例如：學會vue語法"
            />
        </div>

        <div>
            <label>權重</label>
            <input
                v-model.number="weight"
                type="number"
                min="1"
                max="100"
            />
        </div>

        <button
            :disabled="isSubmitting"
            @click="submitForm"
            >
            新增里程碑
        </button>
    </section>
</template>