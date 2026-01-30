import React, { useEffect, useMemo, useState } from "react";
import { useSocket } from "../hooks/useSocket";
import { usePollTimer } from "../hooks/usePollTimer";
import { ActivePoll, PollResults } from "../types/poll";

interface TeacherViewProps {
  onBack(): void;
}

const INITIAL_OPTION_COUNT = 4;

export const TeacherView: React.FC<TeacherViewProps> = ({ onBack }) => {
  const { socket, isConnected, baseUrl } = useSocket();
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState<string[]>(
    Array(INITIAL_OPTION_COUNT).fill("")
  );
  const [duration, setDuration] = useState(60);
  const [activePoll, setActivePoll] = useState<ActivePoll | null>(null);
  const [results, setResults] = useState<PollResults | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ActivePoll[]>([]);

  const { remainingSeconds, isExpired } = usePollTimer(
    activePoll?.durationSeconds ?? null,
    activePoll?.startedAt ?? null
  );

  const canCreatePoll = useMemo(() => {
    if (!question.trim()) return false;
    const filledOptions = options.filter((o) => o.trim().length > 0);
    return filledOptions.length >= 2 && duration > 0 && !activePoll;
  }, [question, options, duration, activePoll]);

  useEffect(() => {
    // Fetch active poll for state recovery
    const loadActivePoll = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/polls/active`);
        if (res.ok) {
          const data: ActivePoll = await res.json();
          setActivePoll(data);
        }
      } catch (err) {
        console.error("Failed to fetch active poll", err);
      }
    };

    // Fetch poll history
    const loadHistory = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/polls`);
        if (res.ok) {
          const data: ActivePoll[] = await res.json();
          setHistory(data);
        }
      } catch (err) {
        console.error("Failed to fetch poll history", err);
      }
    };

    loadActivePoll();
    loadHistory();
  }, [baseUrl]);

  useEffect(() => {
    if (!socket) return;

    const handlePollStarted = (payload: ActivePoll) => {
      setActivePoll(payload);
      setResults(null);
      setError(null);
    };

    const handlePollResults = (payload: PollResults) => {
      setResults(payload);
      setActivePoll((prev) =>
        prev ? { ...prev, endedAt: payload.endedAt, isActive: false } : prev
      );
    };

    socket.on("poll:started", handlePollStarted);
    socket.on("poll:results", handlePollResults);

    return () => {
      socket.off("poll:started", handlePollStarted);
      socket.off("poll:results", handlePollResults);
    };
  }, [socket]);

  useEffect(() => {
    // When timer expires and we have an active poll but no results yet,
    // fetch final results from server.
    const maybeFetchResults = async () => {
      if (!activePoll || !isExpired || results) return;
      try {
        const res = await fetch(
          `${baseUrl}/api/polls/${activePoll._id}/results`
        );
        if (res.ok) {
          const data: PollResults = await res.json();
          setResults(data);
        }
      } catch (err) {
        console.error("Failed to fetch results", err);
      }
    };
    void maybeFetchResults();
  }, [activePoll, isExpired, results, baseUrl]);

  const handleOptionChange = (index: number, value: string) => {
    const next = [...options];
    next[index] = value;
    setOptions(next);
  };

  const handleCreatePoll = () => {
    if (!socket || !canCreatePoll) return;
    setIsSubmitting(true);
    setError(null);
    const trimmedOptions = options
      .map((o) => o.trim())
      .filter((o) => o.length > 0);

    socket.emit(
      "teacher:createPoll",
      {
        question: question.trim(),
        options: trimmedOptions,
        durationSeconds: duration,
      },
      (response: { success: boolean; message?: string }) => {
        setIsSubmitting(false);
        if (!response?.success) {
          setError(response?.message || "Failed to create poll");
        } else {
          setQuestion("");
          setOptions(Array(INITIAL_OPTION_COUNT).fill(""));
        }
      }
    );
  };

  const handleViewHistoryResults = async (pollId: string) => {
    try {
      const res = await fetch(`${baseUrl}/api/polls/${pollId}/results`);
      if (res.ok) {
        const data: PollResults = await res.json();
        setResults(data);
      }
    } catch (err) {
      console.error("Failed to load history results", err);
    }
  };

  const renderResults = () => {
    if (!results) return null;

    return (
      <div className="panel">
        <h3 className="panel-title">Poll results</h3>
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
  };

  return (
    <div className="screen-container">
      <div className="top-bar">
        <button className="link-button" onClick={onBack}>
          ← Back
        </button>
        <span className="top-bar-status">
          Role: Teacher • Socket: {isConnected ? "Connected" : "Connecting..."}
        </span>
      </div>

      <div className="layout">
        <div className="left-column">
          <div className="card">
            <h2 className="section-title">Create a new poll</h2>
            {activePoll && !isExpired && (
              <div className="info-banner">
                A poll is currently active. You can create a new one once it
                ends.
              </div>
            )}
            {error && <div className="error-banner">{error}</div>}
            <label className="field-label">
              Question
              <input
                className="text-input"
                placeholder="Type your question..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </label>

            <div className="options-group">
              <div className="field-label">Options</div>
              {options.map((opt, idx) => (
                <input
                  key={idx}
                  className="text-input option-input"
                  placeholder={`Option ${idx + 1}`}
                  value={opt}
                  onChange={(e) => handleOptionChange(idx, e.target.value)}
                />
              ))}
            </div>

            <label className="field-label inline">
              Duration (seconds)
              <input
                type="number"
                min={10}
                max={60}
                step={10}
                className="text-input small"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
              />
            </label>

            <button
              className="primary-button full-width"
              onClick={handleCreatePoll}
              disabled={!canCreatePoll || isSubmitting}
            >
              {isSubmitting ? "Creating..." : "Create poll"}
            </button>
          </div>
        </div>

        <div className="right-column">
          <div className="card">
            <h2 className="section-title">Live poll</h2>
            {!activePoll && <p className="muted-text">No active poll yet.</p>}
            {activePoll && (
              <>
                <p className="question-text">{activePoll.question}</p>
                <div className="timer">
                  Time left:{" "}
                  {remainingSeconds !== null ? `${remainingSeconds}s` : "-"}
                </div>
                <ul className="options-preview">
                  {activePoll.options.map((opt) => (
                    <li key={opt._id}>{opt.label}</li>
                  ))}
                </ul>
              </>
            )}
            {renderResults()}
          </div>

          <div className="card history-card">
            <h2 className="section-title">Poll history</h2>
            {history.length === 0 && (
              <p className="muted-text">No polls created yet.</p>
            )}
            {history.length > 0 && (
              <ul className="history-list">
                {history.map((poll) => (
                  <li key={poll._id} className="history-item">
                    <div>
                      <div className="history-question">{poll.question}</div>
                      <div className="history-meta">
                        {new Date(poll.createdAt ?? "").toLocaleString?.() ??
                          ""}
                      </div>
                    </div>
                    <button
                      className="link-button"
                      onClick={() => handleViewHistoryResults(poll._id)}
                    >
                      View results
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

