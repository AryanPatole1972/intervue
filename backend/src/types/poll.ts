export type PollOptionId = string;

export interface PollOption {
  _id?: PollOptionId;
  label: string;
}

export interface Poll {
  _id?: string;
  question: string;
  options: PollOption[];
  durationSeconds: number;
  createdAt?: Date;
  startedAt?: Date | null;
  endedAt?: Date | null;
  isActive: boolean;
}

export interface Vote {
  _id?: string;
  pollId: string;
  studentId: string;
  optionId: PollOptionId;
  createdAt?: Date;
}

export interface StudentSession {
  _id?: string;
  name: string;
  socketId?: string;
  createdAt?: Date;
}

