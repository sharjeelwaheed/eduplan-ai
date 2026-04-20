"""
Prompt builder — enriches raw user input into a structured, high-quality
LLM prompt using Bloom's Taxonomy, pedagogy context, and style-specific
instructions.
"""

from models import LessonRequest, TeachingStyle

# ──────────────────────────────────────────────
# Grade → difficulty mapping
# ──────────────────────────────────────────────
def _grade_to_level(grade: int) -> tuple[str, str]:
    """Returns (level_label, bloom_ceiling)."""
    if grade <= 3:
        return "Foundational (Early Primary)", "Understanding"
    elif grade <= 5:
        return "Elementary", "Applying"
    elif grade <= 8:
        return "Middle School (Intermediate)", "Analyzing"
    elif grade <= 10:
        return "High School (Advanced)", "Evaluating"
    else:
        return "Senior High School (Expert)", "Creating"


# ──────────────────────────────────────────────
# Style-specific guidance injected into the prompt
# ──────────────────────────────────────────────
_STYLE_GUIDANCE: dict[str, str] = {
    TeachingStyle.interactive: (
        "Prioritize student participation. Include think-pair-share, Q&A bursts, "
        "quick polls, and hands-on mini activities. Every major concept should have "
        "an interactive moment within 5 minutes of introduction."
    ),
    TeachingStyle.lecture: (
        "Structure as a clear, well-paced lecture with rich explanations and vivid "
        "analogies. Use signposting language ('First…', 'Building on that…'). "
        "Include comprehension checkpoints every 10 minutes."
    ),
    TeachingStyle.story_based: (
        "Frame the entire lesson as a narrative. Introduce a protagonist or "
        "real-world scenario at the start that evolves as new concepts are introduced. "
        "Concepts should feel like plot revelations. End with a resolution that ties "
        "everything together."
    ),
    TeachingStyle.inquiry: (
        "Lead with a provocative question or mystery. Guide students to discover "
        "answers through structured investigation. Teacher acts as facilitator. "
        "Include hypothesis formation, investigation steps, and class discussion."
    ),
    TeachingStyle.flipped: (
        "Design the in-class portion assuming students watched a 5-minute intro video "
        "at home. Focus in-class time on application, discussion, and problem-solving. "
        "Include a 2-minute recall warm-up at the start."
    ),
}

# ──────────────────────────────────────────────
# Time allocation by duration
# ──────────────────────────────────────────────
def _time_breakdown(duration: int) -> dict[str, int]:
    intro_pct = 0.12
    teach_pct = 0.40
    activity_pct = 0.25
    assess_pct = 0.13
    summary_pct = 0.10
    return {
        "intro": max(3, round(duration * intro_pct)),
        "teach": max(5, round(duration * teach_pct)),
        "activity": max(5, round(duration * activity_pct)),
        "assessment": max(3, round(duration * assess_pct)),
        "summary": max(2, round(duration * summary_pct)),
    }


# ──────────────────────────────────────────────
# Master prompt builder
# ──────────────────────────────────────────────
def build_prompt(req: LessonRequest) -> str:
    level_label, bloom_ceiling = _grade_to_level(req.grade)
    style_guidance = _STYLE_GUIDANCE.get(req.style, "")
    times = _time_breakdown(req.duration)

    regenerate_section = ""
    if req.regenerate_instruction:
        regenerate_section = f"""
## Regeneration Instruction
The teacher has requested a variation with this specific focus:
> {req.regenerate_instruction}
Apply this change throughout the plan while keeping all structural sections intact.
"""

    notes_section = ""
    if req.additional_notes:
        notes_section = f"""
## Teacher's Additional Notes
{req.additional_notes}
"""

    prompt = f"""
You are an expert school teacher and curriculum designer.
Generate a detailed, classroom-ready lesson plan following the exact structure below.

════════════════════════════════════════
LESSON CONTEXT
════════════════════════════════════════
- Subject: {req.subject}
- Topic: {req.topic}
- Grade Level: Grade {req.grade} ({level_label})
- Total Duration: {req.duration} minutes
- Teaching Style: {req.style.value}
- Cognitive Level Target (Bloom's): Up to "{bloom_ceiling}"
{notes_section}{regenerate_section}
════════════════════════════════════════
STYLE GUIDANCE
════════════════════════════════════════
{style_guidance}

════════════════════════════════════════
REQUIRED OUTPUT STRUCTURE (follow exactly)
════════════════════════════════════════

# 📚 Lesson Plan: {req.topic}

## 🎯 Lesson Overview
| Field | Details |
|-------|---------|
| Subject | {req.subject} |
| Grade | Grade {req.grade} |
| Level | {level_label} |
| Duration | {req.duration} minutes |
| Teaching Style | {req.style.value} |

---

## 🌟 Learning Objectives
List 3–5 measurable objectives using strong action verbs (Bloom's Taxonomy up to {bloom_ceiling} level).
Format each as: "By the end of this lesson, students will be able to **[verb]** [outcome]."

---

## 🚀 Introduction ({times["intro"]} minutes)
Hook students immediately. Use ONE of: a surprising fact, a real-world scenario, a provocative question, a short story, or a visual prompt.
- **Hook:** [describe the hook in detail]
- **Bridge to topic:** [how you transition from hook to the lesson]
- **Lesson roadmap:** Briefly tell students what they'll learn and do today.

---

## 📖 Teaching Phase ({times["teach"]} minutes)
Break the main content into 3–5 logical sub-sections. For each sub-section:
- **Title**: [concept name]
- **Explanation**: [clear, grade-appropriate explanation]
- **Analogy/Example**: [relatable analogy or concrete example]
- **Visual/Demo idea**: [optional: board sketch, demo, image suggestion]
{'- **Interaction point**: [micro-activity or question for style: ' + req.style.value + ']' if req.style == TeachingStyle.interactive else ''}

---

## 🎮 Interactive Activities ({times["activity"]} minutes)
Provide 2 activities. For each:
- **Activity Name**:
- **Type**: [Individual / Pair / Group]
- **Instructions**: [step-by-step, clear enough for a substitute teacher]
- **Learning Goal**: [which objective this activity serves]
- **Differentiation**: [how to make it easier or harder]

---

## 💡 Worked Examples
Provide 2–3 fully worked, step-by-step examples directly related to {req.topic}.
Make them progressively more complex. Show the thinking process, not just the answer.

---

## ✅ Assessment Questions
### Easy (Recall – 3 questions)
1.
2.
3.

### Medium (Understanding/Application – 3 questions)
1.
2.
3.

### Hard (Critical Thinking/Analysis – 2 questions)
1.
2.

---

## 🔁 Lesson Summary ({times["summary"]} minutes)
- **3 key takeaways** (bullet points, one sentence each)
- **Exit ticket**: One quick question students answer on a slip of paper before leaving
- **Connection to next lesson**: [brief teaser of what comes next]

---

## 🏠 Homework
2–3 tasks that reinforce today's learning without being repetitive. Include:
1. A practice problem
2. A real-world application or observation task
3. (Optional) A creative extension

---

## 🛠️ Teacher Notes & Differentiation
- **Common misconceptions** to watch for
- **Support strategies** for struggling students
- **Extension activities** for advanced students
- **Materials needed**: [list any physical or digital materials]

════════════════════════════════════════
CONSTRAINTS
════════════════════════════════════════
- Language must be appropriate for Grade {req.grade} students
- Every section must be fully fleshed out — no placeholders
- Use rich markdown formatting (tables, bold, bullets, emojis for section headers)
- The plan must be usable by a teacher who has never taught this topic before
- Total output should be comprehensive and detailed
"""
    return prompt.strip()
