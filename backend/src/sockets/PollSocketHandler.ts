import { Server, Socket } from "socket.io";
import { PollService } from "../services/PollService";

const pollService = new PollService();

export function registerPollSocketHandlers(io: Server) {
  io.on("connection", (socket: Socket) => {
    console.log("Client connected", socket.id);

    socket.on("teacher:createPoll", async (payload, callback) => {
      try {
        const poll = await pollService.createPoll(payload);
        io.emit("poll:started", {
          pollId: poll._id,
          question: poll.question,
          options: poll.options,
          durationSeconds: poll.durationSeconds,
          startedAt: poll.startedAt,
        });
        callback?.({ success: true, pollId: poll._id });
      } catch (error) {
        console.error("teacher:createPoll error", error);
        callback?.({ success: false, message: "Failed to create poll" });
      }
    });

    socket.on(
      "student:vote",
      async (
        payload: { pollId: string; studentId: string; optionId: string },
        callback
      ) => {
        try {
          await pollService.castVote(payload);
          const results = await pollService.getPollResults(payload.pollId);
          if (results) {
            io.emit("poll:results", results);
          }
          callback?.({ success: true });
        } catch (error) {
          console.error("student:vote error", error);
          callback?.({
            success: false,
            message: (error as Error).message || "Failed to submit vote",
          });
        }
      }
    );

    socket.on("disconnect", () => {
      console.log("Client disconnected", socket.id);
    });
  });
}

