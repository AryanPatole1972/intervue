import { PollModel, IPoll } from "../models/Poll";
import { VoteModel } from "../models/Vote";
import mongoose from "mongoose";

export class PollService {
  async createPoll(payload: {
    question: string;
    options: string[];
    durationSeconds: number;
  }): Promise<IPoll> {
    const poll = await PollModel.create({
      question: payload.question,
      options: payload.options.map((label) => ({ label })),
      durationSeconds: payload.durationSeconds,
      startedAt: new Date(),
      isActive: true,
    });
    return poll;
  }

  async getActivePoll(): Promise<IPoll | null> {
    return PollModel.findOne({ isActive: true }).exec();
  }

  async closePoll(pollId: string): Promise<IPoll | null> {
    return PollModel.findByIdAndUpdate(
      pollId,
      { isActive: false, endedAt: new Date() },
      { new: true }
    ).exec();
  }

  async getPollResults(pollId: string) {
    const poll = await PollModel.findById(pollId).lean();
    if (!poll) return null;

    const votes = await VoteModel.aggregate([
      { $match: { pollId: new mongoose.Types.ObjectId(pollId) } },
      { $group: { _id: "$optionId", count: { $sum: 1 } } },
    ]);

    const totalVotes = votes.reduce((sum, v) => sum + v.count, 0) || 1;

    const optionResults = poll.options.map((opt) => {
      const vote = votes.find(
        (v) => String(v._id) === String(opt._id as mongoose.Types.ObjectId)
      );
      const count = vote ? vote.count : 0;
      return {
        optionId: opt._id?.toString(),
        label: opt.label,
        count,
        percentage: (count / totalVotes) * 100,
      };
    });

    return {
      pollId: poll._id?.toString(),
      question: poll.question,
      durationSeconds: poll.durationSeconds,
      startedAt: poll.startedAt,
      endedAt: poll.endedAt,
      options: optionResults,
      totalVotes,
    };
  }

  async castVote(params: {
    pollId: string;
    studentId: string;
    optionId: string;
  }) {
    const poll = await PollModel.findById(params.pollId).exec();
    if (!poll || !poll.isActive) {
      throw new Error("Poll is not active");
    }

    const now = Date.now();
    const startedAt = poll.startedAt ? poll.startedAt.getTime() : now;
    const expiresAt = startedAt + poll.durationSeconds * 1000;
    if (now > expiresAt) {
      throw new Error("Poll has expired");
    }

    const vote = await VoteModel.create({
      pollId: poll._id,
      studentId: params.studentId,
      optionId: new mongoose.Types.ObjectId(params.optionId),
    });

    return vote;
  }

  async listPollHistory(limit = 20) {
    const polls = await PollModel.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();
    return polls;
  }
}

