import React, { useCallback, useEffect, useRef, useState } from "react";
import { request } from "./api";

const blankQuestion = () => ({
  text: "",
  options: ["", "", "", ""],
  correctOption: 0,
  marks: 1,
});

function Auth({ onLogin }) {
  const [register, setRegister] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    const form = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const data = await request(`/auth/${register ? "register" : "login"}`, {
        method: "POST",
        body: JSON.stringify(form),
      });
      localStorage.setItem("examflow_token", data.token);
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="auth">
      <form className="card auth-card" onSubmit={submit}>
        <div className="logo">✓</div>
        <h1>{register ? "Create student account" : "Sign in to ExamFlow"}</h1>
        <p>Timed MCQ exams with instant scoring.</p>
        {register && <input name="name" placeholder="Full name" required />}
        <input name="email" type="email" placeholder="Email" required />
        <input
          name="password"
          type="password"
          placeholder="Password"
          minLength="6"
          required
        />
        {error && <div className="error">{error}</div>}
        <button>{register ? "Register" : "Sign in"}</button>
        <button
          className="text-button"
          type="button"
          onClick={() => setRegister((value) => !value)}
        >
          {register
            ? "Already registered? Sign in"
            : "Need an account? Register"}
        </button>
        <small>Demo: student@examflow.dev / Student123!</small>
      </form>
    </main>
  );
}

function ExamView({ payload, onDone, onExit }) {
  const elapsed = Math.max(
    0,
    Math.floor(
      (new Date(payload.serverTime) - new Date(payload.startedAt)) / 1000,
    ),
  );
  const [answers, setAnswers] = useState(Array(10).fill(-1));
  const [current, setCurrent] = useState(0);
  const [seconds, setSeconds] = useState(
    Math.max(0, payload.exam.durationMinutes * 60 - elapsed),
  );
  const [submitting, setSubmitting] = useState(false);
  const submitStarted = useRef(false);

  const submit = useCallback(async () => {
    if (submitStarted.current) return;
    submitStarted.current = true;
    setSubmitting(true);
    try {
      const result = await request(`/exams/${payload.exam.id}/submit`, {
        method: "POST",
        body: JSON.stringify({ answers }),
      });
      onDone(result);
    } catch (error) {
      submitStarted.current = false;
      setSubmitting(false);
      alert(error.message);
    }
  }, [answers, onDone, payload.exam.id]);

  useEffect(() => {
    const timer = setInterval(
      () => setSeconds((value) => Math.max(0, value - 1)),
      1000,
    );
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (seconds === 0) void submit();
  }, [seconds, submit]);

  const question = payload.exam.questions[current];
  return (
    <main className="exam">
      <header>
        <div>
          <b>{payload.exam.title}</b>
          <small>Question {current + 1} of 10</small>
        </div>
        <strong>
          ◷ {String(Math.floor(seconds / 60)).padStart(2, "0")}:
          {String(seconds % 60).padStart(2, "0")}
        </strong>
      </header>
      <section className="exam-grid">
        <article className="card question">
          <div className="question-label">QUESTION {current + 1} OF 10</div>
          <h2>{question.text}</h2>
          {question.options.map((option, index) => (
            <button
              key={`${index}-${option}`}
              className={answers[current] === index ? "chosen" : "option"}
              onClick={() =>
                setAnswers((values) =>
                  values.map((value, i) => (i === current ? index : value)),
                )
              }
            >
              {String.fromCharCode(65 + index)}. {option}
            </button>
          ))}
          <nav>
            <button
              className="light"
              disabled={!current}
              onClick={() => setCurrent((value) => value - 1)}
            >
              ← Previous
            </button>
            <button
              disabled={current === 9}
              onClick={() => setCurrent((value) => value + 1)}
            >
              Next →
            </button>
          </nav>
        </article>
        <aside className="card navigator">
          <b>Question navigator</b>
          <div>
            {payload.exam.questions.map((_, index) => (
              <button
                className={`${answers[index] >= 0 ? "answered" : ""} ${current === index ? "current" : ""}`}
                onClick={() => setCurrent(index)}
                key={index}
              >
                {index + 1}
              </button>
            ))}
          </div>
          <small>
            {answers.filter((value) => value >= 0).length} answered ·{" "}
            {answers.filter((value) => value < 0).length} remaining
          </small>
          <button className="submit" disabled={submitting} onClick={submit}>
            {submitting ? "Submitting…" : "Submit exam"}
          </button>
          <button
            className="text-button"
            disabled={submitting}
            onClick={onExit}
          >
            Exit exam
          </button>
        </aside>
      </section>
    </main>
  );
}

