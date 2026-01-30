import { Request, Response } from "express";
import { PollService } from "../services/PollService";

const pollService = new PollService();

export class PollController {
  async createPoll(req: Request, res: Response) {
    try {
      const { question, options, durationSeconds } = req.body;
      const poll = await pollService.createPoll({
        question,
        options,
        durationSeconds,
      });
      res.status(201).json(poll);
    } catch (err) {
      console.error("Failed to create poll", err);
      res.status(500).json({ message: "Failed to create poll" });
    }
  }

  async getActivePoll(req: Request, res: Response) {
    try {
      const poll = await pollService.getActivePoll();
      if (!poll) {
        res.status(404).json({ message: "No active poll" });
        return;
      }
      res.json(poll);
    } catch (err) {
      console.error("Failed to get active poll", err);
      res.status(500).json({ message: "Failed to get active poll" });
    }
  }

  async getPollResults(req: Request, res: Response) {
    try {
      const { pollId } = req.params;
      const results = await pollService.getPollResults(pollId);
      if (!results) {
        res.status(404).json({ message: "Poll not found" });
        return;
      }
      res.json(results);
    } catch (err) {
      console.error("Failed to get poll results", err);
      res.status(500).json({ message: "Failed to get poll results" });
    }
  }

  async listPollHistory(req: Request, res: Response) {
    try {
      const polls = await pollService.listPollHistory();
      res.json(polls);
    } catch (err) {
      console.error("Failed to list polls", err);
      res.status(500).json({ message: "Failed to list polls" });
    }
  }
}

export const pollController = new PollController();

