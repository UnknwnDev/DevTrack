export type SessionStatus = "idle" | "active" | "completed";

export interface ActivityLogRequest {
  goal_id?: number | string | null;
  start_time: string;
  end_time: string;
}

export interface ActivityLogResponse {
  message: string;
  id: number | string;
}

export interface ActiveSessionState {
  goalId?: number | string | null;
  startTime: string;
  pausedAt?: string | null;
  accumulatedPausedMs?: number;
  status: SessionStatus;
}
