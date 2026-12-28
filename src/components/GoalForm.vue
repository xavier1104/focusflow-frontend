<script setup lang="ts">
const props = defineProps<{
    modelValue:string
    isEditing:boolean
    isSubmitting:boolean
    modelModifiers?:{
        trim?:boolean
        capitalize?:boolean
    }
}>()

const emit = defineEmits<{
    'update:modelValue':[value:string]
    submit:[]
    cancel:[]
}>()

function updateValue(event: Event){
    const target = event.target as HTMLInputElement
    let value = target.value

    if(props.modelModifiers?.trim){
        value = value.trim()
    }

    if(props.modelModifiers?.capitalize){
        value = value.charAt(0).toUpperCase() + value.slice(1)
    }

    emit('update:modelValue', value)
}

</script>

<template>
    <div>
        <input
            :value="modelValue"
            placeholder="請輸入目標"
            @input="updateValue"
        />
        
        <button 
            :disabled="isSubmitting"    
            @click="emit('submit')"
        >
            {{ isSubmitting? "處理中..." : (isEditing? "儲存修改" : "加入目標") }}
        </button>
        <button v-if="isEditing" 
            :disabled="isSubmitting"
            @click="emit('cancel')"
        >
            取消
        </button>
    </div>
</template>