/* ============================================================
   script.js — RNN/LSTM Text Generator Logic
   Pure JavaScript — No frameworks, no backend
   ============================================================ */


/* ── WORD BANK ─────────────────────────────────────────────
   A large collection of AI / technology / science words that
   will be randomly combined to produce AI-style sentences.
   Higher temperature → more unusual word combinations.
   ─────────────────────────────────────────────────────────── */
const WORD_BANK = {
  // Subjects (who/what is doing something)
  subjects: [
    "AI systems", "Neural networks", "Deep learning models",
    "Recurrent architectures", "LSTM networks", "Transformer models",
    "Machine intelligence", "Cognitive algorithms", "Data pipelines",
    "Autonomous agents", "Predictive engines", "Generative models",
    "Reinforcement agents", "Language models", "Semantic encoders"
  ],

  // Verbs (action words)
  verbs: [
    "are transforming", "are redefining", "continue to reshape",
    "rapidly accelerate", "efficiently process", "intelligently predict",
    "dynamically adapt", "seamlessly integrate", "proactively optimize",
    "iteratively improve", "autonomously generate", "recursively encode",
    "fundamentally shift", "silently learn from", "deeply understand"
  ],

  // Objects (what is being acted upon)
  objects: [
    "the future of intelligent networks",
    "complex sequential patterns",
    "high-dimensional latent spaces",
    "human-like language representations",
    "vast streams of unstructured data",
    "real-time contextual embeddings",
    "multi-layered feature hierarchies",
    "the boundaries of machine creativity",
    "long-range temporal dependencies",
    "distributed computing workflows",
    "probabilistic inference engines",
    "semantic knowledge graphs",
    "adaptive decision boundaries",
    "emergent cognitive behaviours",
    "next-generation model architectures"
  ],

  // Connectives (join two ideas)
  connectives: [
    "while simultaneously",
    "and in doing so",
    "enabling them to",
    "thereby producing",
    "which in turn allows",
    "by learning to",
    "through the process of",
    "leveraging the power of"
  ],

  // Second clauses (added after a connective at higher temperatures)
  secondClauses: [
    "capturing subtle statistical regularities in language",
    "generalising across unseen input distributions",
    "minimising cross-entropy loss through backpropagation",
    "maintaining gradient flow across hundreds of time steps",
    "balancing exploration and exploitation trade-offs",
    "encoding contextual nuance beyond surface-level syntax",
    "constructing coherent multi-sentence narratives",
    "attending selectively to relevant memory states"
  ],

  // Rare / creative extras used only at high temperatures
  creative: [
    "In the realm of sequence modelling,",
    "Beyond conventional pattern recognition,",
    "At the frontier of statistical learning,",
    "Within the manifold of latent representations,",
    "Across the temporal horizon of training data,"
  ]
};


/* ── CURRENT TEMPERATURE ───────────────────────────────────
   Stored globally so the slider and generator can share it.
   ─────────────────────────────────────────────────────────── */
let currentTemperature = 0.7;


/* ── updateTemp ────────────────────────────────────────────
   Called every time the slider moves.
   Updates the displayed badge and the CSS custom property
   (used to colour the slider track with a gradient).
   ─────────────────────────────────────────────────────────── */
function updateTemp(value) {
  currentTemperature = parseFloat(value);

  // Update the badge text
  document.getElementById("tempValue").textContent = currentTemperature.toFixed(1);

  // Update slider track fill via CSS custom property
  document.getElementById("tempSlider").style.setProperty("--val", currentTemperature);
}

// Run once on load so the slider track is correct from the start
updateTemp(0.7);


/* ── randomFrom ────────────────────────────────────────────
   Helper: pick a random item from an array.
   ─────────────────────────────────────────────────────────── */
function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}


/* ── buildSentence ─────────────────────────────────────────
   Assembles one AI-style sentence from the word bank.
   - Always builds: [subject] [verb] [object].
   - At medium temperature (≥ 0.7) adds a connective + clause.
   - At high temperature (≥ 1.1) prepends a creative opener.
   ─────────────────────────────────────────────────────────── */
function buildSentence(temp) {
  let sentence = "";

  // High-temperature creative opener (adds variety)
  if (temp >= 1.1 && Math.random() < 0.5) {
    sentence += randomFrom(WORD_BANK.creative) + " ";
  }

  // Core sentence structure
  const subject = randomFrom(WORD_BANK.subjects);
  const verb    = randomFrom(WORD_BANK.verbs);
  const object  = randomFrom(WORD_BANK.objects);
  sentence += `${subject} ${verb} ${object}`;

  // Medium/high temperature: attach a second clause
  if (temp >= 0.7 && Math.random() < temp * 0.7) {
    const connective   = randomFrom(WORD_BANK.connectives);
    const secondClause = randomFrom(WORD_BANK.secondClauses);
    sentence += `, ${connective} ${secondClause}`;
  }

  // Capitalise first letter and add a full stop
  sentence = sentence.charAt(0).toUpperCase() + sentence.slice(1) + ".";
  return sentence;
}


/* ── generateParagraph ─────────────────────────────────────
   Decides how many sentences to produce based on temperature
   and the optional user seed, then joins them into a paragraph.
   ─────────────────────────────────────────────────────────── */
function generateParagraph(seed, temp) {
  // Number of sentences scales slightly with temperature
  const count = Math.round(3 + temp * 2);   // 3–5 sentences
  const sentences = [];

  // If the user typed a seed, prepend it to the first sentence
  if (seed && seed.trim() !== "") {
    const firstSentence = seed.trim();
    // Make sure it ends with a full stop
    sentences.push(firstSentence.endsWith(".") ? firstSentence : firstSentence + ".");
  }

  // Fill remaining sentences
  while (sentences.length < count) {
    sentences.push(buildSentence(temp));
  }

  return sentences.join(" ");
}


