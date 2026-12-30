import type { ApiResponse } from '../types/api'
import http from './http'
import type {Goal, CreateGoalRequest, UpdateGoalRequest} from '../types/goal'

export async function getGoals():Promise<Goal[]> {
    console.log('API 請求網址：', http.defaults.baseURL)
    const response = await http.get<ApiResponse<Goal[]>>('/goals')

    console.log('實際請求網址：', response.config.url)
    console.log('完整請求網址：', response.config.baseURL)

    console.log('請求資料:', response.data)
    
    return response.data.data
}

export async function getGoal(id:number):Promise<Goal>{
    const response = await http.get<ApiResponse<Goal>>(`/goals/${id}`)
    return response.data.data
}

export async function deleteGoal(id:number):Promise<void>{
    await http.delete(`/goals/${id}`)
}

export async function createGoal(
    data: CreateGoalRequest
):Promise<Goal>{
    const response = await http.post<ApiResponse<Goal>>('/goals', data)
    return response.data.data
}

export async function updateGoal(
    id:number,
    data:UpdateGoalRequest
):Promise<Goal>{
    const response = await http.put<ApiResponse<Goal>>(`/goals/${id}`, data)
    return response.data.data
}