import { useState, useRef } from "react";

const COURSES = {
  physics: {
    id: "physics", name: "AP Physics 1", icon: "⚛️", color: "#00d4ff", accent: "#006688",
    examStructure: {
      mcqCount: 40, mcqTime: "80 min", mcqPct: 50,
      frqCount: 4, frqTime: "100 min", frqPct: 50,
      totalTime: "3 hr",
      scoreNote: "50% MCQ · 50% FRQ · No guessing penalty",
      // Composite out of 100 — cutoffs based on 2023-2025 College Board data
      apCutoffs: { 5: 70, 4: 54, 3: 40, 2: 25 },
    },
    units: [
      { id: 1, name: "Kinematics", examWeight: "10–15%", topics: ["Scalars and vectors in one dimension", "Displacement, velocity, and acceleration", "Representing motion", "Reference frames and relative motion", "Vectors and motion in two dimensions"] },
      { id: 2, name: "Force and Translational Dynamics", examWeight: "18–23%", topics: ["Systems and center of mass", "Forces and free-body diagrams", "Newton's Third Law", "Newton's First Law", "Newton's Second Law", "Gravitational force", "Kinetic and static friction", "Spring forces", "Circular motion"] },
      { id: 3, name: "Work, Energy, and Power", examWeight: "18–23%", topics: ["Translational kinetic energy", "Work", "Potential energy", "Conservation of energy", "Power"] },
      { id: 4, name: "Linear Momentum", examWeight: "10–15%", topics: ["Linear momentum", "Change in momentum and impulse", "Conservation of linear momentum", "Elastic and inelastic collisions"] },
      { id: 5, name: "Torque and Rotational Dynamics", examWeight: "10–15%", topics: ["Rotational kinematics", "Connecting linear and rotational motion", "Torque", "Rotational inertia", "Rotational equilibrium and Newton's First Law in rotational form", "Newton's Second Law in rotational form"] },
      { id: 6, name: "Energy and Momentum of Rotating Systems", examWeight: "5–8%", topics: ["Rotational kinetic energy", "Torque and work", "Angular momentum and angular impulse", "Conservation of angular momentum", "Rolling", "Motion of orbiting satellites"] },
      { id: 7, name: "Oscillations", examWeight: "5–8%", topics: ["Defining simple harmonic motion (SHM)", "Frequency and period of SHM", "Representing and analyzing SHM", "Energy of simple harmonic oscillators"] },
      { id: 8, name: "Fluids", examWeight: "10–15%", topics: ["Internal structure and density", "Pressure", "Fluids and Newton's laws", "Fluids and conservation laws"] },
    ],
  },
  stats: {
    id: "stats", name: "AP Statistics", icon: "📊", color: "#ff6b35", accent: "#993300",
    examStructure: {
      mcqCount: 40, mcqTime: "90 min", mcqPct: 50,
      frqCount: 6, frqTime: "90 min", frqPct: 50,
      totalTime: "3 hr",
      scoreNote: "50% MCQ · 50% FRQ · No guessing penalty",
      // Composite out of 100 — cutoffs based on 2023-2025 College Board data
      apCutoffs: { 5: 65, 4: 50, 3: 37, 2: 25 },
    },
    units: [
      { id: 1, name: "Exploring One-Variable Data", examWeight: "15–23%", topics: ["Variation in categorical and quantitative variables", "Representing data using tables or graphs", "Calculating and interpreting statistics", "Describing and comparing distributions of data", "The normal distribution"] },
      { id: 2, name: "Exploring Two-Variable Data", examWeight: "5–7%", topics: ["Comparing representations of 2 categorical variables", "Calculating statistics for 2 categorical variables", "Representing bivariate quantitative data using scatter plots", "Describing associations in bivariate data and interpreting correlation", "Linear regression models", "Residuals and residual plots", "Departures from linearity"] },
      { id: 3, name: "Collecting Data", examWeight: "12–15%", topics: ["Planning a study", "Sampling methods", "Sources of bias in sampling methods", "Designing an experiment", "Interpreting the results of an experiment"] },
      { id: 4, name: "Probability, Random Variables, and Probability Distributions", examWeight: "10–20%", topics: ["Using simulation to estimate probabilities", "Calculating the probability of a random event", "Random variables and probability distributions", "The binomial distribution", "The geometric distribution"] },
      { id: 5, name: "Sampling Distributions", examWeight: "7–12%", topics: ["Variation in statistics for samples collected from the same population", "The central limit theorem", "Biased and unbiased point estimates", "Sampling distributions for sample proportions", "Sampling distributions for sample means"] },
      { id: 6, name: "Inference for Categorical Data: Proportions", examWeight: "12–15%", topics: ["Constructing and interpreting a confidence interval for a population proportion", "Setting up and carrying out a test for a population proportion", "Interpreting a p-value and justifying a claim about a population proportion", "Type I and Type II errors in significance testing", "Confidence intervals and tests for the difference of 2 proportions"] },
      { id: 7, name: "Inference for Quantitative Data: Means", examWeight: "10–18%", topics: ["Constructing and interpreting a confidence interval for a population mean", "Setting up and carrying out a test for a population mean", "Interpreting a p-value and justifying a claim about a population mean", "Confidence intervals and tests for the difference of 2 population means"] },
      { id: 8, name: "Inference for Categorical Data: Chi-Square", examWeight: "2–5%", topics: ["The chi-square test for goodness of fit", "The chi-square test for homogeneity", "The chi-square test for independence", "Selecting an appropriate inference procedure for categorical data"] },
      { id: 9, name: "Inference for Quantitative Data: Slopes", examWeight: "2–5%", topics: ["Confidence intervals for the slope of a regression model", "Setting up and carrying out a test for the slope of a regression model", "Selecting an appropriate inference procedure"] },
    ],
  },
};

const DIFFICULTY_LABELS = ["Foundational", "Medium", "Hard", "AP Exam Level"];
const DIFFICULTY_COLORS = ["#22c55e", "#eab308", "#f97316", "#ef4444"];

function ScoreRing({ score, size = 72 }) {
  const r = size / 2 - 7;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const color = score >= 80 ? "#22c55e" : score >= 60 ? "#eab308" : "#ef4444";
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)", flexShrink: 0 }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="5" />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="5"
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        style={{ transition: "stroke-dasharray 0.9s ease" }} />
      <text x={size/2} y={size/2} textAnchor="middle" dominantBaseline="middle"
        fill="white" fontSize="13" fontWeight="800"
        style={{ transform: "rotate(90deg)", transformOrigin: `${size/2}px ${size/2}px` }}>
        {score}%
      </text>
    </svg>
  );
}

function Dots({ color = "#00d4ff" }) {
  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center", padding: "20px 0" }}>
      {[0,1,2].map(i => (
        <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: color,
          animation: `apBounce 1.2s ease-in-out ${i*0.2}s infinite` }} />
      ))}
    </div>
  );
}

