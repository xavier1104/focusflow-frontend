import type { ApiResponse } from '../types/api'
import http from './http'
import type {Goal} from '../types/goal'

export async function getGoals():Promise<Goal[]> {
    console.log('API 請求網址：', http.defaults.baseURL)
    const response = await http.get<ApiResponse<Goal[]>>('/goals')

    console.log('實際請求網址：', response.config.url)
    console.log('完整請求網址：', response.config.baseURL)

    console.log('請求資料:', response.data)
    
    return response.data.data
}