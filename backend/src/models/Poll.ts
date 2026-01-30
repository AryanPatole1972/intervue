import mongoose, { Schema, Document } from "mongoose";

export interface IPollOption {
  _id: mongoose.Types.ObjectId;
  label: string;
}

export interface IPoll extends Document {
  question: string;
  options: IPollOption[];
  durationSeconds: number;
  createdAt: Date;
  startedAt: Date | null;
  endedAt: Date | null;
  isActive: boolean;
}

const PollOptionSchema = new Schema<IPollOption>({
  label: { type: String, required: true },
});

const PollSchema = new Schema<IPoll>({
  question: { type: String, required: true },
  options: { type: [PollOptionSchema], required: true },
  durationSeconds: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
  startedAt: { type: Date, default: null },
  endedAt: { type: Date, default: null },
  isActive: { type: Boolean, default: true },
});

export const PollModel = mongoose.model<IPoll>("Poll", PollSchema);

