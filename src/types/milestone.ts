export interface Milestone{
    id:number
    goalId:number
    title:string
    weight:number
    completed:boolean
    createdAt:string
}

export interface CreateMilestoneRequest{
    title:string
    weight:number
}

export interface UpdateMilestoneCompletedRequest{
    completed:boolean
}