export default function APPrepApp() {
  const [screen, setScreen] = useState("home");
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [qType, setQType] = useState("mcq"); // mcq | frq
  const [mcqSubType, setMcqSubType] = useState("calculation"); // calculation | conceptual
  const [difficulty, setDifficulty] = useState(1);
  const [question, setQuestion] = useState(null);
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [frqAnswer, setFrqAnswer] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [scores, setScores] = useState(() => {
    try { return JSON.parse(localStorage.getItem("apScores3") || "{}"); } catch { return {}; }
  });
  const [sessionStats, setSessionStats] = useState({ correct: 0, total: 0 });
  const [history, setHistory] = useState([]);
  const frqRef = useRef(null);

  const course = selectedCourse ? COURSES[selectedCourse] : null;

  const saveScore = (courseId, unitId, correct) => {
    setScores(prev => {
      const key = `${courseId}-${unitId}`;
      const ex = prev[key] || { correct: 0, total: 0 };
      const next = { ...prev, [key]: { correct: ex.correct + (correct ? 1 : 0), total: ex.total + 1 } };
      try { localStorage.setItem("apScores3", JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const getUnitScore = (cId, uId) => {
    const s = scores[`${cId}-${uId}`];
    return (!s || !s.total) ? null : Math.round((s.correct / s.total) * 100);
  };

  const getOverall = (cId) => {
    let c = 0, t = 0;
    COURSES[cId].units.forEach(u => {
      const s = scores[`${cId}-${u.id}`];
      if (s) { c += s.correct; t += s.total; }
    });
    return t ? Math.round((c / t) * 100) : null;
  };

  const getProjectedAPScore = (cId, mastery) => {
    if (mastery === null) return null;
    const cuts = COURSES[cId].examStructure.apCutoffs;
    if (mastery >= cuts[5]) return 5;
    if (mastery >= cuts[4]) return 4;
    if (mastery >= cuts[3]) return 3;
    if (mastery >= cuts[2]) return 2;
    return 1;
  };

  const generateQuestion = async () => {
    setLoading(true);
    setFeedback(null);
    setSelectedChoice(null);
    setFrqAnswer("");
    setQuestion(null);
    setShowSolution(false);
    setShowHint(false);

    const unitData = course.units.find(u => u.id === selectedUnit);
    const isConceptual = qType === "mcq" && mcqSubType === "conceptual";
    const isMCQ = qType === "mcq" && mcqSubType === "calculation";
    const diffLabel = DIFFICULTY_LABELS[difficulty];
    const topicsStr = unitData.topics.join("; ");

    // On the real AP exam, ~70% of MCQs are stimulus-based. Weight accordingly.
    const stimOptions = difficulty === 0
      ? ["standalone","standalone","standalone","scenario"]  // easy: mostly standalone
      : difficulty === 1
      ? ["scenario","scenario","graph","table","standalone"]  // medium: mix
      : ["graph","table","scenario","diagram","graph","table"]; // hard/AP: mostly stimulus
    const stimType = stimOptions[Math.floor(Math.random() * stimOptions.length)];

    const mcqBlock = `You are a veteran AP exam question writer. Generate ONE stimulus-based multiple-choice question with EXACTLY 5 answer choices (A)–(E), modeled on real AP exam questions.

STIMULUS TYPE: "${stimType}"
CRITICAL — this question MUST use a stimulus. Build the question around it:
- "scenario": 2-3 sentence real-world scenario with specific numeric values. Physics: describe an object/system in motion or under forces. Stats: describe a study, dataset, or real-world context.
- "graph": Describe a graph FULLY in words (e.g. "A velocity-time graph shows a straight line starting at v = 4 m/s at t = 0 and decreasing to v = 0 m/s at t = 8 s."). The question asks about the graph.
- "table": Present a small data table using | col | format. Physics: position/velocity/time data. Stats: frequency table, two-way table, regression output.
- "diagram": Describe a physical setup or statistical design in words (e.g. "A 5 kg block rests on a frictionless incline angled 30° above horizontal. A string attached to the block runs parallel to the incline.").

STRICT RULES:
- The stimulus comes FIRST, then the question. The question cannot be answered without the stimulus.
- Verify the correct answer yourself with full calculation. Be 100% certain.
- Wrong choices MUST reflect real student errors (sign mistakes, wrong formula, misread graph, unit errors).
- One unambiguous correct answer.
- Difficulty: ${difficulty === 0 ? "EASY — one-step, uses stimulus directly, no tricks" : difficulty === 1 ? "Medium — 2 steps, requires interpreting the stimulus" : difficulty === 2 ? "Hard — multi-step, requires synthesizing the stimulus with a formula" : "AP EXAM LEVEL — complex stimulus, requires multi-concept synthesis"}

Return ONLY raw JSON, no markdown, no code fences:
{
  "stimulusType": "${stimType}",
  "stimulus": "The FULL stimulus text. For graphs: describe every detail (axes labels, shape, key values). For tables: use | col | format. This must be complete enough to answer the question.",
  "questionText": "The question asked about the stimulus. Short and focused.",
  "choices": {"A":"complete text","B":"complete text","C":"complete text","D":"complete text","E":"complete text"},
  "correctChoice": "B",
  "explanation": "DEFINITIVE. Correct answer: show full calculation or reasoning using the stimulus. Each wrong choice: explain the specific error that leads there.",
  "commonMistakes": "The most frequent error students make on this stimulus type",
  "hint": "Strategic nudge without revealing the answer"
}`;

    const concStimOptions = difficulty <= 1
      ? ["student-claim","what-if","scenario","graph"]
      : ["graph","student-claim","experimental-result","graph","scenario"];
    const concStimType = concStimOptions[Math.floor(Math.random() * concStimOptions.length)];

    const conceptualBlock = `You are a veteran AP exam question writer. Generate ONE stimulus-based conceptual question — NO calculation required.

STIMULUS TYPE: "${concStimType}"
- "student-claim": A student makes a claim about a concept. "A student states that [claim]. Which of the following best explains why the student is [correct/incorrect]?"
- "what-if": Describe a scenario, then ask what changes when one variable is altered. "In the setup described, if [X] is doubled, what happens to [Y]?"
- "scenario": A 2-sentence real-world description, then ask about the underlying concept.
- "graph": Describe a graph in FULL detail (axes, shape, slope, intercepts, key features). Ask a conceptual interpretation question about it.
- "experimental-result": Describe an experiment and its result. Ask what can be concluded or what explains the result.

THE STIMULUS IS REQUIRED. Do not make a standalone question.
Physics: use motion graphs (v-t, x-t, a-t), force diagrams, circuit descriptions, wave setups.
Stats: use dotplots, histograms, residual plots, two-way tables, or study designs.

STRICT RULES:
- No calculation. Pure reasoning.
- Difficulty: ${diffLabel}${difficulty === 0 ? " — one basic concept" : difficulty === 1 ? " — connect two ideas using the stimulus" : " — requires deep conceptual reasoning about the stimulus"}

Return ONLY raw JSON, no markdown, no code fences:
{
  "stimulusType": "${concStimType}",
  "stimulus": "Full stimulus text. For graphs: describe every axis, every segment, key values. MUST be enough to answer the question.",
  "questionText": "The conceptual question. Short and sharp.",
  "choices": {"A":"complete text","B":"complete text","C":"complete text","D":"complete text","E":"complete text"},
  "correctChoice": "C",
  "explanation": "DEFINITIVE. Correct choice: full conceptual reasoning. Each wrong choice: the specific misconception it represents.",
  "commonMistakes": "The core misconception on this stimulus/concept type",
  "hint": "Strategic nudge without giving away the answer"
}`;

    const frqStimOptions = difficulty <= 1
      ? ["scenario","data-table","scenario"]
      : ["data-table","graph-description","experimental","scenario","graph-description"];
    const frqStimType = frqStimOptions[Math.floor(Math.random() * frqStimOptions.length)];

    const frqBlock = `You are a veteran AP exam free-response question writer. Generate ONE single-part FRQ built around a stimulus, like a real AP exam question part.

STIMULUS TYPE: "${frqStimType}" — the question MUST be built around this stimulus:
- "scenario": 2-4 sentence real-world narrative with specific numeric values. Physics: object dynamics, energy, collisions. Stats: sampling design, study results, experimental conclusions.
- "data-table": a small inline data table using | col | format. Ask the student to use it (calculate slope, find mean, interpret pattern, etc.).
- "graph-description": Describe a graph in FULL detail (axes with units, shape, specific data points or features). Ask one focused analysis task.
- "experimental": Describe an experiment (setup, procedure, data collected). Ask one analysis/conclusion question.

THE STIMULUS MUST CONTAIN ALL INFORMATION NEEDED to answer the question.
Real AP Physics FRQ style: state the formula, substitute, show units, justify.
Real AP Stats FRQ style: state hypotheses or conditions, calculate, interpret in context of the problem.

STRICT RULES:
- SINGLE focused task.
- Verify all math. Be definitive.
- Difficulty "${diffLabel}": ${difficulty===3?"AP exam complexity — stimulus requires synthesis across concepts":difficulty===2?"2-3 step analysis of the stimulus":difficulty===1?"direct one-step use of the stimulus":"EASY — read one value from stimulus, apply one formula"}

Return ONLY raw JSON, no markdown, no code fences:
{
  "stimulusType": "${frqStimType}",
  "stimulus": "FULL stimulus. Tables: use | col | format with header and data rows. Graphs: describe all axes, scale, and shape in detail. Scenarios: give all needed numeric values.",
  "questionText": "The single question/task. Must reference the stimulus explicitly.",
  "solution": "Complete solution. Physics: formula → substitution → answer + units. Stats: full sentence interpreting in context. Show ALL steps.",
  "rubricNotes": "What specifically earns points on the AP rubric for this type of response.",
  "commonMistakes": "Most common error on this stimulus/FRQ type",
  "hint": "Strategic hint without giving the answer"
}`;

    const questionTypeLabel = isConceptual ? "Conceptual MCQ (No Calculation)" : isMCQ ? "MCQ (Calculation)" : "FRQ Single Part";
    const block = isConceptual ? conceptualBlock : isMCQ ? mcqBlock : frqBlock;

    const prompt = `You are an expert AP exam item writer with 15 years of experience writing College Board questions.
Course: ${course.name}
Unit ${unitData.id}: ${unitData.name}
Exam Weight: ${unitData.examWeight} of the AP score
Official AP Topics for this unit: ${topicsStr}
Question Type: ${questionTypeLabel}
Difficulty: ${diffLabel}

${block}`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1500,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      const text = data.content.map(b => b.text || "").join("");
      const clean = text.replace(/```json|```/g, "").trim();
      setQuestion({ ...JSON.parse(clean), type: qType });
    } catch {
      setQuestion({ type: qType, questionText: "Failed to generate question. Please try again.", choices: {A:"",B:"",C:"",D:"",E:""}, correctChoice: "A", explanation: "", solution: "", keyFormulas: [], commonMistakes: "", hint: "" });
    }
    setLoading(false);
    if (qType === "frq") setTimeout(() => frqRef.current?.focus(), 120);
  };

  const gradeFRQ = async () => {
    if (!frqAnswer.trim()) return;
    setLoading(true);
    const prompt = `You are an AP exam reader grading a student free-response answer.

Course: ${course.name}
Question: ${question.questionText}
Model Solution: ${question.solution}
Rubric Notes: ${question.rubricNotes || ""}
Student Answer: ${frqAnswer}

Award partial credit generously for correct reasoning even with minor errors. A score of 70+ means passing/correct.
Return ONLY valid JSON:
{
  "score": 0-100,
  "partFeedback": ["specific feedback on part (a)", "specific feedback on part (b)", "specific feedback on part (c)"],
  "overallFeedback": "2-3 sentences: what was strong and what to improve",
  "apReaderTip": "One precise thing AP readers look for that earns or loses points on this exact FRQ type"
}`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 900,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      const text = data.content.map(b => b.text || "").join("");
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setFeedback(parsed);
      const correct = parsed.score >= 70;
      saveScore(selectedCourse, selectedUnit, correct);
      setSessionStats(s => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }));
      const unitName = course.units.find(u => u.id === selectedUnit)?.name;
      setHistory(h => [{ q: question.questionText.slice(0, 80), score: parsed.score, type: "FRQ", unit: unitName }, ...h.slice(0, 9)]);
    } catch {
      setFeedback({ score: 0, partFeedback: [], overallFeedback: "Error grading. Please try again.", apReaderTip: "" });
    }
    setLoading(false);
  };

  const submitMCQ = (choice) => {
    if (selectedChoice !== null) return;
    setSelectedChoice(choice);
    const correct = choice === question.correctChoice;
    saveScore(selectedCourse, selectedUnit, correct);
    setSessionStats(s => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }));
    const unitName = course.units.find(u => u.id === selectedUnit)?.name;
    setHistory(h => [{ q: question.questionText.slice(0, 80), score: correct ? 100 : 0, type: "MCQ", unit: unitName }, ...h.slice(0, 9)]);
  };

  const nextQuestion = () => {
    setQuestion(null); setFeedback(null); setSelectedChoice(null); setFrqAnswer(""); setShowSolution(false); setShowHint(false);
    setTimeout(generateQuestion, 80);
  };

  const bg = "linear-gradient(160deg, #07091a 0%, #0c1428 60%, #07091a 100%)";
  const baseFont = "'Palatino Linotype','Book Antiqua',Palatino,serif";
  const globalCSS = `
    @keyframes apBounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-8px)}}
    @keyframes apFade{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
    @keyframes apSlide{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)}}
    .ap-card{transition:transform 0.2s,box-shadow 0.2s;cursor:pointer;}
    .ap-card:hover{transform:translateY(-4px);box-shadow:0 10px 36px rgba(0,0,0,0.4);}
    .ap-row:hover{transform:translateX(5px);}
    .ap-btn{border:none;cursor:pointer;transition:all 0.18s;}
    .ap-btn:hover{filter:brightness(1.16);transform:translateY(-1px);}
    .ap-btn:active{transform:translateY(0);}
    .choice-btn{border:none;text-align:left;width:100%;transition:all 0.14s;}
    .choice-btn:not([disabled]):hover{filter:brightness(1.1);}
    details summary{list-style:none;}
    details summary::-webkit-details-marker{display:none;}
  `;

  // ══════════════════════════════
  // HOME
  // ══════════════════════════════
  if (screen === "home") return (
    <div style={{ minHeight: "100vh", background: bg, fontFamily: baseFont, color: "white", padding: "44px 20px" }}>
      <style>{globalCSS}</style>
      <div style={{ maxWidth: 680, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 52, animation: "apFade 0.6s ease" }}>
          <div style={{ fontSize: 12, letterSpacing: 7, color: "#4a5568", textTransform: "uppercase", marginBottom: 14 }}>Score a 5 · AI-Powered</div>
          <h1 style={{ fontSize: 58, fontWeight: 900, margin: 0, background: "linear-gradient(110deg,#00d4ff 0%,#7b61ff 48%,#ff6b35 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", lineHeight: 1.1 }}>AP Prep Pro</h1>
          <p style={{ color: "#64748b", fontSize: 15, marginTop: 14 }}>Real MCQ & FRQ practice · AI grading · Unit mastery tracking</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {Object.values(COURSES).map((c, i) => {
            const overall = getOverall(c.id);
            const started = c.units.filter(u => scores[`${c.id}-${u.id}`]?.total > 0).length;
            return (
              <div key={c.id} className="ap-card" onClick={() => { setSelectedCourse(c.id); setScreen("course"); setSessionStats({ correct: 0, total: 0 }); }}
                style={{ background: "rgba(255,255,255,0.035)", border: `1px solid ${c.color}28`, borderRadius: 22, padding: 24, animation: `apFade 0.6s ease ${i * 0.15}s both` }}>
                {/* Header */}
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: 36, marginBottom: 6 }}>{c.icon}</div>
                    <h2 style={{ margin: "0 0 3px", fontSize: 19, color: c.color, fontWeight: 800 }}>{c.name}</h2>
                    <p style={{ color: "#4a5568", margin: 0, fontSize: 11 }}>{c.units.length} units · {started}/{c.units.length} started</p>
                  </div>
                  {overall !== null && <ScoreRing score={overall} size={58} />}
                </div>
                {/* Exam structure mini row */}
                <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
                  <span style={{ background: `${c.color}15`, borderRadius: 8, padding: "5px 10px", fontSize: 10, color: "#94a3b8" }}>
                    <span style={{ color: c.color, fontWeight: 700 }}>{c.examStructure.mcqPct}%</span> MCQ · {c.examStructure.mcqCount}Q
                  </span>
                  <span style={{ background: `${c.color}15`, borderRadius: 8, padding: "5px 10px", fontSize: 10, color: "#94a3b8" }}>
                    <span style={{ color: c.color, fontWeight: 700 }}>{c.examStructure.frqPct}%</span> FRQ · {c.examStructure.frqCount}Q
                  </span>
                  <span style={{ background: `${c.color}15`, borderRadius: 8, padding: "5px 10px", fontSize: 10, color: "#94a3b8" }}>{c.examStructure.totalTime}</span>
                </div>
                {/* Projected AP score */}
                {(() => {
                  const projected = getProjectedAPScore(c.id, overall);
                  const cuts = c.examStructure.apCutoffs;
                  const scoreColors = { 5: "#22c55e", 4: "#86efac", 3: "#eab308", 2: "#f97316", 1: "#ef4444" };
                  const scoreLabels = { 5: "Extremely Well Qualified", 4: "Well Qualified", 3: "Qualified", 2: "Possibly Qualified", 1: "No Recommendation" };
                  if (overall === null) return (
                    <div style={{ background: "rgba(0,0,0,0.2)", borderRadius: 12, padding: "12px 14px" }}>
                      <div style={{ fontSize: 10, color: "#4a5568", marginBottom: 4 }}>Projected AP Score</div>
                      <div style={{ fontSize: 13, color: "#374151" }}>Start practicing to see your projected score →</div>
                    </div>
                  );
                  const nextScore = projected < 5 ? projected + 1 : null;
                  const nextCut = nextScore ? cuts[nextScore] : null;
                  const ptsNeeded = nextCut ? nextCut - overall : null;
                  return (
                    <div style={{ background: "rgba(0,0,0,0.25)", border: `1px solid ${scoreColors[projected]}33`, borderRadius: 12, padding: "14px 16px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                        <div>
                          <div style={{ fontSize: 10, color: "#64748b", marginBottom: 3 }}>Projected AP Score</div>
                          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                            <span style={{ fontSize: 44, fontWeight: 900, color: scoreColors[projected], lineHeight: 1 }}>{projected}</span>
                            <div>
                              <div style={{ fontSize: 11, color: scoreColors[projected], fontWeight: 700 }}>{scoreLabels[projected]}</div>
                              <div style={{ fontSize: 10, color: "#64748b" }}>based on {overall}% mastery</div>
                            </div>
                          </div>
                        </div>
                        {/* 1-5 scale dots */}
                        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                          {[1,2,3,4,5].map(s => (
                            <div key={s} style={{ width: s === projected ? 12 : 8, height: s === projected ? 12 : 8, borderRadius: "50%",
                              background: s <= projected ? scoreColors[projected] : "rgba(255,255,255,0.1)",
                              transition: "all 0.3s", boxShadow: s === projected ? `0 0 8px ${scoreColors[projected]}` : "none" }} />
                          ))}
                        </div>
                      </div>
                      {/* Score thresholds */}
                      <div style={{ display: "flex", gap: 4, marginBottom: ptsNeeded ? 8 : 0 }}>
                        {[5,4,3,2,1].map(s => (
                          <div key={s} style={{ flex: 1, textAlign: "center", padding: "4px 2px", borderRadius: 6,
                            background: s === projected ? `${scoreColors[s]}22` : "rgba(255,255,255,0.03)",
                            border: `1px solid ${s === projected ? scoreColors[s] + "55" : "rgba(255,255,255,0.06)"}` }}>
                            <div style={{ fontSize: 13, fontWeight: s === projected ? 800 : 400, color: s === projected ? scoreColors[s] : "#4a5568" }}>{s}</div>
                            <div style={{ fontSize: 8, color: "#374151" }}>{s === 1 ? "0" : cuts[s]}+</div>
                          </div>
                        ))}
                      </div>
                      {ptsNeeded !== null && (
                        <div style={{ fontSize: 11, color: "#64748b" }}>
                          📈 <span style={{ color: scoreColors[nextScore], fontWeight: 700 }}>+{ptsNeeded}%</span> mastery needed for a <span style={{ color: scoreColors[nextScore], fontWeight: 700 }}>{nextScore}</span>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 28, display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, animation: "apFade 0.7s ease 0.3s both" }}>
          {[["🔘","MCQ Practice","5-choice · real AP style"],["✍️","FRQ Practice","Multi-part · AI-graded"],["📊","Mastery Tracking","Per-unit score goals"]].map(([icon,t,s]) => (
            <div key={t} style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "16px 12px", textAlign: "center" }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{icon}</div>
              <div style={{ fontSize: 13, fontWeight: 700 }}>{t}</div>
              <div style={{ fontSize: 10, color: "#4a5568", marginTop: 3 }}>{s}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ══════════════════════════════
  // COURSE (unit list)
  // ══════════════════════════════
  if (screen === "course") return (
    <div style={{ minHeight: "100vh", background: bg, fontFamily: baseFont, color: "white", padding: "30px 20px" }}>
      <style>{globalCSS}</style>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        <button className="ap-btn" onClick={() => setScreen("home")} style={{ background: "rgba(255,255,255,0.06)", color: "#94a3b8", borderRadius: 9, padding: "8px 18px", fontSize: 13, marginBottom: 24 }}>← Home</button>

        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
          <span style={{ fontSize: 36 }}>{course.icon}</span>
          <div>
            <h1 style={{ margin: 0, fontSize: 26, color: course.color, fontWeight: 800 }}>{course.name}</h1>
            <p style={{ margin: 0, color: "#64748b", fontSize: 13 }}>Select a unit · Target 80%+ mastery for a 5</p>
          </div>
        </div>

        {sessionStats.total > 0 && (
          <div style={{ background: `${course.color}10`, border: `1px solid ${course.color}28`, borderRadius: 12, padding: "11px 18px", marginBottom: 18, display: "flex", gap: 24 }}>
            <div><span style={{ color: course.color, fontWeight: 800 }}>{sessionStats.total}</span> <span style={{ color: "#64748b", fontSize: 13 }}>this session</span></div>
            <div><span style={{ color: "#22c55e", fontWeight: 800 }}>{Math.round((sessionStats.correct / sessionStats.total) * 100)}%</span> <span style={{ color: "#64748b", fontSize: 13 }}>accuracy</span></div>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
          {course.units.map((unit, i) => {
            const score = getUnitScore(course.id, unit.id);
            const s = scores[`${course.id}-${unit.id}`];
            const borderCol = score === null ? "rgba(255,255,255,0.07)" : score >= 80 ? "#22c55e28" : score >= 60 ? "#eab30828" : "#ef444428";
            return (
              <div key={unit.id} className="ap-card ap-row"
                onClick={() => { setSelectedUnit(unit.id); setScreen("unit"); setQuestion(null); setFeedback(null); setSelectedChoice(null); setFrqAnswer(""); }}
                style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${borderCol}`, borderRadius: 14, padding: "14px 18px", display: "flex", justifyContent: "space-between", alignItems: "center", animation: `apFade 0.5s ease ${i * 0.04}s both`, transition: "transform 0.18s" }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                    <span style={{ color: course.color, fontSize: 10, fontWeight: 800, letterSpacing: 1 }}>UNIT {unit.id}</span>
                    <span style={{ fontSize: 14, fontWeight: 700 }}>{unit.name}</span>
                    {score >= 80 && <span style={{ fontSize: 12 }}>✅</span>}
                    {unit.examWeight && <span style={{ background: `${course.color}18`, color: course.color, fontSize: 9, fontWeight: 800, padding: "1px 7px", borderRadius: 20 }}>{unit.examWeight}</span>}
                  </div>
                  <div style={{ color: "#4a5568", fontSize: 11 }}>{unit.topics.slice(0, 2).join(" · ")}{unit.topics.length > 2 ? ` +${unit.topics.length - 2}` : ""}</div>
                </div>
                <div style={{ textAlign: "right", minWidth: 62, marginLeft: 12 }}>
                  {score !== null ? (
                    <><div style={{ fontSize: 20, fontWeight: 900, color: score >= 80 ? "#22c55e" : score >= 60 ? "#eab308" : "#ef4444" }}>{score}%</div>
                    <div style={{ fontSize: 10, color: "#4a5568" }}>{s?.total || 0} done</div></>
                  ) : <div style={{ fontSize: 12, color: "#374151" }}>Start →</div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  // ══════════════════════════════
  // UNIT PRACTICE
  // ══════════════════════════════
  if (screen === "unit") {
    const unitData = course.units.find(u => u.id === selectedUnit);
    const unitScore = getUnitScore(course.id, selectedUnit);
    const mcqAnswered = (question?.type === "mcq" || question?.type === "conceptual") && selectedChoice !== null;
    const isCorrectMCQ = mcqAnswered && selectedChoice === question.correctChoice;
    const frqDone = feedback !== null;

    return (
      <div style={{ minHeight: "100vh", background: bg, fontFamily: baseFont, color: "white", padding: "26px 16px 70px" }}>
        <style>{globalCSS + `textarea:focus{outline:2px solid ${course.color}55;border-color:${course.color}88;}`}</style>
        <div style={{ maxWidth: 740, margin: "0 auto" }}>

          {/* Top bar */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <button className="ap-btn" onClick={() => setScreen("course")} style={{ background: "rgba(255,255,255,0.06)", color: "#94a3b8", borderRadius: 9, padding: "7px 16px", fontSize: 13 }}>← Units</button>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              {sessionStats.total > 0 && <div style={{ fontSize: 12, color: "#64748b" }}>{sessionStats.correct}/{sessionStats.total} ✓</div>}
              {unitScore !== null && <div style={{ fontSize: 12, fontWeight: 700, color: unitScore >= 80 ? "#22c55e" : "#eab308" }}>{unitScore}% mastery</div>}
              <button className="ap-btn" onClick={() => setShowHistory(!showHistory)} style={{ background: "rgba(255,255,255,0.06)", color: "#94a3b8", borderRadius: 9, padding: "7px 12px", fontSize: 12 }}>📋</button>
            </div>
          </div>

          {/* Unit header */}
          <div style={{ marginBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
              <span style={{ color: course.color, fontSize: 10, fontWeight: 800, letterSpacing: 2 }}>UNIT {selectedUnit} · {course.name.toUpperCase()}</span>
              {unitData.examWeight && <span style={{ background: `${course.color}18`, color: course.color, fontSize: 9, fontWeight: 800, padding: "1px 8px", borderRadius: 20 }}>{unitData.examWeight} of exam</span>}
            </div>
            <h2 style={{ margin: "0 0 10px", fontSize: 21, fontWeight: 800 }}>{unitData.name}</h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
              {unitData.topics.map((t, i) => (
                <span key={i} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: "2px 9px", fontSize: 10, color: "#64748b" }}>{t}</span>
              ))}
            </div>
          </div>

          {/* Controls */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 18 }}>
            {/* Question type */}
            <div style={{ background: "rgba(255,255,255,0.035)", borderRadius: 14, padding: 14 }}>
              <div style={{ fontSize: 9, color: "#64748b", letterSpacing: 2, textTransform: "uppercase", marginBottom: 9 }}>Question Type</div>
              <div style={{ display: "flex", gap: 8, marginBottom: qType === "mcq" ? 10 : 0 }}>
                {[{id:"mcq",icon:"🔘",label:"MCQ"},{id:"frq",icon:"✍️",label:"FRQ"}].map(qt => (
                  <button key={qt.id} className="ap-btn" onClick={() => { setQType(qt.id); setQuestion(null); setFeedback(null); setSelectedChoice(null); setFrqAnswer(""); }}
                    style={{ flex: 1, padding: "9px 6px", borderRadius: 10, fontSize: 12, fontWeight: qType === qt.id ? 800 : 400,
                      background: qType === qt.id ? `${course.color}1e` : "rgba(255,255,255,0.03)",
                      border: `1.5px solid ${qType === qt.id ? course.color : "rgba(255,255,255,0.08)"}`,
                      color: qType === qt.id ? course.color : "#64748b" }}>
                    <div style={{ fontSize: 16, marginBottom: 2 }}>{qt.icon}</div>
                    <div>{qt.label}</div>
                  </button>
                ))}
              </div>
              {qType === "mcq" && (
                <div style={{ display: "flex", gap: 6 }}>
                  {[{id:"calculation",icon:"🔢",label:"Calculation"},{id:"conceptual",icon:"🧠",label:"Conceptual"}].map(st => (
                    <button key={st.id} className="ap-btn" onClick={() => { setMcqSubType(st.id); setQuestion(null); setFeedback(null); setSelectedChoice(null); }}
                      style={{ flex: 1, padding: "7px 4px", borderRadius: 9, fontSize: 11, fontWeight: mcqSubType === st.id ? 700 : 400,
                        background: mcqSubType === st.id ? `${course.color}28` : "rgba(255,255,255,0.03)",
                        border: `1px solid ${mcqSubType === st.id ? course.color + "88" : "rgba(255,255,255,0.07)"}`,
                        color: mcqSubType === st.id ? course.color : "#64748b" }}>
                      <span style={{ marginRight: 4 }}>{st.icon}</span>{st.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Difficulty */}
            <div style={{ background: "rgba(255,255,255,0.035)", borderRadius: 14, padding: 14 }}>
              <div style={{ fontSize: 9, color: "#64748b", letterSpacing: 2, textTransform: "uppercase", marginBottom: 9 }}>Difficulty</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                {DIFFICULTY_LABELS.map((label, i) => (
                  <button key={i} className="ap-btn" onClick={() => { setDifficulty(i); setQuestion(null); setFeedback(null); setSelectedChoice(null); setFrqAnswer(""); }}
                    style={{ padding: "7px 10px", borderRadius: 8, fontSize: 11, fontWeight: difficulty === i ? 700 : 400, textAlign: "left",
                      background: difficulty === i ? DIFFICULTY_COLORS[i] + "20" : "rgba(255,255,255,0.025)",
                      border: `1px solid ${difficulty === i ? DIFFICULTY_COLORS[i] : "rgba(255,255,255,0.06)"}`,
                      color: difficulty === i ? DIFFICULTY_COLORS[i] : "#64748b" }}>
                    {label}{i === 3 ? " 🎯" : ""}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Generate */}
          {!question && !loading && (
            <div style={{ textAlign: "center", padding: "38px 0", animation: "apFade 0.5s ease" }}>
              <button className="ap-btn" onClick={generateQuestion}
                style={{ background: `linear-gradient(135deg,${course.color},${course.accent})`, color: "white", borderRadius: 18, padding: "18px 46px", fontSize: 18, fontWeight: 800, boxShadow: `0 6px 28px ${course.color}2e` }}>
                {qType === "mcq" ? (mcqSubType === "calculation" ? "Generate Calculation MCQ" : "Generate Conceptual MCQ") : "Generate FRQ Part"} ✦
              </button>
              <p style={{ color: "#4a5568", fontSize: 13, marginTop: 12 }}>
                {qType === "mcq" ? (mcqSubType === "calculation" ? "5-choice · numbers & formulas" : "5-choice · reasoning, no math") : "Single FRQ part — like one section of the real exam"}
              </p>
            </div>
          )}

          {loading && !question && (
            <div style={{ textAlign: "center", padding: "42px 0" }}>
              <Dots color={course.color} />
              <p style={{ color: "#64748b", fontSize: 13 }}>Writing your {qType === "mcq" ? (mcqSubType === "calculation" ? "calculation MCQ" : "conceptual MCQ") : "FRQ part"}…</p>
            </div>
          )}

          {/* ── MCQ ─────────────────────────────────────── */}
          {(question?.type === "mcq" || question?.type === "conceptual") && !loading && (
            <div style={{ animation: "apSlide 0.4s ease" }}>
              <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: 18, padding: 24, marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 9, color: course.color, letterSpacing: 3, fontWeight: 800 }}>{question.type === "conceptual" ? "CONCEPTUAL" : "MULTIPLE CHOICE"}</span>
                    {question.stimulusType && question.stimulusType !== "standalone" && (
                      <span style={{ fontSize: 9, background: "rgba(255,255,255,0.08)", color: "#94a3b8", padding: "1px 7px", borderRadius: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>
                        {question.stimulusType === "graph" ? "📈 Graph" : question.stimulusType === "table" ? "📋 Table" : question.stimulusType === "diagram" ? "📐 Diagram" : "📄 Scenario"}
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: 10, background: DIFFICULTY_COLORS[difficulty] + "22", color: DIFFICULTY_COLORS[difficulty], padding: "2px 9px", borderRadius: 20, fontWeight: 700 }}>{DIFFICULTY_LABELS[difficulty]}</span>
                </div>
                {question.stimulus && question.stimulus.trim() && (
                  <div style={{ background: "rgba(0,0,0,0.25)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "12px 16px", marginBottom: 14, fontFamily: "monospace", fontSize: 13, lineHeight: 1.7, color: "#e2e8f0", whiteSpace: "pre-wrap" }}>
                    {question.stimulus}
                  </div>
                )}
                <p style={{ margin: 0, fontSize: 15, lineHeight: 1.8, whiteSpace: "pre-wrap" }}>{question.questionText}</p>

              </div>

              {!mcqAnswered && (
                <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                  {question.hint && (
                    !showHint ? (
                      <button className="ap-btn" onClick={() => setShowHint(true)}
                        style={{ flex: 1, color: "#64748b", fontSize: 13, padding: "9px 14px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, textAlign: "left" }}>
                        💡 Show Hint
                      </button>
                    ) : (
                      <div style={{ flex: 1, padding: "12px 14px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, fontSize: 13, color: "#cbd5e1" }}>
                        <span style={{ color: "#fbbf24", fontWeight: 700, fontSize: 12 }}>💡 Hint: </span>{question.hint}
                      </div>
                    )
                  )}
                  <button className="ap-btn" onClick={nextQuestion}
                    style={{ color: "#64748b", fontSize: 13, padding: "9px 16px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, whiteSpace: "nowrap" }}>
                    ⏭ Skip
                  </button>
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
                {Object.entries(question.choices || {}).map(([letter, text]) => {
                  const answered = selectedChoice !== null;
                  const isSelected = selectedChoice === letter;
                  const isCorrect = letter === question.correctChoice;
                  let bg2 = "rgba(255,255,255,0.04)", bord = "rgba(255,255,255,0.09)", col2 = "white";
                  if (answered) {
                    if (isCorrect) { bg2 = "rgba(34,197,94,0.12)"; bord = "#22c55e55"; col2 = "#86efac"; }
                    else if (isSelected) { bg2 = "rgba(239,68,68,0.1)"; bord = "#ef444455"; col2 = "#fca5a5"; }
                    else { col2 = "#374151"; }
                  }
                  const circleBg = answered && isCorrect ? "#22c55e22" : answered && isSelected ? "#ef444422" : `${course.color}18`;
                  const circleColor = answered && isCorrect ? "#22c55e" : answered && isSelected ? "#ef4444" : course.color;
                  return (
                    <button key={letter} className="choice-btn" onClick={() => !answered && submitMCQ(letter)} disabled={answered}
                      style={{ background: bg2, border: `1.5px solid ${bord}`, borderRadius: 12, padding: "13px 16px", color: col2, fontSize: 14, lineHeight: 1.55, cursor: answered ? "default" : "pointer", display: "flex", gap: 12, alignItems: "flex-start" }}>
                      <span style={{ minWidth: 24, height: 24, borderRadius: "50%", background: circleBg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: circleColor, flexShrink: 0, marginTop: 1 }}>
                        {answered && isCorrect ? "✓" : answered && isSelected ? "✗" : letter}
                      </span>
                      <span style={{ textAlign: "left" }}>{text}</span>
                    </button>
                  );
                })}
              </div>

              {mcqAnswered && (
                <div style={{ animation: "apSlide 0.4s ease" }}>
                  <div style={{ background: isCorrectMCQ ? "rgba(34,197,94,0.08)" : "rgba(239,68,68,0.08)", border: `1px solid ${isCorrectMCQ ? "#22c55e" : "#ef4444"}30`, borderRadius: 16, padding: 20, marginBottom: 12 }}>
                    <div style={{ fontSize: 16, fontWeight: 800, color: isCorrectMCQ ? "#22c55e" : "#ef4444", marginBottom: 10 }}>
                      {isCorrectMCQ ? "✅ Correct!" : `❌ Correct answer: (${question.correctChoice})`}
                    </div>
                    <div style={{ fontSize: 9, color: "#64748b", letterSpacing: 2, textTransform: "uppercase", marginBottom: 6 }}>Explanation</div>
                    <p style={{ margin: "0 0 12px", fontSize: 14, lineHeight: 1.75, whiteSpace: "pre-wrap", color: "#cbd5e1" }}>{question.explanation}</p>
                    {question.commonMistakes && (
                      <div style={{ background: "rgba(249,115,22,0.08)", border: "1px solid rgba(249,115,22,0.2)", borderRadius: 10, padding: "10px 14px" }}>
                        <span style={{ color: "#fb923c", fontSize: 10, fontWeight: 800 }}>⚠️ COMMON MISTAKE: </span>
                        <span style={{ fontSize: 13, color: "#cbd5e1" }}>{question.commonMistakes}</span>
                      </div>
                    )}
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    <button className="ap-btn" onClick={nextQuestion} style={{ background: `linear-gradient(135deg,${course.color},${course.accent})`, color: "white", borderRadius: 12, padding: "13px", fontSize: 15, fontWeight: 800 }}>Next Question →</button>
                    <button className="ap-btn" onClick={() => { setQuestion(null); setSelectedChoice(null); }} style={{ background: "rgba(255,255,255,0.06)", color: "#94a3b8", borderRadius: 12, padding: "13px", fontSize: 15 }}>Change Settings</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── FRQ ─────────────────────────────────────── */}
          {question?.type === "frq" && !loading && (
            <div style={{ animation: "apSlide 0.4s ease" }}>
              <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: 18, padding: 24, marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 9, color: course.color, letterSpacing: 3, fontWeight: 800 }}>FREE RESPONSE</span>
                    {question.stimulusType && question.stimulusType !== "standalone" && (
                      <span style={{ fontSize: 9, background: "rgba(255,255,255,0.08)", color: "#94a3b8", padding: "1px 7px", borderRadius: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>
                        {question.stimulusType === "graph" || question.stimulusType === "graph-description" ? "📈 Graph" : question.stimulusType === "table" || question.stimulusType === "data-table" ? "📋 Table" : question.stimulusType === "experimental" ? "🔬 Experiment" : "📄 Scenario"}
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: 10, background: DIFFICULTY_COLORS[difficulty] + "22", color: DIFFICULTY_COLORS[difficulty], padding: "2px 9px", borderRadius: 20, fontWeight: 700 }}>{DIFFICULTY_LABELS[difficulty]}</span>
                </div>
                {question.stimulus && question.stimulus.trim() && (
                  <div style={{ background: "rgba(0,0,0,0.25)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "12px 16px", marginBottom: 14, fontFamily: "monospace", fontSize: 13, lineHeight: 1.7, color: "#e2e8f0", whiteSpace: "pre-wrap" }}>
                    {question.stimulus}
                  </div>
                )}
                <p style={{ margin: 0, fontSize: 15, lineHeight: 1.85, whiteSpace: "pre-wrap" }}>{question.questionText}</p>

              </div>

              <div style={{ background: "rgba(255,215,0,0.05)", border: "1px solid rgba(255,215,0,0.12)", borderRadius: 12, padding: "10px 14px", marginBottom: 12, fontSize: 12, color: "#94a3b8", lineHeight: 1.6 }}>
                <strong style={{ color: "#fbbf24" }}>📝 AP FRQ Rules:</strong> State every formula before substituting. Show all work. For stats: state H₀ and Hₐ, check all conditions, interpret results in context. Write complete sentences where asked.
              </div>

              {!frqDone && (
                <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                  {question.hint && (
                    !showHint ? (
                      <button className="ap-btn" onClick={() => setShowHint(true)}
                        style={{ flex: 1, color: "#64748b", fontSize: 13, padding: "9px 14px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, textAlign: "left" }}>
                        💡 Show Hint
                      </button>
                    ) : (
                      <div style={{ flex: 1, padding: "12px 14px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, fontSize: 13, color: "#cbd5e1" }}>
                        <span style={{ color: "#fbbf24", fontWeight: 700, fontSize: 12 }}>💡 Hint: </span>{question.hint}
                      </div>
                    )
                  )}
                  <button className="ap-btn" onClick={nextQuestion}
                    style={{ color: "#64748b", fontSize: 13, padding: "9px 16px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, whiteSpace: "nowrap" }}>
                    ⏭ Skip
                  </button>
                </div>
              )}

              {!frqDone && (
                <>
                  <textarea ref={frqRef} value={frqAnswer} onChange={e => setFrqAnswer(e.target.value)}
                    placeholder={"Write your full response here:\n\n(a) ...\n\n(b) ...\n\n(c) ..."}
                    style={{ width: "100%", minHeight: 190, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 14, padding: 16, color: "white", fontSize: 14, lineHeight: 1.75, resize: "vertical", boxSizing: "border-box", fontFamily: baseFont }} />
                  <button className="ap-btn" onClick={gradeFRQ} disabled={!frqAnswer.trim() || loading}
                    style={{ marginTop: 10, width: "100%", background: frqAnswer.trim() ? `linear-gradient(135deg,${course.color},${course.accent})` : "rgba(255,255,255,0.06)", color: frqAnswer.trim() ? "white" : "#374151", borderRadius: 12, padding: "14px", fontSize: 16, fontWeight: 800 }}>
                    Submit for Grading →
                  </button>
                </>
              )}

              {loading && frqAnswer && <div style={{ textAlign: "center" }}><Dots color={course.color} /><p style={{ color: "#64748b", fontSize: 13 }}>AP Reader grading…</p></div>}

              {frqDone && (
                <div style={{ animation: "apSlide 0.4s ease" }}>
                  <div style={{ background: feedback.score >= 70 ? "rgba(34,197,94,0.08)" : "rgba(239,68,68,0.08)", border: `1px solid ${feedback.score >= 70 ? "#22c55e" : "#ef4444"}28`, borderRadius: 18, padding: 22, marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                      <div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: feedback.score >= 90 ? "#22c55e" : feedback.score >= 70 ? "#86efac" : feedback.score >= 50 ? "#eab308" : "#ef4444" }}>
                          {feedback.score >= 90 ? "🏆 Excellent!" : feedback.score >= 70 ? "✅ Passing" : feedback.score >= 50 ? "📈 Partial Credit" : "❌ Needs Work"}
                        </div>
                        <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>AI Reader Score</div>
                      </div>
                      <div style={{ fontSize: 38, fontWeight: 900, color: feedback.score >= 70 ? "#22c55e" : feedback.score >= 50 ? "#eab308" : "#ef4444", lineHeight: 1 }}>
                        {feedback.score}<span style={{ fontSize: 15, opacity: 0.5 }}>/100</span>
                      </div>
                    </div>
                    <p style={{ margin: "0 0 14px", fontSize: 14, lineHeight: 1.75, color: "#cbd5e1" }}>{feedback.overallFeedback}</p>

                    {feedback.partFeedback?.length > 0 && (
                      <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 14 }}>
                        {feedback.partFeedback.map((pf, i) => (
                          <div key={i} style={{ background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: "9px 13px" }}>
                            <span style={{ color: course.color, fontSize: 10, fontWeight: 800 }}>Part ({String.fromCharCode(97 + i)}): </span>
                            <span style={{ fontSize: 13, color: "#cbd5e1" }}>{pf}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {feedback.apReaderTip && (
                      <div style={{ background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.2)", borderRadius: 10, padding: "10px 14px" }}>
                        <span style={{ color: "#fbbf24", fontSize: 10, fontWeight: 800 }}>⭐ AP READER TIP: </span>
                        <span style={{ fontSize: 13, color: "#cbd5e1" }}>{feedback.apReaderTip}</span>
                      </div>
                    )}
                  </div>

                  <details style={{ marginBottom: 12 }} open={showSolution} onToggle={e => setShowSolution(e.target.open)}>
                    <summary className="ap-btn" style={{ cursor: "pointer", color: "#94a3b8", fontSize: 13, padding: "11px 16px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, fontWeight: 600 }}>
                      📋 Model Solution {showSolution ? "▲" : "▼"}
                    </summary>
                    <div style={{ padding: 18, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderTop: "none", borderRadius: "0 0 12px 12px", fontSize: 14, lineHeight: 1.85, whiteSpace: "pre-wrap", color: "#cbd5e1" }}>
                      {question.solution}
                      {question.rubricNotes && (
                        <div style={{ marginTop: 14, padding: "11px 14px", background: "rgba(251,191,36,0.06)", borderRadius: 10, fontSize: 13, color: "#94a3b8" }}>
                          <strong style={{ color: "#fbbf24" }}>Rubric: </strong>{question.rubricNotes}
                        </div>
                      )}
                    </div>
                  </details>

                  {question.commonMistakes && (
                    <div style={{ background: "rgba(249,115,22,0.07)", border: "1px solid rgba(249,115,22,0.16)", borderRadius: 10, padding: "10px 14px", marginBottom: 14 }}>
                      <span style={{ color: "#fb923c", fontSize: 10, fontWeight: 800 }}>⚠️ COMMON MISTAKE: </span>
                      <span style={{ fontSize: 13, color: "#cbd5e1" }}>{question.commonMistakes}</span>
                    </div>
                  )}

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    <button className="ap-btn" onClick={nextQuestion} style={{ background: `linear-gradient(135deg,${course.color},${course.accent})`, color: "white", borderRadius: 12, padding: "13px", fontSize: 15, fontWeight: 800 }}>Next Question →</button>
                    <button className="ap-btn" onClick={() => { setQuestion(null); setFeedback(null); setFrqAnswer(""); }} style={{ background: "rgba(255,255,255,0.06)", color: "#94a3b8", borderRadius: 12, padding: "13px", fontSize: 15 }}>Change Settings</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* History */}
          {showHistory && history.length > 0 && (
            <div style={{ marginTop: 20, background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: 18, animation: "apSlide 0.3s ease" }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: "#64748b", letterSpacing: 2, textTransform: "uppercase", marginBottom: 12 }}>Session History</div>
              {history.map((h, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: i < history.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11, color: "#475569", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.q}…</div>
                    <div style={{ fontSize: 10, color: "#374151", marginTop: 1 }}>{h.type} · {h.unit}</div>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: h.score >= 70 ? "#22c55e" : "#ef4444", minWidth: 42, textAlign: "right" }}>{h.score}%</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}
