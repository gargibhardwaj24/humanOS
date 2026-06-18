export const INTENT_TEMPLATES = [
  {
    id: "internship",
    title: "Land an Internship",
    description: "Build skills, portfolio, and network to secure a software engineering internship",
    emoji: "🚀",
    gradient: "linear-gradient(135deg, #3d5a0f 0%, #6b9e1f 100%)",
    systems: [
      {
        name: "DSA Practice",
        description: "Strengthen problem-solving through consistent algorithmic practice",
        icon: "code",
        color: "#4aa02c",
        weight: 30,
        taskTemplates: [
          { title: "Solve 2 LeetCode medium problems", category: "practice", effort: "deep", estimatedMinutes: 60, recurrence: "daily" },
          { title: "Review yesterday's solutions and optimize", category: "reflect", effort: "light", estimatedMinutes: 15, recurrence: "daily" },
          { title: "Complete a topic-specific problem set (arrays, trees, etc.)", category: "practice", effort: "deep", estimatedMinutes: 45, recurrence: "weekly" },
          { title: "Watch a data structures concept video", category: "learn", effort: "light", estimatedMinutes: 20, recurrence: "weekly" },
          { title: "Participate in a coding contest", category: "practice", effort: "deep", estimatedMinutes: 90, recurrence: "biweekly" },
          { title: "Solve 1 LeetCode easy problem as warm-up", category: "practice", effort: "light", estimatedMinutes: 15, recurrence: "daily" }
        ]
      },
      {
        name: "Projects & Portfolio",
        description: "Build impressive projects to showcase your abilities",
        icon: "folder-code",
        color: "#2d7a4f",
        weight: 25,
        taskTemplates: [
          { title: "Work on your main project for 45 min", category: "build", effort: "deep", estimatedMinutes: 45, recurrence: "daily" },
          { title: "Write a README or documentation update", category: "build", effort: "medium", estimatedMinutes: 25, recurrence: "weekly" },
          { title: "Push code to GitHub with clean commits", category: "build", effort: "light", estimatedMinutes: 10, recurrence: "daily" },
          { title: "Research and prototype a new feature", category: "build", effort: "medium", estimatedMinutes: 30, recurrence: "weekly" },
          { title: "Update your portfolio website", category: "build", effort: "medium", estimatedMinutes: 30, recurrence: "biweekly" },
          { title: "Deploy a project or demo", category: "build", effort: "medium", estimatedMinutes: 40, recurrence: "biweekly" }
        ]
      },
      {
        name: "Applications & Resume",
        description: "Craft compelling applications and track your pipeline",
        icon: "file-text",
        color: "#5c8a1a",
        weight: 20,
        taskTemplates: [
          { title: "Apply to 2 internship positions", category: "apply", effort: "medium", estimatedMinutes: 30, recurrence: "daily" },
          { title: "Tailor your resume for a specific role", category: "apply", effort: "medium", estimatedMinutes: 25, recurrence: "weekly" },
          { title: "Write or refine a cover letter", category: "apply", effort: "medium", estimatedMinutes: 20, recurrence: "weekly" },
          { title: "Research companies on your target list", category: "learn", effort: "light", estimatedMinutes: 15, recurrence: "weekly" },
          { title: "Follow up on pending applications", category: "apply", effort: "light", estimatedMinutes: 10, recurrence: "biweekly" },
          { title: "Update LinkedIn profile", category: "apply", effort: "light", estimatedMinutes: 15, recurrence: "biweekly" }
        ]
      },
      {
        name: "Networking",
        description: "Build meaningful connections in the tech industry",
        icon: "users",
        color: "#7ab648",
        weight: 15,
        taskTemplates: [
          { title: "Send a cold email or LinkedIn message", category: "apply", effort: "light", estimatedMinutes: 10, recurrence: "daily" },
          { title: "Engage with tech posts on LinkedIn/Twitter", category: "apply", effort: "light", estimatedMinutes: 10, recurrence: "daily" },
          { title: "Attend a virtual tech meetup or webinar", category: "learn", effort: "medium", estimatedMinutes: 60, recurrence: "biweekly" },
          { title: "Schedule an informational interview", category: "apply", effort: "medium", estimatedMinutes: 15, recurrence: "biweekly" },
          { title: "Write a short technical blog post", category: "build", effort: "deep", estimatedMinutes: 45, recurrence: "biweekly" }
        ]
      },
      {
        name: "Interview Prep",
        description: "Prepare for behavioral and technical interviews",
        icon: "mic",
        color: "#a4cc49",
        weight: 10,
        taskTemplates: [
          { title: "Practice a behavioral question using STAR method", category: "practice", effort: "light", estimatedMinutes: 15, recurrence: "daily" },
          { title: "Do a mock technical interview (solo)", category: "practice", effort: "deep", estimatedMinutes: 45, recurrence: "weekly" },
          { title: "Review common system design concepts", category: "learn", effort: "medium", estimatedMinutes: 30, recurrence: "weekly" },
          { title: "Study a company's tech blog or engineering culture", category: "learn", effort: "light", estimatedMinutes: 15, recurrence: "weekly" },
          { title: "Practice explaining a past project clearly", category: "reflect", effort: "light", estimatedMinutes: 10, recurrence: "weekly" }
        ]
      }
    ]
  },
  {
    id: "fitness",
    title: "Get Fit & Healthy",
    description: "Transform your physical wellbeing through consistent habits",
    emoji: "💪",
    gradient: "linear-gradient(135deg, #2d7a4f 0%, #4aa02c 100%)",
    systems: [
      {
        name: "Workout Routine",
        description: "Build strength and endurance through regular exercise",
        icon: "dumbbell",
        color: "#e07460",
        weight: 35,
        taskTemplates: [
          { title: "Complete your scheduled workout (30-45 min)", category: "practice", effort: "deep", estimatedMinutes: 40, recurrence: "daily" },
          { title: "Do a 10-min stretching/mobility session", category: "practice", effort: "light", estimatedMinutes: 10, recurrence: "daily" },
          { title: "Take a 20-min walk or light cardio", category: "practice", effort: "light", estimatedMinutes: 20, recurrence: "daily" },
          { title: "Try a new exercise or routine variation", category: "learn", effort: "medium", estimatedMinutes: 30, recurrence: "weekly" },
          { title: "Track and log your workout progress", category: "reflect", effort: "light", estimatedMinutes: 5, recurrence: "daily" }
        ]
      },
      {
        name: "Nutrition Tracking",
        description: "Fuel your body with intention and awareness",
        icon: "apple",
        color: "#6b9e1f",
        weight: 30,
        taskTemplates: [
          { title: "Plan tomorrow's meals", category: "build", effort: "light", estimatedMinutes: 10, recurrence: "daily" },
          { title: "Drink 8 glasses of water today", category: "practice", effort: "light", estimatedMinutes: 5, recurrence: "daily" },
          { title: "Prep a healthy meal from scratch", category: "build", effort: "medium", estimatedMinutes: 30, recurrence: "weekly" },
          { title: "Research a new healthy recipe", category: "learn", effort: "light", estimatedMinutes: 10, recurrence: "weekly" },
          { title: "Reflect on this week's eating patterns", category: "reflect", effort: "light", estimatedMinutes: 10, recurrence: "weekly" }
        ]
      },
      {
        name: "Sleep Optimization",
        description: "Prioritize recovery and regenerative rest",
        icon: "moon",
        color: "#5c6bc0",
        weight: 20,
        taskTemplates: [
          { title: "Start your wind-down routine 30 min before bed", category: "practice", effort: "light", estimatedMinutes: 5, recurrence: "daily" },
          { title: "No screens 1 hour before sleep", category: "practice", effort: "light", estimatedMinutes: 5, recurrence: "daily" },
          { title: "Journal 3 things you're grateful for before bed", category: "reflect", effort: "light", estimatedMinutes: 5, recurrence: "daily" },
          { title: "Evaluate your sleep quality this week", category: "reflect", effort: "light", estimatedMinutes: 10, recurrence: "weekly" }
        ]
      },
      {
        name: "Mindfulness",
        description: "Cultivate mental clarity and stress resilience",
        icon: "brain",
        color: "#ab47bc",
        weight: 15,
        taskTemplates: [
          { title: "5-minute breathing exercise", category: "practice", effort: "light", estimatedMinutes: 5, recurrence: "daily" },
          { title: "10-minute guided meditation", category: "practice", effort: "light", estimatedMinutes: 10, recurrence: "daily" },
          { title: "Body scan awareness session", category: "practice", effort: "medium", estimatedMinutes: 15, recurrence: "weekly" },
          { title: "Reflect on your mental health this week", category: "reflect", effort: "light", estimatedMinutes: 10, recurrence: "weekly" }
        ]
      }
    ]
  },
  {
    id: "learn-skill",
    title: "Learn a New Skill",
    description: "Master a new discipline through structured, consistent practice",
    emoji: "📚",
    gradient: "linear-gradient(135deg, #5c8a1a 0%, #a4cc49 100%)",
    systems: [
      {
        name: "Structured Study",
        description: "Follow a curriculum or course to build foundational knowledge",
        icon: "book-open",
        color: "#3d5a0f",
        weight: 30,
        taskTemplates: [
          { title: "Complete 1 lesson/chapter of your course", category: "learn", effort: "medium", estimatedMinutes: 30, recurrence: "daily" },
          { title: "Take notes and summarize key concepts", category: "learn", effort: "light", estimatedMinutes: 15, recurrence: "daily" },
          { title: "Review and revise previous material", category: "reflect", effort: "light", estimatedMinutes: 15, recurrence: "weekly" },
          { title: "Watch a supplementary tutorial video", category: "learn", effort: "light", estimatedMinutes: 20, recurrence: "weekly" }
        ]
      },
      {
        name: "Hands-on Practice",
        description: "Apply what you learn through real projects and exercises",
        icon: "hammer",
        color: "#6b9e1f",
        weight: 35,
        taskTemplates: [
          { title: "Work on a practice exercise or mini-project", category: "practice", effort: "deep", estimatedMinutes: 45, recurrence: "daily" },
          { title: "Experiment with a new concept you just learned", category: "practice", effort: "medium", estimatedMinutes: 25, recurrence: "daily" },
          { title: "Debug or improve yesterday's work", category: "practice", effort: "medium", estimatedMinutes: 20, recurrence: "daily" },
          { title: "Build something from scratch without tutorials", category: "build", effort: "deep", estimatedMinutes: 60, recurrence: "weekly" }
        ]
      },
      {
        name: "Community Engagement",
        description: "Learn from and with others in the field",
        icon: "message-circle",
        color: "#8ea73e",
        weight: 15,
        taskTemplates: [
          { title: "Ask or answer a question on a forum", category: "apply", effort: "light", estimatedMinutes: 10, recurrence: "daily" },
          { title: "Join a study group or Discord session", category: "learn", effort: "medium", estimatedMinutes: 30, recurrence: "weekly" },
          { title: "Share your progress or a TIL post", category: "apply", effort: "light", estimatedMinutes: 10, recurrence: "weekly" }
        ]
      },
      {
        name: "Portfolio Building",
        description: "Document your learning journey and showcase progress",
        icon: "layout",
        color: "#7ab648",
        weight: 20,
        taskTemplates: [
          { title: "Document what you built or learned today", category: "reflect", effort: "light", estimatedMinutes: 10, recurrence: "daily" },
          { title: "Update your portfolio or blog with progress", category: "build", effort: "medium", estimatedMinutes: 25, recurrence: "weekly" },
          { title: "Create a demo or walkthrough of your project", category: "build", effort: "deep", estimatedMinutes: 40, recurrence: "biweekly" }
        ]
      }
    ]
  },
  {
    id: "academics",
    title: "Academic Excellence",
    description: "Excel in your studies through systematic and focused effort",
    emoji: "🎓",
    gradient: "linear-gradient(135deg, #1a5276 0%, #2e86c1 100%)",
    systems: [
      {
        name: "Course Work",
        description: "Stay on top of assignments, lectures, and deadlines",
        icon: "clipboard-list",
        color: "#2e86c1",
        weight: 35,
        taskTemplates: [
          { title: "Review today's lecture notes within 2 hours", category: "learn", effort: "medium", estimatedMinutes: 25, recurrence: "daily" },
          { title: "Complete assigned homework or problem set", category: "practice", effort: "deep", estimatedMinutes: 50, recurrence: "daily" },
          { title: "Prepare for tomorrow's classes", category: "learn", effort: "light", estimatedMinutes: 15, recurrence: "daily" },
          { title: "Work on a long-term assignment for 30 min", category: "build", effort: "medium", estimatedMinutes: 30, recurrence: "weekly" }
        ]
      },
      {
        name: "Revision System",
        description: "Reinforce knowledge through spaced repetition and review",
        icon: "repeat",
        color: "#1a5276",
        weight: 30,
        taskTemplates: [
          { title: "Review flashcards for 15 min", category: "practice", effort: "light", estimatedMinutes: 15, recurrence: "daily" },
          { title: "Summarize a topic in your own words", category: "reflect", effort: "medium", estimatedMinutes: 20, recurrence: "daily" },
          { title: "Practice past exam questions", category: "practice", effort: "deep", estimatedMinutes: 45, recurrence: "weekly" },
          { title: "Create mind maps for a difficult topic", category: "learn", effort: "medium", estimatedMinutes: 25, recurrence: "weekly" }
        ]
      },
      {
        name: "Study Groups",
        description: "Collaborate and learn from peers",
        icon: "users",
        color: "#3498db",
        weight: 15,
        taskTemplates: [
          { title: "Attend or organize a study group session", category: "learn", effort: "medium", estimatedMinutes: 45, recurrence: "weekly" },
          { title: "Teach a concept to a friend or peer", category: "reflect", effort: "medium", estimatedMinutes: 20, recurrence: "weekly" },
          { title: "Discuss a challenging problem with classmates", category: "practice", effort: "light", estimatedMinutes: 15, recurrence: "weekly" }
        ]
      },
      {
        name: "Research & Reading",
        description: "Go beyond the curriculum to deepen understanding",
        icon: "search",
        color: "#5dade2",
        weight: 20,
        taskTemplates: [
          { title: "Read a research paper or extra resource", category: "learn", effort: "medium", estimatedMinutes: 25, recurrence: "weekly" },
          { title: "Explore a topic that sparked your curiosity", category: "learn", effort: "light", estimatedMinutes: 15, recurrence: "weekly" },
          { title: "Write a brief reflection on what you read", category: "reflect", effort: "light", estimatedMinutes: 10, recurrence: "weekly" }
        ]
      }
    ]
  },
  {
    id: "side-project",
    title: "Build a Side Project",
    description: "Go from idea to launch with focused execution",
    emoji: "⚡",
    gradient: "linear-gradient(135deg, #6b9e1f 0%, #c5df8b 100%)",
    systems: [
      {
        name: "Design & Planning",
        description: "Plan features, design interfaces, and define the roadmap",
        icon: "pen-tool",
        color: "#e67e22",
        weight: 20,
        taskTemplates: [
          { title: "Sketch or wireframe a feature", category: "build", effort: "medium", estimatedMinutes: 25, recurrence: "weekly" },
          { title: "Define user stories for the next sprint", category: "build", effort: "medium", estimatedMinutes: 20, recurrence: "weekly" },
          { title: "Research design inspiration and UI patterns", category: "learn", effort: "light", estimatedMinutes: 15, recurrence: "weekly" },
          { title: "Update your project roadmap/kanban", category: "reflect", effort: "light", estimatedMinutes: 10, recurrence: "weekly" }
        ]
      },
      {
        name: "Core Development",
        description: "Write code, build features, and ship",
        icon: "code",
        color: "#3d5a0f",
        weight: 40,
        taskTemplates: [
          { title: "Code for 45 min on the highest-priority feature", category: "build", effort: "deep", estimatedMinutes: 45, recurrence: "daily" },
          { title: "Fix a bug or refactor a messy part", category: "build", effort: "medium", estimatedMinutes: 25, recurrence: "daily" },
          { title: "Write or update tests for recent changes", category: "build", effort: "medium", estimatedMinutes: 20, recurrence: "weekly" },
          { title: "Push clean commits to version control", category: "build", effort: "light", estimatedMinutes: 5, recurrence: "daily" },
          { title: "Review and merge pending PRs or branches", category: "build", effort: "light", estimatedMinutes: 15, recurrence: "weekly" }
        ]
      },
      {
        name: "Testing & Iteration",
        description: "Test, gather feedback, and iterate on your product",
        icon: "check-circle",
        color: "#27ae60",
        weight: 20,
        taskTemplates: [
          { title: "Test a feature manually in different scenarios", category: "practice", effort: "medium", estimatedMinutes: 20, recurrence: "weekly" },
          { title: "Ask someone to try your project and give feedback", category: "apply", effort: "medium", estimatedMinutes: 15, recurrence: "biweekly" },
          { title: "Fix issues found during testing", category: "build", effort: "medium", estimatedMinutes: 30, recurrence: "weekly" },
          { title: "Write a brief reflection on what's working & not", category: "reflect", effort: "light", estimatedMinutes: 10, recurrence: "weekly" }
        ]
      },
      {
        name: "Launch Prep",
        description: "Prepare for public release and visibility",
        icon: "rocket",
        color: "#8e44ad",
        weight: 20,
        taskTemplates: [
          { title: "Write or update the project README", category: "build", effort: "medium", estimatedMinutes: 20, recurrence: "biweekly" },
          { title: "Create a demo video or screenshot gallery", category: "build", effort: "medium", estimatedMinutes: 30, recurrence: "biweekly" },
          { title: "Plan your launch strategy (where to post)", category: "apply", effort: "light", estimatedMinutes: 15, recurrence: "once" },
          { title: "Optimize performance or fix critical bugs", category: "build", effort: "deep", estimatedMinutes: 45, recurrence: "weekly" }
        ]
      }
    ]
  },
  {
    id: "custom",
    title: "Custom Goal",
    description: "Define your own unique path and action systems",
    emoji: "✨",
    gradient: "linear-gradient(135deg, #8ea73e 0%, #c5df8b 100%)",
    systems: []
  }
];

export function getTemplateById(id) {
  return INTENT_TEMPLATES.find(t => t.id === id) || INTENT_TEMPLATES[INTENT_TEMPLATES.length - 1];
}

export function getDefaultSystemsForTemplate(templateId) {
  const template = getTemplateById(templateId);
  return template.systems.map(s => ({ ...s }));
}
