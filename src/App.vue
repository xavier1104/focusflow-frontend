<script setup lang="ts">
import { isLoggedIn } from './router';
import {useRoute, useRouter} from 'vue-router';

const route = useRoute()
const router = useRouter()

function toggleLogin(){
  isLoggedIn.value = !isLoggedIn.value

  if(isLoggedIn.value){
    const redirect = route.query.redirect
    if(typeof redirect === 'string'){
      router.replace(redirect)
    }
  }
}
</script>

<template>
  <nav>
    <RouterLink to="/dashboard">儀表板</RouterLink>
    
    <RouterLink to="/goals">目標管理</RouterLink>
  </nav>
  <button
    @click="toggleLogin"
  >
    {{ isLoggedIn? '登出' : '登入' }}
  </button>
  <RouterView></RouterView>
</template>

<style scoped>
nav{
  display: flex;
  gap: 20px;
  padding: 16px;
}

nav a{
  text-decoration: none;
  color: #666;
}

nav a.router-link-active{
  color: #2563eb;
  font-weight: bold;
}
</style>