import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "study-tracker-kawaii-modern-v4";

const initialData = {
  subjects: [
    {
      id: "physique",
      name: "Physique",
      icon: "🪐",
      color: "#ff6fb1",
      soft: "#ffd6ea",
      chapters: [
        { id: crypto.randomUUID(), title: "Mouvements et vitesse", done: false },
        { id: crypto.randomUUID(), title: "Forces et lois de Newton", done: false },
        { id: crypto.randomUUID(), title: "Énergie", done: false },
      ],
    },
    {
      id: "chimie",
      name: "Chimie",
      icon: "🧪",
      color: "#ff8ac6",
      soft: "#ffe1f1",
      chapters: [
        { id: crypto.randomUUID(), title: "Atomes et molécules", done: false },
        { id: crypto.randomUUID(), title: "Réactions chimiques", done: false },
        { id: crypto.randomUUID(), title: "Concentrations", done: false },
      ],
    },
    {
      id: "maths",
      name: "Maths",
      icon: "✨",
      color: "#c792ff",
      soft: "#f1e4ff",
      chapters: [
        { id: crypto.randomUUID(), title: "Fonctions", done: false },
        { id: crypto.randomUUID(), title: "Dérivées", done: false },
        { id: crypto.randomUUID(), title: "Équations", done: false },
      ],
    },
  ],
  tasks: [],
  sessions: [],
  goals: [
    { id: crypto.randomUUID(), text: "Revoir les bases de Première", done: false },
    { id: crypto.randomUUID(), text: "Finir les dérivées avant septembre", done: false },
  ],
  rewards: [
    { id: crypto.randomUUID(), text: "Boire un thé tout doux", unlockedAt: 120 },
    { id: crypto.randomUUID(), text: "Regarder un épisode cosy", unlockedAt: 300 },
    { id: crypto.randomUUID(), text: "T’offrir un sticker mignon", unlockedAt: 600 },
  ],
  notes: "Tu fais de ton mieux et c’est déjà énorme 💗",
};

const complimentPool = [
  "Tu avances comme une starlette académique ✨",
  "Petit progrès, immense victoire 💖",
  "Tu construis quelque chose de solide, chapitre par chapitre 🌸",
  "Tu es plus régulière que tu ne le crois 🎀",
  "Ton futur toi va te remercier très fort 💌",
];

function loadData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return initialData;
  try {
    const parsed = JSON.parse(saved);
    return {
      ...initialData,
      ...parsed,
      rewards: parsed.rewards || initialData.rewards,
      notes: parsed.notes || initialData.notes,
    };
  } catch {
    return initialData;
  }
}

function todayInputValue() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatMinutes(minutes) {
  const total = Number(minutes || 0);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h && m) return `${h} h ${m}`;
  if (h) return `${h} h`;
  return `${m} min`;
}

function pickCompliment() {
  return complimentPool[Math.floor(Math.random() * complimentPool.length)];
}

function Card({ children, style }) {
  return <div style={{ ...styles.card, ...style }}>{children}</div>;
}

function SectionTitle({ title, subtitle, right }) {
  return (
    <div style={styles.sectionHeader}>
      <div>
        <h2 style={styles.sectionTitle}>{title}</h2>
        {subtitle ? <p style={styles.sectionSubtitle}>{subtitle}</p> : null}
      </div>
      {right}
    </div>
  );
}

function ProgressBar({ value, color }) {
  return (
    <div style={styles.progressTrack}>
      <div
        style={{
          ...styles.progressFill,
          width: `${Math.max(0, Math.min(100, value))}%`,
          background: color,
        }}
      />
    </div>
  );
}

function DonutChart({ value, size = 168, stroke = 16, color = "#ff6fb1" }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size}>
        <defs>
          <linearGradient id="donutGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff7eb8" />
            <stop offset="100%" stopColor="#c792ff" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#ffe7f3"
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#donutGradient)"
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div style={styles.donutCenter}>
        <div style={styles.donutEmoji}>🎀</div>
        <div style={styles.donutValue}>{value}%</div>
        <div style={styles.donutLabel}>terminé</div>
      </div>
    </div>
  );
}

