import type { ApiResponse } from "./api"

export interface Goal{
    id:number
    title:string
    priority:number
    categoryId:number
    categoryName:string
}

export type GoalResponse = ApiResponse<Goal[]>

export interface CreateGoalRequest{
    title:string
    priority:number
    categoryId:number
}

export interface UpdateGoalRequest{
    title:string
    priority:number
    categoryId:number
}