function CreateExam({ close, saved }) {
  const [questions, setQuestions] = useState(
    Array.from({ length: 10 }, blankQuestion),
  );
  const [error, setError] = useState("");
  const change = (questionIndex, key, value, optionIndex) =>
    setQuestions((current) =>
      current.map((question, index) =>
        index !== questionIndex
          ? question
          : optionIndex === undefined
            ? { ...question, [key]: value }
            : {
                ...question,
                options: question.options.map((option, i) =>
                  i === optionIndex ? value : option,
                ),
              },
      ),
    );

  async function submit(event) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    try {
      await request("/exams", {
        method: "POST",
        body: JSON.stringify({
          title: form.title,
          subject: form.subject,
          scheduledAt: new Date(form.scheduledAt).toISOString(),
          durationMinutes: Number(form.durationMinutes),
          status: "published",
          questions,
        }),
      });
      saved();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="overlay">
      <form className="card create" onSubmit={submit}>
        <h2>Schedule 10-question exam</h2>
        <input name="title" placeholder="Exam title" required />
        <input name="subject" placeholder="Subject" required />
        <input name="scheduledAt" type="datetime-local" required />
        <input
          name="durationMinutes"
          type="number"
          min="1"
          defaultValue="10"
          required
        />
        {questions.map((question, index) => (
          <fieldset key={index}>
            <legend>Question {index + 1}</legend>
            <input
              value={question.text}
              onChange={(event) => change(index, "text", event.target.value)}
              placeholder="Question text"
              required
            />
            {question.options.map((option, optionIndex) => (
              <input
                key={optionIndex}
                value={option}
                onChange={(event) =>
                  change(index, "options", event.target.value, optionIndex)
                }
                placeholder={`Option ${optionIndex + 1}`}
                required
              />
            ))}
            <select
              value={question.correctOption}
              onChange={(event) =>
                change(index, "correctOption", Number(event.target.value))
              }
            >
              {[0, 1, 2, 3].map((value) => (
                <option key={value} value={value}>
                  Correct option: {value + 1}
                </option>
              ))}
            </select>
          </fieldset>
        ))}
        {error && <div className="error">{error}</div>}
        <div className="row">
          <button type="button" className="light" onClick={close}>
            Cancel
          </button>
          <button>Publish exam</button>
        </div>
      </form>
    </div>
  );
}

function Overview({ user, exams, results, onStart, setView }) {
  const published = exams.filter((exam) => exam.status === "published");
  return (
    <>
      <section className="welcome-card">
        <div>
          <small>
            {user.role === "student"
              ? "YOUR LEARNING DASHBOARD"
              : "EXAM MANAGEMENT"}
          </small>
          <h1>Good afternoon, {user.name.split(" ")[0]}!</h1>
          <p>
            {user.role === "student"
              ? "Take your available exam and receive your score immediately."
              : "Schedule assessments and review student performance."}
          </p>
        </div>
        <b>
          {user.role === "student"
            ? `${results[0]?.percentage || 0}%`
            : exams.length}
          <small>
            {user.role === "student" ? "LATEST SCORE" : "TOTAL EXAMS"}
          </small>
        </b>
      </section>
      <section className="metrics">
        <b>
          {exams.length}
          <small>Total exams</small>
        </b>
        <b>
          {results.length}
          <small>{user.role === "student" ? "Completed" : "Submissions"}</small>
        </b>
        <b>
          10<small>MCQs per exam</small>
        </b>
      </section>
      <section className="card list">
        <div className="section-heading">
          <h2>Available exams</h2>
          <button className="text-button" onClick={() => setView("exams")}>
            View all
          </button>
        </div>
        {published.length ? (
          published
            .slice(0, 3)
            .map((exam) => (
              <ExamRow
                key={exam._id}
                exam={exam}
                user={user}
                results={results}
                onStart={onStart}
              />
            ))
        ) : (
          <div className="empty">
            No published exams are currently available.
          </div>
        )}
      </section>
    </>
  );
}