function BarChart({ data }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div style={{ display: "grid", gap: 16 }}>
      {data.map((item) => (
        <div key={item.label}>
          <div style={styles.barLabelRow}>
            <span style={styles.barLabel}>{item.icon} {item.label}</span>
            <span style={styles.barValue}>{formatMinutes(item.value)}</span>
          </div>
          <div style={styles.barTrack}>
            <div
              style={{
                ...styles.barFill,
                width: `${(item.value / max) * 100}%`,
                background: `linear-gradient(90deg, ${item.color}, #ffd0ea)`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function StreakCalendar({ sessions }) {
  const today = new Date();
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const total = sessions
      .filter((s) => s.date === iso)
      .reduce((acc, s) => acc + Number(s.duration || 0), 0);
    days.push({
      iso,
      label: d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric" }),
      total,
    });
  }

  return (
    <div style={styles.calendarGrid}>
      {days.map((day) => {
        const opacity = day.total === 0 ? 0.14 : Math.min(1, 0.25 + day.total / 120);
        return (
          <div key={day.iso} style={styles.calendarItemWrap}>
            <div
              title={`${day.iso} — ${formatMinutes(day.total)}`}
              style={{
                ...styles.calendarItem,
                background: `linear-gradient(180deg, rgba(255,111,177,${opacity}), rgba(199,146,255,${Math.max(0.12, opacity - 0.06)}))`,
              }}
            />
            <span style={styles.calendarText}>{day.label}</span>
          </div>
        );
      })}
    </div>
  );
}

function Mascot({ mood }) {
  const faces = {
    Top: "(｡♥‿♥｡)",
    Bien: "(｡•̀ᴗ-)✧",
    Moyen: "(๑˃̵ᴗ˂̵)",
    Dur: "(╥﹏╥)",
    cute: "ʚ₍ᐢ. .ᐢ₎ɞ",
  };

  const subtitles = {
    Top: "tu rayonnes",
    Bien: "tu tiens le rythme",
    Moyen: "tu avances quand même",
    Dur: "doucement, un pas à la fois",
    cute: "petite mascotte de soutien",
  };

  return (
    <div style={styles.mascotCard}>
      <div style={styles.mascotFace}>{faces[mood] || faces.cute}</div>
      <div style={styles.mascotText}>{subtitles[mood] || subtitles.cute}</div>
    </div>
  );
}

function SparkleBadge({ children }) {
  return <span style={styles.sparkleBadge}>✦ {children}</span>;
}

export default function App() {
  const [data, setData] = useState(loadData);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [taskForm, setTaskForm] = useState({
    title: "",
    subjectId: "physique",
    dueDate: "",
    priority: "Moyenne",
  });
  const [sessionForm, setSessionForm] = useState({
    date: todayInputValue(),
    subjectId: "physique",
    duration: 60,
    content: "",
    energy: "Bien",
  });
  const [goalText, setGoalText] = useState("");
  const [chapterForm, setChapterForm] = useState({
    subjectId: "physique",
    title: "",
  });
  const [filterSubject, setFilterSubject] = useState("all");
  const [cuteNote, setCuteNote] = useState(initialData.notes);
  const [floatingCompliment, setFloatingCompliment] = useState("Bienvenue dans ton joli QG de révisions 💗");
  const [dailyQuestDone, setDailyQuestDone] = useState({ warmup: false, chapter: false, log: false });

  useEffect(() => {
    setCuteNote(data.notes || "");
  }, [data.notes]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const subjectMap = useMemo(() => {
    return Object.fromEntries(data.subjects.map((s) => [s.id, s]));
  }, [data.subjects]);

  const stats = useMemo(() => {
    const totalChapters = data.subjects.reduce((acc, s) => acc + s.chapters.length, 0);
    const doneChapters = data.subjects.reduce(
      (acc, s) => acc + s.chapters.filter((c) => c.done).length,
      0
    );
    const doneTasks = data.tasks.filter((t) => t.done).length;
    const pendingTasks = data.tasks.filter((t) => !t.done).length;
    const totalMinutes = data.sessions.reduce((acc, s) => acc + Number(s.duration || 0), 0);
    const goalsDone = data.goals.filter((g) => g.done).length;
    const chapterProgress = totalChapters ? Math.round((doneChapters / totalChapters) * 100) : 0;
    const goalProgress = data.goals.length ? Math.round((goalsDone / data.goals.length) * 100) : 0;
    const unlockedRewards = data.rewards.filter((r) => totalMinutes >= r.unlockedAt).length;

    let streak = 0;
    const doneDates = new Set(data.sessions.map((s) => s.date));
    const cursor = new Date();
    while (true) {
      const iso = cursor.toISOString().slice(0, 10);
      if (doneDates.has(iso)) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }

    return {
      totalChapters,
      doneChapters,
      chapterProgress,
      doneTasks,
      pendingTasks,
      totalMinutes,
      goalProgress,
      streak,
      unlockedRewards,
    };
  }, [data]);

  const chartData = useMemo(() => {
    return data.subjects.map((subject) => ({
      label: subject.name,
      icon: subject.icon,
      value: data.sessions
        .filter((s) => s.subjectId === subject.id)
        .reduce((acc, s) => acc + Number(s.duration || 0), 0),
      color: subject.color,
    }));
  }, [data]);

  const recentSessions = useMemo(() => {
    return [...data.sessions].sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [data.sessions]);

  const filteredTasks = useMemo(() => {
    return data.tasks.filter(
      (task) => filterSubject === "all" || task.subjectId === filterSubject
    );
  }, [data.tasks, filterSubject]);

  function celebrate(message) {
    setFloatingCompliment(message || pickCompliment());
  }

  function addTask() {
    if (!taskForm.title.trim()) return;
    setData((prev) => ({
      ...prev,
      tasks: [
        {
          id: crypto.randomUUID(),
          title: taskForm.title.trim(),
          subjectId: taskForm.subjectId,
          dueDate: taskForm.dueDate,
          priority: taskForm.priority,
          done: false,
        },
        ...prev.tasks,
      ],
    }));
    setTaskForm({ title: "", subjectId: taskForm.subjectId, dueDate: "", priority: "Moyenne" });
    celebrate("Nouvelle mission ajoutée 💌");
  }

  function toggleTask(id) {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      ),
    }));
    celebrate("Une tâche a reçu de l’amour ✨");
  }

  function deleteTask(id) {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((task) => task.id !== id),
    }));
  }

  function addSession() {
    if (!sessionForm.content.trim()) return;
    setData((prev) => ({
      ...prev,
      sessions: [
        {
          id: crypto.randomUUID(),
          date: sessionForm.date,
          subjectId: sessionForm.subjectId,
          duration: Number(sessionForm.duration || 0),
          content: sessionForm.content.trim(),
          energy: sessionForm.energy,
        },
        ...prev.sessions,
      ],
    }));
    setSessionForm({ ...sessionForm, content: "", duration: 60, date: todayInputValue() });
    celebrate("Session enregistrée, tu brilles 🌸");
  }

  function deleteSession(id) {
    setData((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((session) => session.id !== id),
    }));
  }

  function toggleChapter(subjectId, chapterId) {
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((subject) =>
        subject.id === subjectId
          ? {
              ...subject,
              chapters: subject.chapters.map((chapter) =>
                chapter.id === chapterId ? { ...chapter, done: !chapter.done } : chapter
              ),
            }
          : subject
      ),
    }));
    celebrate("Petit chapitre chéri mis à jour 🎀");
  }

  function addGoal() {
    if (!goalText.trim()) return;
    setData((prev) => ({
      ...prev,
      goals: [{ id: crypto.randomUUID(), text: goalText.trim(), done: false }, ...prev.goals],
    }));
    setGoalText("");
    celebrate("Nouvel objectif déposé avec soin 💖");
  }

  function toggleGoal(id) {
    setData((prev) => ({
      ...prev,
      goals: prev.goals.map((goal) =>
        goal.id === id ? { ...goal, done: !goal.done } : goal
      ),
    }));
  }

  function addChapter() {
    if (!chapterForm.title.trim()) return;
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((subject) =>
        subject.id === chapterForm.subjectId
          ? {
              ...subject,
              chapters: [
                ...subject.chapters,
                { id: crypto.randomUUID(), title: chapterForm.title.trim(), done: false },
              ],
            }
          : subject
      ),
    }));
    setChapterForm({ ...chapterForm, title: "" });
    celebrate("Un nouveau chapitre tout neuf a été ajouté 🌷");
  }

  function saveCuteNote(value) {
    setCuteNote(value);
    setData((prev) => ({ ...prev, notes: value }));
  }

  function resetAll() {
    if (!window.confirm("Réinitialiser toutes les données ?")) return;
    setData(initialData);
    celebrate("Tout a été réinitialisé tout proprement ✨");
  }

  return (
    <div style={styles.page}>
      <div style={styles.bgOrbA} />
      <div style={styles.bgOrbB} />
      <div style={styles.gridSparkles} />

      <div style={styles.container}>
        <header style={styles.hero}>
          <div>
            <div style={styles.kicker}>prépa licence physique-chimie</div>
            <h1 style={styles.title}>My Kawaii Study HQ</h1>
            <p style={styles.subtitle}>
              Un vrai dashboard moderne, glossy, organisé… mais avec une overdose assumée de douceur, de rose et de vibes mignonnes.
            </p>
            <div style={styles.heroBadges}>
              <SparkleBadge>cute mode maximal</SparkleBadge>
              <SparkleBadge>{stats.streak} jour{stats.streak > 1 ? "s" : ""} de série</SparkleBadge>
              <SparkleBadge>{stats.unlockedRewards}/{data.rewards.length} récompenses</SparkleBadge>
            </div>
            <div style={styles.complimentBubble}>{floatingCompliment}</div>
          </div>

          <div style={styles.heroAside}>
            <Mascot mood={recentSessions[0]?.energy || "cute"} />
            <button style={styles.secondaryButton} onClick={resetAll}>Réinitialiser</button>
          </div>
        </header>

        <nav style={styles.tabs}>
          {[
            ["dashboard", "Dashboard"],
            ["matieres", "Matières"],
            ["tasks", "Tâches"],
            ["sessions", "Sessions"],
          ].map(([value, label]) => (
            <button
              key={value}
              onClick={() => setActiveTab(value)}
              style={{ ...styles.tab, ...(activeTab === value ? styles.tabActive : {}) }}
            >
              {label}
            </button>
          ))}
        </nav>

        {activeTab === "dashboard" && (
          <div style={styles.stack}>
            <div style={styles.statsGrid}>
              <Card style={styles.statCardHot}>
                <div style={styles.statLabel}>Progression chapitres</div>
                <div style={styles.statValue}>{stats.chapterProgress}%</div>
                <div style={styles.statHint}>{stats.doneChapters}/{stats.totalChapters} terminés</div>
              </Card>
              <Card>
                <div style={styles.statLabel}>Temps total</div>
                <div style={styles.statValue}>{formatMinutes(stats.totalMinutes)}</div>
                <div style={styles.statHint}>toutes matières confondues</div>
              </Card>
              <Card>
                <div style={styles.statLabel}>Tâches restantes</div>
                <div style={styles.statValue}>{stats.pendingTasks}</div>
                <div style={styles.statHint}>{stats.doneTasks} déjà finies</div>
              </Card>
              <Card>
                <div style={styles.statLabel}>Récompenses</div>
                <div style={styles.statValue}>{stats.unlockedRewards}</div>
                <div style={styles.statHint}>petits plaisirs débloqués</div>
              </Card>
            </div>

            <div style={styles.twoColumns}>
              <Card>
                <SectionTitle title="Progression globale" subtitle="La version élégante et mignonne de tes révisions" />
                <div style={styles.centeredCardContent}>
                  <DonutChart value={stats.chapterProgress} />
                  <div style={{ flex: 1 }}>
                    <div style={styles.metricBlock}>
                      <div style={styles.metricTitle}>Objectifs</div>
                      <ProgressBar value={stats.goalProgress} color="linear-gradient(90deg, #ff7eb8, #c792ff)" />
                      <div style={styles.metricMeta}>{stats.goalProgress}% cochés</div>
                    </div>
                    <div style={styles.metricBlock}>
                      <div style={styles.metricTitle}>Régularité récente</div>
                      <StreakCalendar sessions={data.sessions} />
                    </div>
                  </div>
                </div>
              </Card>

              <Card>
                <SectionTitle title="Temps par matière" subtitle="Répartition pastel de ton travail" />
                <BarChart data={chartData} />
              </Card>
            </div>

            <div style={styles.twoColumns}>
              <Card>
                <SectionTitle
                  title="Daily quests"
                  subtitle="Trois mini missions toutes douces"
                />
                <div style={styles.questList}>
                  {[
                    ["warmup", "Faire un petit échauffement de 10 minutes 💭"],
                    ["chapter", "Cocher ou avancer un chapitre 📖"],
                    ["log", "Écrire une session dans le journal 📝"],
                  ].map(([key, label]) => (
                    <label key={key} style={styles.questRow}>
                      <input
                        type="checkbox"
                        checked={dailyQuestDone[key]}
                        onChange={() => setDailyQuestDone((prev) => ({ ...prev, [key]: !prev[key] }))}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </Card>

              <Card>
                <SectionTitle title="Petit coin mignon" subtitle="Un mot doux pour toi-même" />
                <textarea
                  style={{ ...styles.input, minHeight: 130, resize: "vertical" }}
                  placeholder="Écris un encouragement, une intention de la semaine, ou un petit mot gentil pour toi..."
                  value={cuteNote}
                  onChange={(e) => saveCuteNote(e.target.value)}
                />
              </Card>
            </div>

            <div style={styles.twoColumns}>
              <Card>
                <SectionTitle
                  title="Objectifs"
                  subtitle="À cocher au fur et à mesure"
                  right={
                    <div style={styles.inlineForm}>
                      <input
                        style={styles.inputCompact}
                        placeholder="Nouvel objectif"
                        value={goalText}
                        onChange={(e) => setGoalText(e.target.value)}
                      />
                      <button style={styles.primaryButton} onClick={addGoal}>Ajouter</button>
                    </div>
                  }
                />
                <div style={styles.list}>
                  {data.goals.map((goal) => (
                    <label key={goal.id} style={styles.checkRow}>
                      <input type="checkbox" checked={goal.done} onChange={() => toggleGoal(goal.id)} />
                      <span style={goal.done ? styles.striked : undefined}>{goal.text}</span>
                    </label>
                  ))}
                </div>
              </Card>

              <Card>
                <SectionTitle title="Récompenses" subtitle="Des petites douceurs débloquées avec ton temps de travail" />
                <div style={styles.list}>
                  {data.rewards.map((reward) => {
                    const unlocked = stats.totalMinutes >= reward.unlockedAt;
                    return (
                      <div
                        key={reward.id}
                        style={{
                          ...styles.rewardRow,
                          ...(unlocked ? styles.rewardUnlocked : styles.rewardLocked),
                        }}
                      >
                        <div>
                          <div style={styles.rewardTitle}>{reward.text}</div>
                          <div style={styles.muted}>débloqué à {formatMinutes(reward.unlockedAt)}</div>
                        </div>
                        <div style={styles.rewardIcon}>{unlocked ? "🎀" : "🔒"}</div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>

            <Card>
              <SectionTitle title="Dernières sessions" subtitle="Tes révisions récentes, en version jolie" />
              <div style={styles.list}>
                {recentSessions.length === 0 ? (
                  <div style={styles.empty}>Aucune session enregistrée pour l’instant.</div>
                ) : (
                  recentSessions.slice(0, 5).map((session) => (
                    <div key={session.id} style={styles.sessionCard}>
                      <div style={styles.sessionTopRow}>
                        <span
                          style={{
                            ...styles.badge,
                            background: `${subjectMap[session.subjectId].soft}`,
                            color: "#8b2457",
                          }}
                        >
                          {subjectMap[session.subjectId].icon} {subjectMap[session.subjectId].name}
                        </span>
                        <span style={styles.sessionMeta}>{session.date} • {formatMinutes(session.duration)}</span>
                      </div>
                      <div style={styles.sessionText}>{session.content}</div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        )}

        {activeTab === "matieres" && (
          <div style={styles.stack}>
            <Card>
              <SectionTitle title="Ajouter un chapitre" subtitle="Pour enrichir ton planning comme une princesse organisée" />
              <div style={styles.formGrid}>
                <select
                  style={styles.input}
                  value={chapterForm.subjectId}
                  onChange={(e) => setChapterForm({ ...chapterForm, subjectId: e.target.value })}
                >
                  {data.subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>{subject.name}</option>
                  ))}
                </select>
                <input
                  style={styles.input}
                  placeholder="Ex. Optique géométrique"
                  value={chapterForm.title}
                  onChange={(e) => setChapterForm({ ...chapterForm, title: e.target.value })}
                />
                <button style={styles.primaryButton} onClick={addChapter}>Ajouter</button>
              </div>
            </Card>

            <div style={styles.subjectGrid}>
              {data.subjects.map((subject) => {
                const done = subject.chapters.filter((chapter) => chapter.done).length;
                const total = subject.chapters.length;
                const progress = total ? Math.round((done / total) * 100) : 0;
                return (
                  <Card key={subject.id} style={{ borderTop: `4px solid ${subject.color}` }}>
                    <SectionTitle title={`${subject.icon} ${subject.name}`} subtitle={`${done}/${total} chapitres terminés`} />
                    <ProgressBar value={progress} color={`linear-gradient(90deg, ${subject.color}, #ffd6ea)`} />
                    <div style={styles.chapterList}>
                      {subject.chapters.map((chapter) => (
                        <label key={chapter.id} style={styles.chapterRow}>
                          <input
                            type="checkbox"
                            checked={chapter.done}
                            onChange={() => toggleChapter(subject.id, chapter.id)}
                          />
                          <span style={chapter.done ? styles.striked : undefined}>{chapter.title}</span>
                        </label>
                      ))}
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "tasks" && (
          <div style={styles.stack}>
            <Card>
              <SectionTitle title="Nouvelle tâche" subtitle="Travail à faire ou à revoir, mais joli" />
              <div style={styles.formGrid4}>
                <input
                  style={styles.input}
                  placeholder="Titre de la tâche"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                />
                <select
                  style={styles.input}
                  value={taskForm.subjectId}
                  onChange={(e) => setTaskForm({ ...taskForm, subjectId: e.target.value })}
                >
                  {data.subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>{subject.name}</option>
                  ))}
                </select>
                <input
                  style={styles.input}
                  type="date"
                  value={taskForm.dueDate}
                  onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                />
                <select
                  style={styles.input}
                  value={taskForm.priority}
                  onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                >
                  <option>Haute</option>
                  <option>Moyenne</option>
                  <option>Basse</option>
                </select>
              </div>
              <div style={{ marginTop: 12 }}>
                <button style={styles.primaryButton} onClick={addTask}>Ajouter la tâche</button>
              </div>
            </Card>

            <Card>
              <SectionTitle
                title="Liste des tâches"
                subtitle="Filtrer par matière"
                right={
                  <select
                    style={styles.inputCompact}
                    value={filterSubject}
                    onChange={(e) => setFilterSubject(e.target.value)}
                  >
                    <option value="all">Toutes</option>
                    {data.subjects.map((subject) => (
                      <option key={subject.id} value={subject.id}>{subject.name}</option>
                    ))}
                  </select>
                }
              />
              <div style={styles.list}>
                {filteredTasks.length === 0 ? (
                  <div style={styles.empty}>Aucune tâche dans cette catégorie.</div>
                ) : (
                  filteredTasks.map((task) => (
                    <div key={task.id} style={styles.taskRow}>
                      <label style={styles.taskLeft}>
                        <input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)} />
                        <div>
                          <div style={{ ...(task.done ? styles.striked : {}), fontWeight: 700 }}>{task.title}</div>
                          <div style={styles.taskMetaRow}>
                            <span style={{ ...styles.badge, background: subjectMap[task.subjectId].soft, color: "#8b2457" }}>
                              {subjectMap[task.subjectId].icon} {subjectMap[task.subjectId].name}
                            </span>
                            <span style={styles.muted}>priorité {task.priority}</span>
                            {task.dueDate ? <span style={styles.muted}>pour le {task.dueDate}</span> : null}
                          </div>
                        </div>
                      </label>
                      <button style={styles.deleteButton} onClick={() => deleteTask(task.id)}>Supprimer</button>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        )}

        {activeTab === "sessions" && (
          <div style={styles.stack}>
            <Card>
              <SectionTitle title="Journal de session" subtitle="Log détaillé de ton travail avec une petite vibe journaling" />
              <div style={styles.formGrid4}>
                <input
                  style={styles.input}
                  type="date"
                  value={sessionForm.date}
                  onChange={(e) => setSessionForm({ ...sessionForm, date: e.target.value })}
                />
                <select
                  style={styles.input}
                  value={sessionForm.subjectId}
                  onChange={(e) => setSessionForm({ ...sessionForm, subjectId: e.target.value })}
                >
                  {data.subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>{subject.name}</option>
                  ))}
                </select>
                <input
                  style={styles.input}
                  type="number"
                  min="1"
                  value={sessionForm.duration}
                  onChange={(e) => setSessionForm({ ...sessionForm, duration: e.target.value })}
                />
                <select
                  style={styles.input}
                  value={sessionForm.energy}
                  onChange={(e) => setSessionForm({ ...sessionForm, energy: e.target.value })}
                >
                  <option>Top</option>
                  <option>Bien</option>
                  <option>Moyen</option>
                  <option>Dur</option>
                </select>
              </div>
              <textarea
                style={{ ...styles.input, minHeight: 110, marginTop: 12, resize: "vertical" }}
                placeholder="Ce que tu as travaillé, ce qui a bloqué, ce qu’il faut revoir..."
                value={sessionForm.content}
                onChange={(e) => setSessionForm({ ...sessionForm, content: e.target.value })}
              />
              <div style={{ marginTop: 12 }}>
                <button style={styles.primaryButton} onClick={addSession}>Enregistrer la session</button>
              </div>
            </Card>

            <Card>
              <SectionTitle title="Historique" subtitle="Toutes tes sessions enregistrées" />
              <div style={styles.list}>
                {recentSessions.length === 0 ? (
                  <div style={styles.empty}>Aucune session pour le moment.</div>
                ) : (
                  recentSessions.map((session) => (
                    <div key={session.id} style={styles.historyRow}>
                      <div style={styles.historyMain}>
                        <div style={styles.taskMetaRow}>
                          <span style={{ ...styles.badge, background: subjectMap[session.subjectId].soft, color: "#8b2457" }}>
                            {subjectMap[session.subjectId].icon} {subjectMap[session.subjectId].name}
                          </span>
                          <span style={styles.muted}>{session.date}</span>
                          <span style={styles.muted}>{formatMinutes(session.duration)}</span>
                          <span style={styles.muted}>ressenti {session.energy}</span>
                        </div>
                        <div style={styles.sessionText}>{session.content}</div>
                      </div>
                      <button style={styles.deleteButton} onClick={() => deleteSession(session.id)}>Supprimer</button>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(180deg, #fff6fb 0%, #fff1f8 35%, #faf6ff 100%)",
    position: "relative",
    overflow: "hidden",
    color: "#7f2454",
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
  },
  bgOrbA: {
    position: "absolute",
    width: 520,
    height: 520,
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(255,111,177,0.18), rgba(255,111,177,0))",
    top: -180,
    left: -160,
    pointerEvents: "none",
  },
  bgOrbB: {
    position: "absolute",
    width: 420,
    height: 420,
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(199,146,255,0.16), rgba(199,146,255,0))",
    right: -120,
    top: 90,
    pointerEvents: "none",
  },
  gridSparkles: {
    position: "absolute",
    inset: 0,
    backgroundImage: "radial-gradient(rgba(255,175,214,0.22) 1px, transparent 1px)",
    backgroundSize: "28px 28px",
    opacity: 0.35,
    pointerEvents: "none",
  },
  container: {
    maxWidth: 1220,
    margin: "0 auto",
    padding: "30px 20px 60px",
    position: "relative",
    zIndex: 1,
  },
  hero: {
    display: "flex",
    justifyContent: "space-between",
    gap: 24,
    alignItems: "flex-start",
    flexWrap: "wrap",
    marginBottom: 24,
  },
  heroBadges: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
    marginTop: 18,
  },
  heroAside: {
    display: "flex",
    flexDirection: "column",
    gap: 14,
    alignItems: "flex-end",
  },
  kicker: {
    display: "inline-block",
    padding: "8px 12px",
    borderRadius: 999,
    background: "rgba(255,255,255,0.72)",
    border: "1px solid rgba(255,170,210,0.65)",
    color: "#b53574",
    fontWeight: 800,
    fontSize: 12,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    backdropFilter: "blur(10px)",
    boxShadow: "0 8px 24px rgba(255,111,177,0.10)",
    marginBottom: 14,
  },
  title: {
    margin: 0,
    fontSize: "clamp(2.4rem, 5vw, 4.2rem)",
    lineHeight: 0.95,
    color: "#871e59",
    letterSpacing: "-0.04em",
  },
  subtitle: {
    maxWidth: 760,
    color: "#9b4b72",
    fontSize: 16,
    lineHeight: 1.65,
    marginTop: 14,
  },
  complimentBubble: {
    marginTop: 18,
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    padding: "12px 16px",
    borderRadius: 18,
    background: "linear-gradient(135deg, rgba(255,255,255,0.92), rgba(255,231,243,0.92))",
    border: "1px solid rgba(255,183,218,0.8)",
    boxShadow: "0 14px 30px rgba(255,111,177,0.12)",
    color: "#98285f",
    fontWeight: 600,
  },
  tabs: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
    margin: "18px 0 26px",
  },
  tab: {
    border: "1px solid rgba(255,180,215,0.65)",
    background: "rgba(255,255,255,0.72)",
    backdropFilter: "blur(12px)",
    padding: "12px 18px",
    borderRadius: 16,
    cursor: "pointer",
    fontWeight: 700,
    color: "#a23b6d",
    boxShadow: "0 8px 18px rgba(255,111,177,0.08)",
  },
  tabActive: {
    color: "white",
    background: "linear-gradient(135deg, #ff7eb8, #c792ff)",
    boxShadow: "0 14px 30px rgba(255,111,177,0.24)",
    border: "1px solid transparent",
  },
  stack: {
    display: "grid",
    gap: 18,
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 16,
  },
  twoColumns: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: 18,
  },
  subjectGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: 18,
  },
  card: {
    background: "linear-gradient(180deg, rgba(255,255,255,0.82), rgba(255,249,252,0.86))",
    backdropFilter: "blur(18px)",
    borderRadius: 28,
    padding: 22,
    border: "1px solid rgba(255,255,255,0.94)",
    boxShadow: "0 18px 44px rgba(255,111,177,0.12)",
  },
  statCardHot: {
    background: "linear-gradient(135deg, rgba(255,130,188,0.18), rgba(255,255,255,0.9), rgba(199,146,255,0.14))",
  },
  sectionHeader: {
    display: "flex",
    gap: 14,
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
    flexWrap: "wrap",
  },
  sectionTitle: {
    margin: 0,
    fontSize: 22,
    color: "#871e59",
  },
  sectionSubtitle: {
    margin: "6px 0 0",
    color: "#a35b7f",
    fontSize: 14,
    lineHeight: 1.55,
  },
  centeredCardContent: {
    display: "flex",
    gap: 24,
    alignItems: "center",
    flexWrap: "wrap",
  },
  statLabel: {
    color: "#ad5a83",
    fontSize: 14,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 34,
    fontWeight: 800,
    color: "#871e59",
  },
  statHint: {
    marginTop: 8,
    color: "#ad5a83",
    fontSize: 14,
  },
  progressTrack: {
    width: "100%",
    height: 12,
    borderRadius: 999,
    background: "#ffe7f3",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
  },
  donutCenter: {
    position: "absolute",
    inset: 0,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },
  donutEmoji: {
    fontSize: 18,
    marginBottom: 2,
  },
  donutValue: {
    fontSize: 28,
    fontWeight: 800,
    color: "#871e59",
  },
  donutLabel: {
    color: "#ad5a83",
    fontSize: 13,
  },
  metricBlock: {
    marginBottom: 18,
  },
  metricTitle: {
    fontWeight: 700,
    marginBottom: 8,
    color: "#8c2d60",
  },
  metricMeta: {
    marginTop: 8,
    color: "#a35b7f",
    fontSize: 14,
  },
  barLabelRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 7,
  },
  barLabel: {
    fontWeight: 700,
    color: "#8c2d60",
  },
  barValue: {
    color: "#a35b7f",
    fontSize: 14,
  },
  barTrack: {
    height: 13,
    borderRadius: 999,
    background: "#fff0f7",
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 999,
    boxShadow: "0 6px 18px rgba(255,111,177,0.18)",
  },
  calendarGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
    gap: 8,
  },
  calendarItemWrap: {
    textAlign: "center",
  },
  calendarItem: {
    width: "100%",
    aspectRatio: "1 / 1",
    borderRadius: 11,
    minHeight: 28,
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.45)",
  },
  calendarText: {
    display: "block",
    marginTop: 4,
    fontSize: 11,
    color: "#a35b7f",
  },
  list: {
    display: "grid",
    gap: 12,
  },
  questList: {
    display: "grid",
    gap: 10,
  },
  questRow: {
    display: "flex",
    gap: 10,
    alignItems: "center",
    padding: 14,
    borderRadius: 18,
    background: "linear-gradient(135deg, rgba(255,251,253,0.95), rgba(255,238,247,0.95))",
    border: "1px solid rgba(255,200,225,0.75)",
  },
  checkRow: {
    display: "flex",
    gap: 10,
    alignItems: "center",
    padding: 12,
    borderRadius: 18,
    background: "linear-gradient(135deg, rgba(255,251,253,0.95), rgba(255,238,247,0.95))",
    border: "1px solid rgba(255,200,225,0.7)",
  },
  striked: {
    textDecoration: "line-through",
    color: "#cb77a3",
    opacity: 0.65,
  },
  sessionCard: {
    padding: 15,
    borderRadius: 20,
    background: "linear-gradient(135deg, rgba(255,253,254,0.98), rgba(255,241,248,0.98))",
    border: "1px solid rgba(255,204,228,0.78)",
    boxShadow: "0 12px 26px rgba(255,111,177,0.08)",
  },
  sessionTopRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "center",
    flexWrap: "wrap",
    marginBottom: 8,
  },
  sessionMeta: {
    color: "#aa6186",
    fontSize: 13,
  },
  sessionText: {
    color: "#7f2454",
    lineHeight: 1.65,
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "6px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 700,
  },
  inlineForm: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
    alignItems: "center",
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 16,
    border: "1px solid #ffc8e2",
    background: "rgba(255,255,255,0.96)",
    fontSize: 15,
    boxSizing: "border-box",
    outline: "none",
    color: "#7f2454",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.65)",
  },
  inputCompact: {
    padding: "10px 12px",
    borderRadius: 14,
    border: "1px solid #ffc8e2",
    background: "rgba(255,255,255,0.96)",
    fontSize: 14,
    color: "#7f2454",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 12,
  },
  formGrid4: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 12,
  },
  primaryButton: {
    border: "none",
    background: "linear-gradient(135deg, #ff7eb8, #c792ff)",
    color: "white",
    padding: "12px 16px",
    borderRadius: 16,
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 14px 26px rgba(255,111,177,0.22)",
  },
  secondaryButton: {
    border: "1px solid rgba(255,190,220,0.75)",
    background: "rgba(255,255,255,0.84)",
    color: "#a63670",
    padding: "12px 16px",
    borderRadius: 16,
    fontWeight: 700,
    cursor: "pointer",
    backdropFilter: "blur(10px)",
  },
  chapterList: {
    display: "grid",
    gap: 10,
    marginTop: 16,
  },
  chapterRow: {
    display: "flex",
    gap: 10,
    alignItems: "center",
    padding: 12,
    borderRadius: 18,
    background: "linear-gradient(135deg, rgba(255,252,254,0.96), rgba(255,238,247,0.96))",
    border: "1px solid rgba(255,204,228,0.75)",
  },
  taskRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: 14,
    alignItems: "center",
    padding: 14,
    borderRadius: 20,
    background: "linear-gradient(135deg, rgba(255,253,254,0.98), rgba(255,241,248,0.98))",
    border: "1px solid rgba(255,204,228,0.78)",
    flexWrap: "wrap",
    boxShadow: "0 12px 24px rgba(255,111,177,0.08)",
  },
  taskLeft: {
    display: "flex",
    gap: 12,
    alignItems: "flex-start",
    flex: 1,
  },
  taskMetaRow: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
    marginTop: 6,
    alignItems: "center",
  },
  muted: {
    color: "#aa6186",
    fontSize: 13,
  },
  deleteButton: {
    border: "none",
    background: "linear-gradient(135deg, #ffe4ef, #fff0f7)",
    color: "#b43672",
    padding: "10px 12px",
    borderRadius: 14,
    fontWeight: 700,
    cursor: "pointer",
    border: "1px solid rgba(255,195,221,0.7)",
  },
  historyRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 14,
    padding: 14,
    borderRadius: 20,
    background: "linear-gradient(135deg, rgba(255,253,254,0.98), rgba(255,241,248,0.98))",
    border: "1px solid rgba(255,204,228,0.78)",
    flexWrap: "wrap",
  },
  historyMain: {
    flex: 1,
    minWidth: 240,
  },
  empty: {
    color: "#a45f82",
    padding: 14,
    borderRadius: 18,
    background: "linear-gradient(135deg, rgba(255,250,253,0.98), rgba(255,241,248,0.95))",
    border: "1px solid rgba(255,204,228,0.7)",
  },
  mascotCard: {
    minWidth: 180,
    padding: "16px 18px",
    borderRadius: 24,
    background: "linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,236,246,0.95))",
    border: "1px solid rgba(255,198,223,0.8)",
    boxShadow: "0 16px 30px rgba(255,111,177,0.12)",
    textAlign: "center",
  },
  mascotFace: {
    fontSize: 34,
    marginBottom: 6,
  },
  mascotText: {
    color: "#aa6186",
    fontSize: 13,
    fontWeight: 600,
  },
  sparkleBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "8px 12px",
    borderRadius: 999,
    background: "rgba(255,255,255,0.88)",
    color: "#b43572",
    fontWeight: 700,
    fontSize: 12,
    border: "1px solid rgba(255,200,225,0.82)",
    boxShadow: "0 8px 18px rgba(255,111,177,0.08)",
  },
  rewardRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 18,
    border: "1px solid rgba(255,200,225,0.76)",
  },
  rewardUnlocked: {
    background: "linear-gradient(135deg, rgba(255,255,255,0.98), rgba(255,231,243,0.98))",
    boxShadow: "0 12px 24px rgba(255,111,177,0.09)",
  },
  rewardLocked: {
    background: "rgba(255,255,255,0.66)",
    opacity: 0.72,
  },
  rewardTitle: {
    fontWeight: 700,
    color: "#871e59",
    marginBottom: 4,
  },
  rewardIcon: {
    fontSize: 24,
  },
};
