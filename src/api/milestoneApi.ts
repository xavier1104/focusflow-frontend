import type { ApiResponse } from "../types/api";
import type { CreateMilestoneRequest, Milestone, UpdateMilestoneCompletedRequest } from "../types/milestone";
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

export async function updateMilestoneCompleted(
    goalId:number,
    milestoneId:number,
    data:UpdateMilestoneCompletedRequest
):Promise<Milestone>{
    const response = await http.patch<ApiResponse<Milestone>>(`/goals/${goalId}/milestones/${milestoneId}/completed`, data)

    return response.data.data
}

export async function deleteMilestone(
    goalId:number,
    milestoneId:number
):Promise<void>{
    await http.delete(`/goals/${goalId}/milestones/${milestoneId}`)
}