/* ── fakeMetrics ───────────────────────────────────────────
   Returns realistic-looking training metrics.
   Loss and perplexity decrease at lower temperatures
   (representing a more "trained" / confident model).
   ─────────────────────────────────────────────────────────── */
function fakeMetrics(temp) {
  // Base values — tweak these ranges to look realistic
  const loss       = (0.18 + temp * 0.35 + Math.random() * 0.1).toFixed(4);
  const perplexity = (Math.exp(parseFloat(loss)) * (1 + Math.random() * 0.5)).toFixed(2);
  const accuracy   = (Math.max(55, 97 - temp * 20 - Math.random() * 5)).toFixed(1) + "%";
  return { loss, perplexity, accuracy };
}


/* ── typeText ──────────────────────────────────────────────
   Typewriter animation: writes `text` character-by-character
   into `element`, with a blinking cursor appended.
   Calls `onDone` when finished.
   ─────────────────────────────────────────────────────────── */
function typeText(element, text, speed, onDone) {
  element.innerHTML = "";                        // clear previous content
  element.classList.add("active");

  let index = 0;

  function tick() {
    if (index < text.length) {
      // Append next character as plain text node (avoids HTML injection)
      element.appendChild(document.createTextNode(text[index]));
      index++;

      // Update blinking cursor position
      updateCursor(element);

      // Vary speed slightly at higher temperatures for a "thinking" feel
      const jitter = currentTemperature > 1 ? Math.random() * 20 : 0;
      setTimeout(tick, speed + jitter);
    } else {
      // Remove cursor when done
      removeCursor(element);
      if (onDone) onDone();
    }
  }

  tick();
}

/* Append or move the cursor span to the end of the output box */
function updateCursor(element) {
  let cursor = element.querySelector(".cursor");
  if (!cursor) {
    cursor = document.createElement("span");
    cursor.className = "cursor";
  }
  element.appendChild(cursor);
}

/* Remove the cursor span */
function removeCursor(element) {
  const cursor = document.querySelector(".cursor");
  if (cursor) cursor.remove();
}


/* ── generateText ──────────────────────────────────────────
   Main function — wired to the Generate button's onclick.
   1. Reads seed + temperature
   2. Disables button during generation
   3. Runs the typewriter animation
   4. Updates fake metrics once text is done
   ─────────────────────────────────────────────────────────── */
function generateText() {
  const seed   = document.getElementById("seedInput").value;
  const temp   = currentTemperature;
  const btn    = document.getElementById("generateBtn");
  const output = document.getElementById("outputBox");

  // Build the paragraph
  const paragraph = generateParagraph(seed, temp);

  // Disable button while typing to prevent double-clicks
  btn.disabled = true;
  btn.textContent = "Generating…";

  // Clear old output
  output.innerHTML = "";
  output.classList.remove("active");

  // Speed: characters per ms (lower temp = slightly slower, more deliberate feel)
  const charSpeed = Math.round(22 - temp * 8);   // ~14–21 ms per character

  // Start typewriter
  typeText(output, paragraph, charSpeed, function () {
    // Re-enable button
    btn.innerHTML = '<span class="btn-icon">&#9654;</span> Generate';
    btn.disabled = false;

    // Show copy button
    document.getElementById("copyBtn").style.display = "inline-block";

    // Show + populate metrics
    showMetrics(temp);
  });
}


/* ── showMetrics ───────────────────────────────────────────
   Reveals the metrics row and populates each card with a
   counting animation from 0 → final value.
   ─────────────────────────────────────────────────────────── */
function showMetrics(temp) {
  const row = document.getElementById("metricsRow");
  row.style.display = "grid";

  const m = fakeMetrics(temp);

  // Animate each metric value counting up
  animateMetric("metricLoss",       parseFloat(m.loss),       4, "");
  animateMetric("metricPerplexity", parseFloat(m.perplexity), 2, "");
  animateMetric("metricAccuracy",   parseFloat(m.accuracy),   1, "%");
}

/* Count an element's text from 0 to `target` over ~600 ms */
function animateMetric(id, target, decimals, suffix) {
  const el       = document.getElementById(id);
  const duration = 600;           // ms
  const steps    = 30;
  const step     = target / steps;
  let   current  = 0;
  let   count    = 0;

  const interval = setInterval(function () {
    current += step;
    count++;
    el.textContent = current.toFixed(decimals) + suffix;
    if (count >= steps) {
      el.textContent = target.toFixed(decimals) + suffix;
      clearInterval(interval);
    }
  }, duration / steps);
}


/* ── copyText ──────────────────────────────────────────────
   Copies the current output text to the clipboard.
   Provides quick visual feedback on the button.
   ─────────────────────────────────────────────────────────── */
function copyText() {
  const output = document.getElementById("outputBox");
  const text   = output.innerText.replace(/[\u{1F4CB}\u{2705}]/gu, "").trim(); // strip emoji

  if (!navigator.clipboard) {
    // Fallback for older browsers
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  } else {
    navigator.clipboard.writeText(text);
  }

  // Quick feedback
  const btn = document.getElementById("copyBtn");
  btn.textContent = "✅ Copied!";
  setTimeout(function () { btn.textContent = "📋 Copy"; }, 1800);
}


/* ── ENTER KEY SHORTCUT ────────────────────────────────────
   Allow pressing Enter in the seed input to trigger generation.
   ─────────────────────────────────────────────────────────── */
document.getElementById("seedInput").addEventListener("keydown", function (e) {
  if (e.key === "Enter") generateText();
});