function ExamRow({ exam, user, results, onStart }) {
  const completed = results.some(
    (result) => String(result.exam?._id) === String(exam._id),
  );
  const upcoming = new Date(exam.scheduledAt) > new Date();
  return (
    <article>
      <div>
        <b>{exam.title}</b>
        <small>
          {exam.subject} · {exam.durationMinutes} minutes · 10 questions
          <br />
          Starts {new Date(exam.scheduledAt).toLocaleString()}
        </small>
      </div>
      <span>
        {completed ? "completed" : upcoming ? "upcoming" : exam.status}
      </span>
      {user.role === "student" && (
        <button
          disabled={completed || upcoming}
          onClick={() => onStart(exam._id)}
        >
          {completed ? "Completed" : upcoming ? "Not started" : "Start exam"}
        </button>
      )}
    </article>
  );
}

function ExamsPanel({ user, exams, results, onStart, onCreate, reload }) {
  async function remove(id) {
    if (!confirm("Delete this exam?")) return;
    await request(`/exams/${id}`, { method: "DELETE" });
    reload();
  }
  return (
    <section className="card page-panel">
      <div className="section-heading">
        <div>
          <h2>{user.role === "student" ? "My exams" : "Manage exams"}</h2>
          <p>All scheduled, published, and completed assessments.</p>
        </div>
        {user.role !== "student" && (
          <button onClick={onCreate}>＋ Schedule exam</button>
        )}
      </div>
      {exams.length ? (
        exams.map((exam) => (
          <div className="exam-table-row" key={exam._id}>
            <div>
              <b>{exam.title}</b>
              <small>
                {exam.subject} · {new Date(exam.scheduledAt).toLocaleString()}
              </small>
            </div>
            <span>{exam.durationMinutes} min</span>
            <span className="status-badge">{exam.status}</span>
            {user.role === "student" ? (
              <ExamRow
                exam={exam}
                user={user}
                results={results}
                onStart={onStart}
              />
            ) : (
              <button
                className="danger-button"
                onClick={() => remove(exam._id)}
              >
                Delete
              </button>
            )}
          </div>
        ))
      ) : (
        <div className="empty">No exams found.</div>
      )}
    </section>
  );
}

function ResultsPanel({ results }) {
  return (
    <section className="card page-panel">
      <div className="section-heading">
        <div>
          <h2>Results & scoring</h2>
          <p>Automatically evaluated exam submissions.</p>
        </div>
      </div>
      {results.length ? (
        results.map((result) => (
          <article className="result-row" key={result._id}>
            <div>
              <b>{result.exam?.title || "Exam"}</b>
              <small>
                {result.student?.name || "Your submission"} ·{" "}
                {new Date(result.submittedAt).toLocaleString()}
              </small>
            </div>
            <span>{result.correctCount}/10 correct</span>
            <strong>{result.percentage}%</strong>
          </article>
        ))
      ) : (
        <div className="empty">No submitted exams yet.</div>
      )}
    </section>
  );
}

function UsersPanel({ users, reload }) {
  async function updateRole(user, role) {
    await request(`/users/${user._id}`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    });
    reload();
  }
  return (
    <section className="card page-panel">
      <div className="section-heading">
        <div>
          <h2>User management</h2>
          <p>Administer student, examiner, and admin roles.</p>
        </div>
      </div>
      {users.map((user) => (
        <article className="result-row" key={user._id}>
          <div>
            <b>{user.name}</b>
            <small>{user.email}</small>
          </div>
          <select
            value={user.role}
            onChange={(event) => updateRole(user, event.target.value)}
          >
            <option value="student">Student</option>
            <option value="examiner">Examiner</option>
            <option value="admin">Admin</option>
          </select>
          <span className="status-badge">
            {user.active ? "active" : "inactive"}
          </span>
        </article>
      ))}
    </section>
  );
}

