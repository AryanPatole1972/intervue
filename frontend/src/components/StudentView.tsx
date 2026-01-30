import React, { useEffect, useState } from "react";
import { useSocket } from "../hooks/useSocket";
import { usePollTimer } from "../hooks/usePollTimer";
import { ActivePoll, PollResults } from "../types/poll";

interface StudentViewProps {
  onBack(): void;
}

type Phase = "enterName" | "waiting" | "answering" | "results";

const STUDENT_NAME_KEY = "poll_student_name";
const STUDENT_ID_KEY = "poll_student_id";
const ANSWERED_POLLS_KEY = "poll_answered_ids";

function getOrCreateStudentId(): string {
  if (typeof window === "undefined") return "";
  let id = sessionStorage.getItem(STUDENT_ID_KEY);
  if (!id) {
    id = `student_${Math.random().toString(36).slice(2)}`;
    sessionStorage.setItem(STUDENT_ID_KEY, id);
  }
  return id;
}

function getAnsweredPollIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  const raw = sessionStorage.getItem(ANSWERED_POLLS_KEY);
  if (!raw) return new Set();
  try {
    const arr = JSON.parse(raw) as string[];
    return new Set(arr);
  } catch {
    return new Set();
  }
}

function saveAnsweredPollId(id: string) {
  if (typeof window === "undefined") return;
  const set = getAnsweredPollIds();
  set.add(id);
  sessionStorage.setItem(
    ANSWERED_POLLS_KEY,
    JSON.stringify(Array.from(set))
  );
}

