/* js/core/ovpoo-engine.js — Zero-AI OVPOO Domain Detector, Analyzer & 3-Tier Compiler */
const OvpooEngine = (() => {
  const LETTERS = [
    {
      id: "objective",
      char: "O",
      name: "Objective",
      shortName: "Objective",
      weight: 20,
      question: "What exact task do you want done?",
      placeholder: "e.g. Draft a clear follow-up email with 3 action items",
      test: (t, c) => c.has("objective") || (t.split(/\s+/).filter(Boolean).length >= 5 && /\b(write|draft|create|make|explain|summarize|compare|review|check|plan|design|list|prepare|build|help|give|suggest|outline|translate|rewrite|improve|inspect|calculate|recommend|generate|teach|quiz|assess|evaluate|reply|respond|fix|solve)\b/i.test(t))
    },
    {
      id: "variables",
      char: "V",
      name: "Variables",
      shortName: "Variables",
      weight: 20,
      question: "What key facts, numbers, site conditions, or audience details matter?",
      placeholder: "e.g. Zone B silt trap, 80mm rain, Year 5 class, RM500 budget",
      test: (t, c) => c.has("variables") || /\b(\d+|hectare|acre|mm|cm|km|rm|myr|usd|%|hours?|days?|weeks?|months?|years?|year\s*\d|form\s*\d|grade\s*\d|budget|deadline|slope|rain|rainfall|silt|erosion|sediment|site|project|malaysia|doe|jkr|escp|classroom|students?|beginners?|team|client|contractor|family|kids)\b/i.test(t)
    },
    {
      id: "purpose",
      char: "P",
      name: "Purpose",
      shortName: "Purpose",
      weight: 20,
      question: "Why does this matter or who will read it?",
      placeholder: "e.g. So the contractor fixes it within 48 hours before audit",
      test: (t, c) => c.has("purpose") || /\b(so\s+that|in\s+order\s+to|to\s+help|for\s+(?:a|an|my|the|our)\s+\w+|purpose|goal|aim|audience|reader|decision|convince|comply|compliance|audit|inspection|presentation|meeting|exam|understand|remember)\b/i.test(t)
    },
    {
      id: "operational",
      char: "O",
      name: "Operational",
      shortName: "Rules",
      weight: 20,
      question: "What tone, rules, or guardrails should AI follow?",
      placeholder: "e.g. Firm but polite tone, plain English, highlight safety risks first",
      test: (t, c) => c.has("operational") || /\b(tone|polite|firm|friendly|formal|casual|simple|plain\s+english|no\s+jargon|step-?by-?step|avoid|don't|do\s+not|must|strictly|concise|brief|verify|cite|risks?|safety|practical|realistic|honest|critical)\b/i.test(t)
    },
    {
      id: "output",
      char: "O",
      name: "Output",
      shortName: "Output",
      weight: 20,
      question: "What exact format or length do you want back?",
      placeholder: "e.g. Email under 150 words, 4-column table, or 5-item checklist",
      test: (t, c) => c.has("output") || /\b(email|letter|table|checklist|bullet|points?|list|summary|report|memo|script|rubric|quiz|lesson\s+plan|slide|outline|agenda|minutes|words?|sentences?|paragraphs?|1-?page|one-?page|short|whatsapp|message|template)\b/i.test(t)
    }
  ];

  const DOMAINS = {
    engineering: {
      id: "engineering",
      label: "Engineering & Site",
      role: "Senior Civil and Environmental Engineering Specialist (including Erosion and Sediment Control)",
      keywords: [
        [/\b(erosion|sediment|silt\s*trap|escp|esc|bmp|slope|drainage|stormwater|runoff|turbidity|tss|doe|jkr|eia|emp|wastewater|effluent|culvert|gabion|check\s*dam|geotextile|earthworks?|hydroseeding)\b/gi, 5],
        [/\b(engineer|engineering|contractor|site\s+inspection|method\s+statement|ncr|compliance|safety|hse|specification|spec|drawing|boq|tender|civil|structural|geotechnical|construction|inspection|maintenance|mitigation)\b/gi, 3]
      ],
      chips: [
        { id: "e_obj", dim: "objective", label: "+ Prioritized action review", text: "Provide a practical engineering assessment with prioritized corrective actions." },
        { id: "e_var", dim: "variables", label: "+ Malaysian DOE / ESCP context", text: "Assume Malaysian tropical rainfall conditions and relevant local DOE, JKR, and ESCP guidelines." },
        { id: "e_pur", dim: "purpose", label: "+ Contractor & audit ready", text: "Write so a site contractor can act immediately and the record stands up during an authority audit." },
        { id: "e_opr", dim: "operational", label: "+ Flag safety risks first", text: "Use clear, firm, jargon-light technical language and highlight urgent safety or compliance risks first." },
        { id: "e_out", dim: "output", label: "+ Action checklist table", text: "Format as a concise summary followed by a table of Action Item, Priority, Responsible Party, and Deadline." },
        { id: "e_out2", dim: "output", label: "+ Ready-to-send site email", text: "Output a single ready-to-send email under 180 words with a clear 48-hour action list." }
      ]
    },
    teaching: {
      id: "teaching",
      label: "Teaching & Training",
      role: "Experienced Educator and Curriculum Designer",
      keywords: [
        [/\b(student|students|teacher|class|classroom|lesson\s+plan|curriculum|syllabus|quiz|exam|worksheet|rubric|homework|assignment|grade\s*\d|year\s*\d|form\s*\d|workshop|trainee|training|lecture|pedagogy|parent)\b/gi, 4],
        [/\b(teach|explain\s+to\s+kids|learning|activity|interactive|memory|flashcard|mcq|multiple\s+choice|mark\s+scheme)\b/gi, 3]
      ],
      chips: [
        { id: "t_obj", dim: "objective", label: "+ Clear lesson with analogy", text: "Design an engaging, easy-to-follow teaching explanation with one real-world analogy." },
        { id: "t_var", dim: "variables", label: "+ Mixed-ability 45-min class", text: "Tailor for a mixed-ability classroom with varying prior knowledge and a 45-minute timeframe." },
        { id: "t_pur", dim: "purpose", label: "+ Easy to remember later", text: "Focus on helping learners truly understand and remember the core concept after class." },
        { id: "t_opr", dim: "operational", label: "+ Plain English & encouraging", text: "Use warm, encouraging, jargon-free language and check understanding with 3 quick questions." },
        { id: "t_out", dim: "output", label: "+ Lesson outline + 5-Q quiz", text: "Present as a structured lesson outline followed by a 5-question quick quiz with an answer key." }
      ]
    },
    work: {
      id: "work",
      label: "Work & Business",
      role: "Sharp Workplace Communications and Operations Advisor",
      keywords: [
        [/\b(email|meeting|minutes|agenda|proposal|client|customer|boss|manager|colleague|stakeholder|sop|policy|memo|kpi|quarterly|invoice|quotation|follow-?up|announcement|presentation|pitch|whatsapp|linkedin|hr|staff)\b/gi, 4],
        [/\b(reply|respond|draft|rewrite|polish|professional|deadline|schedule|report|update|apology|request|decline)\b/gi, 2]
      ],
      chips: [
        { id: "w_obj", dim: "objective", label: "+ Single ready-to-send draft", text: "Write one polished, ready-to-send version without extra commentary." },
        { id: "w_var", dim: "variables", label: "+ Busy phone reader", text: "Assume the reader is busy and skimming on a phone between meetings." },
        { id: "w_pur", dim: "purpose", label: "+ Clear decision upfront", text: "Make the purpose obvious in the first sentence so the reader knows the exact decision or action needed." },
        { id: "w_opr", dim: "operational", label: "+ Polite, direct, zero fluff", text: "Use warm, direct, active-voice English with zero corporate filler or stiff phrasing." },
        { id: "w_out", dim: "output", label: "+ Under 150 words + deadline", text: "Keep it under 150 words and end with one specific next step and deadline." }
      ]
    },
    research: {
      id: "research",
      label: "Research & Decisions",
      role: "Clear-Headed Research Analyst and Decision Partner",
      keywords: [
        [/\b(research|compare|comparison|pros\s+and\s+cons|trade-?off|evaluate|analyze|analyse|summarize|summarise|benchmark|regulation|guideline|standard|article|paper|study|evidence|fact-?check|decide|decision|which\s+is\s+better|best\s+option|invest|market|cost|price|roi)\b/gi, 4],
        [/\b(explain|overview|breakdown|difference\s+between|trends?|forecast|risks?|options?)\b/gi, 2]
      ],
      chips: [
        { id: "r_obj", dim: "objective", label: "+ Objective recommendation", text: "Compare the options objectively and give a clear recommendation." },
        { id: "r_var", dim: "variables", label: "+ Real-world cost & time lens", text: "Weigh real-world cost, time, reliability, and ease of adoption for everyday use." },
        { id: "r_pur", dim: "purpose", label: "+ When the choice would flip", text: "Explain the exact condition under which the best choice would flip to another option." },
        { id: "r_opr", dim: "operational", label: "+ Separate facts from estimates", text: "Be honest about uncertainties, avoid hype, and separate verified facts from estimates." },
        { id: "r_out", dim: "output", label: "+ Compact comparison table", text: "Present a clean comparison table (max 5 columns) followed by a 3-bullet bottom-line summary." }
      ]
    },
    everyday: {
      id: "everyday",
      label: "Everyday & Creative",
      role: "Helpful, Practical Everyday Assistant",
      keywords: [
        [/\b(travel|trip|itinerary|holiday|vacation|recipe|cook|dinner|meal|fitness|workout|budget|home|garden|party|gift|speech|toast|story|poster|flyer|social\s+media|caption|hobby|weekend|family|kids|parenting|shopping)\b/gi, 4],
        [/\b(ideas?|creative|fun|beginner|daily|routine|habit|advice|tips)\b/gi, 2]
      ],
      chips: [
        { id: "g_obj", dim: "objective", label: "+ Practical action plan", text: "Give practical, realistic suggestions I can use right away." },
        { id: "g_var", dim: "variables", label: "+ Normal schedule & budget", text: "Keep options realistic for a normal schedule and sensible budget." },
        { id: "g_pur", dim: "purpose", label: "+ Beginner-friendly clarity", text: "Explain clearly as if I am doing this for the first time." },
        { id: "g_opr", dim: "operational", label: "+ Friendly & straightforward", text: "Use friendly, plain English, skip fluff, and highlight common mistakes to avoid." },
        { id: "g_out", dim: "output", label: "+ Numbered step-by-step list", text: "Organize the answer as a short numbered checklist I can follow easily." }
      ]
    }
  };

  const EXAMPLES = [
    {
      label: "ESC site email",
      text: "write an email to the earthworks contractor because the silt trap at Zone B overflowed after heavy rain yesterday and DOE inspection is next week"
    },
    {
      label: "Lesson plan",
      text: "help me make a 40 minute lesson plan to explain the water cycle to Year 5 students with a fun activity and 5 quiz questions"
    },
    {
      label: "Client follow-up",
      text: "please help me summarize our project meeting notes into a polite short email for the client so they approve the revised timeline by Friday"
    },
    {
      label: "Tech comparison",
      text: "compare hydroseeding vs geotextile erosion control blankets for a steep 30-degree hillside slope in Malaysia on cost, durability, and maintenance"
    },
    {
      label: "Family trip",
      text: "plan a relaxed 3-day family trip to Penang for 2 adults and 2 kids with good local food and not too much walking"
    }
  ];

  const FILLER_PATTERNS = [
    /^(?:hey|hi|hello)\s+(?:gemini|chatgpt|claude|ai|there)[,!.\s]+/i,
    /^(?:please\s+)?(?:could|can|would)\s+you\s+(?:please\s+)?(?:maybe\s+|just\s+|kindly\s+)*/i,
    /^i\s+(?:was\s+wondering\s+if\s+you\s+could|just\s+wanted\s+to\s+ask\s+if\s+you\s+can|need\s+you\s+to(?:\s+please)?)\s+/i,
    /^(?:please\s+)?help\s+me\s+(?:to\s+)?/i,
    /^(?:kindly|please)\s+/i
  ];

  function cleanFiller(raw) {
    let cleaned = (raw || "").trim();
    if (!cleaned) return "";
    for (let pass = 0; pass < 2; pass++) {
      let before = cleaned;
      for (const re of FILLER_PATTERNS) cleaned = cleaned.replace(re, "");
      cleaned = cleaned.replace(/\s{2,}/g, " ").trim();
      if (cleaned === before) break;
    }
    if (cleaned.length > 0 && !/^(?:https?:\/\/|www\.)/i.test(cleaned)) {
      cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    }
    return cleaned;
  }

  function detectDomain(raw) {
    const text = (raw || "").trim();
    if (!text) return { domain: "everyday", source: "default", altDomain: null, scores: {} };
    const scoringText = text.replace(/https?:\/\/\S+/gi, " ");
    const scores = { engineering: 0, teaching: 0, work: 0, research: 0, everyday: 0 };
    for (const [id, cfg] of Object.entries(DOMAINS)) {
      let s = 0;
      for (const [re, weight] of cfg.keywords) {
        const m = scoringText.match(re);
        if (m) s += m.length * weight;
      }
      scores[id] = s;
    }
    const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    const [topId, topScore] = ranked[0];
    const [secId, secScore] = ranked[1];
    if (topScore === 0) return { domain: "everyday", source: "default", altDomain: null, scores };
    const closeTie = secScore > 0 && (topScore - secScore) / topScore <= 0.25;
    return { domain: topId, source: "auto", altDomain: closeTie ? secId : null, scores };
  }

  function userFillsToChips(userFillsObj) {
    const out = [];
    for (const [dim, val] of Object.entries(userFillsObj || {})) {
      const clean = (val || "").trim();
      if (clean) out.push({ id: "uf_" + dim, dim, text: clean, isUserFill: true });
    }
    return out;
  }

  function analyze(raw, selectedChipObjects, userFillsObj) {
    const text = (raw || "").trim();
    const words = text ? text.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;
    const fillChips = userFillsToChips(userFillsObj);
    const allExtra = [...(selectedChipObjects || []), ...fillChips];
    const coveredDims = new Set(allExtra.map(c => c.dim));
    const isShortFollowUp = wordCount > 0 && wordCount <= 4 && coveredDims.size === 0 && !/\b(write|draft|explain|compare|summarize|plan|create|email|quiz|silt|erosion)\b/i.test(text);

    let rawScore = 0;
    let totalScore = 0;
    const letterResults = LETTERS.map(L => {
      const rawPass = wordCount > 0 && L.test(text, new Set());
      const passed = wordCount > 0 && L.test(text, coveredDims);
      if (rawPass) rawScore += L.weight;
      if (passed) totalScore += L.weight;
      return { ...L, rawPass, passed };
    });

    return {
      wordCount,
      isShortFollowUp,
      rawScore,
      score: totalScore,
      letterResults,
      missingIds: letterResults.filter(l => !l.passed).map(l => l.id)
    };
  }

  function compilePrompt(raw, domainId, mode, selectedChipObjects, autoCleanOn, userFillsObj) {
    const base = (raw || "").trim();
    if (!base) return "";
    const core = autoCleanOn ? cleanFiller(base) : base;
    const cfg = DOMAINS[domainId] || DOMAINS.everyday;
    const allExtra = [...userFillsToChips(userFillsObj), ...(selectedChipObjects || [])];

    const byDim = { objective: [], variables: [], purpose: [], operational: [], output: [] };
    for (const c of allExtra) {
      if (byDim[c.dim]) byDim[c.dim].push(c.text);
    }

    if (mode === "quick") {
      const extras = Object.values(byDim).flat();
      return extras.length ? `${core}\n\n${extras.join(" ")}` : core;
    }

    if (mode === "full") {
      const objLine = byDim.objective.length ? `${core}\n${byDim.objective.join(" ")}` : core;
      const varLines = [`Act as a ${cfg.role}.`, ...byDim.variables];
      const purLines = byDim.purpose.length ? byDim.purpose : ["Make the response directly useful for the intended reader and goal."];
      const oprLines = byDim.operational.length ? byDim.operational : ["Use clear, practical, plain English and flag any assumptions."];
      const outLines = byDim.output.length ? byDim.output : ["Use clean headings or bullet points so it is easy to scan and use immediately."];

      return [
        `Objective:\n${objLine}`,
        `Variables:\n- ${varLines.join("\n- ")}`,
        `Purpose:\n- ${purLines.join("\n- ")}`,
        `Operational:\n- ${oprLines.join("\n- ")}`,
        `Output:\n- ${outLines.join("\n- ")}`
      ].join("\n\n");
    }

    const parts = [`Act as a ${cfg.role}.`, `Task: ${core}`];
    if (byDim.objective.length) parts.push(`Goal details: ${byDim.objective.join(" ")}`);
    if (byDim.variables.length) parts.push(`Context and variables: ${byDim.variables.join(" ")}`);
    if (byDim.purpose.length) parts.push(`Purpose: ${byDim.purpose.join(" ")}`);
    if (byDim.operational.length) parts.push(`Rules and tone: ${byDim.operational.join(" ")}`);
    if (byDim.output.length) parts.push(`Output format: ${byDim.output.join(" ")}`);
    return parts.join("\n\n");
  }

  function buildAltitudes(raw, domainId, selectedChipObjects, autoCleanOn, userFillsObj) {
    const cfg = DOMAINS[domainId] || DOMAINS.everyday;
    const baseAnalysis = analyze(raw, selectedChipObjects, userFillsObj);

    const quickText = compilePrompt(raw, domainId, "quick", selectedChipObjects, autoCleanOn, userFillsObj);
    const quickAnalysis = analyze(raw, selectedChipObjects, userFillsObj);

    const readyChips = [...selectedChipObjects];
    for (const dimId of baseAnalysis.missingIds.slice(0, 2)) {
      const match = cfg.chips.find(c => c.dim === dimId && !readyChips.some(x => x.id === c.id));
      if (match) readyChips.push(match);
    }
    const readyText = compilePrompt(raw, domainId, "ready", readyChips, autoCleanOn, userFillsObj);
    const readyAnalysis = analyze(raw, readyChips, userFillsObj);

    const fullChips = [...selectedChipObjects];
    for (const dimId of baseAnalysis.missingIds) {
      const match = cfg.chips.find(c => c.dim === dimId && !fullChips.some(x => x.id === c.id));
      if (match) fullChips.push(match);
    }
    const fullText = compilePrompt(raw, domainId, "full", fullChips, autoCleanOn, userFillsObj);
    const fullAnalysis = analyze(raw, fullChips, userFillsObj);

    const countWords = s => (s ? s.split(/\s+/).filter(Boolean).length : 0);

    return {
      quick: { id: "quick", name: "Quick Clean", desc: "Polishes wording, stays short", text: quickText, score: quickAnalysis.score, words: countWords(quickText), analysis: quickAnalysis },
      ready: { id: "ready", name: "OVPOO Ready", desc: "Fills your top missing letters", text: readyText, score: readyAnalysis.score, words: countWords(readyText), analysis: readyAnalysis },
      full:  { id: "full",  name: "Full OVPOO",  desc: "Complete 5-part OVPOO format", text: fullText,  score: fullAnalysis.score,  words: countWords(fullText),  analysis: fullAnalysis }
    };
  }

  return { LETTERS, DOMAINS, EXAMPLES, cleanFiller, detectDomain, analyze, compilePrompt, buildAltitudes };
})();

window.AvEsLuTion = window.AvEsLuTion || {};
window.AvEsLuTion.OvpooEngine = OvpooEngine;
