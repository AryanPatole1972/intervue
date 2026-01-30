export interface PollOption {
  _id: string;
  label: string;
}

export interface ActivePoll {
  _id: string;
  question: string;
  options: PollOption[];
  durationSeconds: number;
  startedAt: string | null;
  endedAt?: string | null;
  isActive: boolean;
  createdAt?: string;
}

export interface PollOptionResult {
  optionId: string;
  label: string;
  count: number;
  percentage: number;
}

export interface PollResults {
  pollId: string;
  question: string;
  durationSeconds: number;
  startedAt: string;
  endedAt: string | null;
  options: PollOptionResult[];
  totalVotes: number;
}