export const StudentView: React.FC<StudentViewProps> = ({ onBack }) => {
  const { socket, isConnected, baseUrl } = useSocket();
  const [name, setName] = useState("");
  const [phase, setPhase] = useState<Phase>("enterName");
  const [activePoll, setActivePoll] = useState<ActivePoll | null>(null);
  const [results, setResults] = useState<PollResults | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const studentId = getOrCreateStudentId();

  const { remainingSeconds, isExpired } = usePollTimer(
    activePoll?.durationSeconds ?? null,
    activePoll?.startedAt ?? null
  );

  useEffect(() => {
    // Recover stored name
    if (typeof window !== "undefined") {
      const storedName = sessionStorage.getItem(STUDENT_NAME_KEY);
      if (storedName) {
        setName(storedName);
        setPhase("waiting");
      }
    }
  }, []);

  useEffect(() => {
    // On mount, fetch active poll to recover state
    const loadActivePoll = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/polls/active`);
        if (!res.ok) {
          setActivePoll(null);
          setPhase((prev) => (prev === "enterName" ? "enterName" : "waiting"));
          return;
        }
        const data: ActivePoll = await res.json();
        setActivePoll(data);

        const answered = getAnsweredPollIds().has(data._id);

        if (!data.startedAt) {
          setPhase("waiting");
          return;
        }

        const startMs = new Date(data.startedAt).getTime();
        const elapsed = Math.floor((Date.now() - startMs) / 1000);
        const remaining = data.durationSeconds - elapsed;

        if (remaining <= 0 || answered) {
          // Question already finished or this student answered; show results
          setPhase("results");
          const resResults = await fetch(
            `${baseUrl}/api/polls/${data._id}/results`
          );
          if (resResults.ok) {
            const body: PollResults = await resResults.json();
            setResults(body);
          }
        } else {
          setPhase("answering");
        }
      } catch (err) {
        console.error("Failed to fetch active poll", err);
      }
    };

    loadActivePoll();
  }, [baseUrl]);

  useEffect(() => {
    if (!socket) return;

    const handlePollStarted = (payload: ActivePoll) => {
      setActivePoll(payload);
      setSelectedOptionId(null);
      setResults(null);
      const answered = getAnsweredPollIds().has(payload._id);
      setPhase(answered ? "results" : "answering");
    };

    const handlePollResults = (payload: PollResults) => {
      setResults(payload);
      setPhase("results");
    };

    socket.on("poll:started", handlePollStarted);
    socket.on("poll:results", handlePollResults);

    return () => {
      socket.off("poll:started", handlePollStarted);
      socket.off("poll:results", handlePollResults);
    };
  }, [socket]);

  useEffect(() => {
    if (isExpired && activePoll && !results) {
      // If timer expired but we don't yet have results, fetch them
      const loadResults = async () => {
        try {
          const res = await fetch(
            `${baseUrl}/api/polls/${activePoll._id}/results`
          );
          if (res.ok) {
            const data: PollResults = await res.json();
            setResults(data);
            setPhase("results");
          }
        } catch (err) {
          console.error("Failed to fetch results", err);
        }
      };
      void loadResults();
    }
  }, [isExpired, activePoll, results, baseUrl]);

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    sessionStorage.setItem(STUDENT_NAME_KEY, name.trim());
    setPhase("waiting");
  };

  const handleVoteSubmit = () => {
    if (!socket || !activePoll || !selectedOptionId) return;
    setIsSubmitting(true);
    setError(null);

    socket.emit(
      "student:vote",
      {
        pollId: activePoll._id,
        studentId,
        optionId: selectedOptionId,
      },
      (response: { success: boolean; message?: string }) => {
        setIsSubmitting(false);
        if (!response?.success) {
          setError(response?.message || "Failed to submit vote");
          return;
        }
        saveAnsweredPollId(activePoll._id);
        setPhase("results");
      }
    );
  };

  const renderBody = () => {
    if (phase === "enterName") {
      return (
        <div className="card">
          <h2 className="section-title">Enter your name</h2>
          <form onSubmit={handleNameSubmit}>
            <input
              className="text-input full-width"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <button
              type="submit"
              className="primary-button full-width"
              disabled={!name.trim()}
            >
              Continue
            </button>
          </form>
        </div>
      );
    }

    if (!activePoll) {
      return (
        <div className="card">
          <h2 className="section-title">Waiting for teacher</h2>
          <p className="muted-text">
            As soon as your teacher starts a poll, it will appear here.
          </p>
        </div>
      );
    }

    if (phase === "waiting") {
      return (
        <div className="card">
          <h2 className="section-title">Waiting for question</h2>
          <p className="muted-text">
            Please wait while your teacher prepares the next question.
          </p>
        </div>
      );
    }

    if (phase === "answering" && activePoll) {
      return (
        <div className="card">
          <h2 className="section-title">Question</h2>
          <p className="question-text">{activePoll.question}</p>
          <div className="timer">
            Time left:{" "}
            {remainingSeconds !== null ? `${remainingSeconds}s` : "-"}
          </div>
          {error && <div className="error-banner">{error}</div>}
          <div className="options-list">
            {activePoll.options.map((opt) => (
              <button
                key={opt._id}
                className={`option-button ${
                  selectedOptionId === opt._id ? "selected" : ""
                }`}
                onClick={() => setSelectedOptionId(opt._id)}
                disabled={isSubmitting}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button
            className="primary-button full-width"
            onClick={handleVoteSubmit}
            disabled={!selectedOptionId || isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Submit answer"}
          </button>
        </div>
      );
    }

    if (phase === "results" && results) {
      return (
        <div className="card">
          <h2 className="section-title">Poll results</h2>
          <p className="question-text">{results.question}</p>
          <div className="results-list">
            {results.options.map((opt) => (
              <div key={opt.optionId} className="result-row">
                <div className="result-label">{opt.label}</div>
                <div className="result-bar-container">
                  <div
                    className="result-bar-fill"
                    style={{ width: `${opt.percentage}%` }}
                  />
                </div>
                <div className="result-meta">
                  <span>{opt.count} votes</span>
                  <span>{opt.percentage.toFixed(0)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="screen-container">
      <div className="top-bar">
        <button className="link-button" onClick={onBack}>
          ← Back
        </button>
        <span className="top-bar-status">
          Role: Student{ name ? ` • ${name}` : "" } • Socket:{" "}
          {isConnected ? "Connected" : "Connecting..."}
        </span>
      </div>
      <div className="layout single-column">{renderBody()}</div>
    </div>
  );
};

