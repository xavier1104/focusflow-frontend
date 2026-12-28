import type { ApiResponse } from "../types/api";
import type { CreateMilestoneRequest, Milestone } from "../types/milestone";
import http from "./http";

export async function getMilestones(goalId:number):Promise<Milestone[]>{
    const response = await http.get<ApiResponse<Milestone[]>>(`/goals/${goalId}/milestones`)

    return response.data.data
}

export async function createMilestone(
    goalId:number,
    data:CreateMilestoneRequest
):Promise<Milestone>{
    const response = await http.post<ApiResponse<Milestone>>(`/goals/${goalId}/milestones`, data)
    
    return response.data.data
}