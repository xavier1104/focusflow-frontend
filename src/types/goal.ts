import type { ApiResponse } from "./api"

export interface Goal{
    id:number
    title:string
}

export type GoalResponse = ApiResponse<Goal[]>