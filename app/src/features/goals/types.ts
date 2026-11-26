export interface GoalRecord {
  id: number | string;
  proj_id?: number | string | null;
  title?: string;
  completed?: boolean;
}

export interface GoalCreatePayload {
  proj_id: number | string;
  title: string;
}

export interface GoalsListResponse {
  message?: string;
  goals?: GoalRecord[];
}

export interface GoalMutationResponse {
  title: string;
  completed: boolean;
}