function Dashboard({ user, logout }) {
  const [view, setView] = useState("dashboard");
  const [exams, setExams] = useState([]);
  const [results, setResults] = useState([]);
  const [users, setUsers] = useState([]);
  const [attempt, setAttempt] = useState(null);
  const [result, setResult] = useState(null);
  const [create, setCreate] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const calls = [request("/exams"), request("/results")];
      if (user.role === "admin") calls.push(request("/users"));
      const [examData, resultData, userData = []] = await Promise.all(calls);
      setExams(examData);
      setResults(resultData);
      setUsers(userData);
    } catch (err) {
      setError(err.message);
    }
  }, [user.role]);

  useEffect(() => {
    void load();
  }, [load]);

  async function start(id) {
    setError("");
    try {
      setAttempt(await request(`/exams/${id}/start`, { method: "POST" }));
    } catch (err) {
      setError(err.message);
    }
  }

  if (attempt)
    return (
      <ExamView
        payload={attempt}
        onExit={() => setAttempt(null)}
        onDone={async (value) => {
          setAttempt(null);
          setResult(value);
          await load();
        }}
      />
    );
  if (result)
    return (
      <main className="auth">
        <div className="card result">
          <div className="logo">✓</div>
          <h1>{result.percentage}%</h1>
          <p>Instant evaluation complete</p>
          <div className="metrics">
            <b>
              {result.correctCount}
              <small>Correct</small>
            </b>
            <b>
              {result.incorrectCount}
              <small>Incorrect</small>
            </b>
            <b>
              {result.score}/10<small>Score</small>
            </b>
          </div>
          <button
            onClick={() => {
              setResult(null);
              setView("results");
            }}
          >
            View results
          </button>
        </div>
      </main>
    );

  const nav = [
    { id: "dashboard", label: "Dashboard", icon: "⌂" },
    {
      id: "exams",
      label: user.role === "student" ? "My Exams" : "Manage Exams",
      icon: "▣",
    },
    { id: "results", label: "Results", icon: "◎" },
  ];
  if (user.role === "admin")
    nav.splice(2, 0, { id: "users", label: "Users", icon: "♙" });

  return (
    <div className="layout">
      <aside>
        <div className="brand">✓ ExamFlow</div>
        {nav.map((item) => (
          <button
            key={item.id}
            className={`side-button ${view === item.id ? "active" : ""}`}
            onClick={() => setView(item.id)}
          >
            <span>{item.icon}</span>
            {item.label}
          </button>
        ))}
        <footer>
          <b>{user.name}</b>
          <small>{user.role}</small>
          <button className="text-button" onClick={logout}>
            Log out
          </button>
        </footer>
      </aside>
      <main className="dashboard">
        <header>
          <div>
            <h1>
              {view === "dashboard"
                ? "Dashboard"
                : nav.find((item) => item.id === view)?.label}
            </h1>
            <p>
              {user.role === "student"
                ? "Your exams and instant results"
                : "Manage exams and monitor performance"}
            </p>
          </div>
          {user.role !== "student" && view !== "exams" && (
            <button onClick={() => setCreate(true)}>＋ Schedule exam</button>
          )}
        </header>
        {error && (
          <div className="error page-error">
            {error}
            <button onClick={() => setError("")}>×</button>
          </div>
        )}
        {view === "dashboard" && (
          <Overview
            user={user}
            exams={exams}
            results={results}
            onStart={start}
            setView={setView}
          />
        )}
        {view === "exams" && (
          <ExamsPanel
            user={user}
            exams={exams}
            results={results}
            onStart={start}
            onCreate={() => setCreate(true)}
            reload={load}
          />
        )}
        {view === "results" && <ResultsPanel results={results} />}
        {view === "users" && <UsersPanel users={users} reload={load} />}
        {create && (
          <CreateExam
            close={() => setCreate(false)}
            saved={async () => {
              setCreate(false);
              await load();
              setView("exams");
            }}
          />
        )}
      </main>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    request("/auth/me")
      .then((value) => {
        if (active) setUser(value);
      })
      .catch(() => localStorage.removeItem("examflow_token"))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  if (loading) return <div className="loading">Loading ExamFlow…</div>;
  return user ? (
    <Dashboard
      user={user}
      logout={() => {
        localStorage.removeItem("examflow_token");
        setUser(null);
      }}
    />
  ) : (
    <Auth onLogin={setUser} />
  );
}
