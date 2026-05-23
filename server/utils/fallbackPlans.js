/**
 * Pre-baked fallback plans for common goals.
 * These are served when the Gemini API quota is exhausted, or as instant
 * responses for suggested/trending goals that haven't been cached yet.
 *
 * Generated once using the real Gemini prompts, then hardcoded here.
 */

const FALLBACK_PLANS = {
  "learn-python": {
    questions: [
      { id: "q1", question: "What's your current programming experience?", type: "select", options: ["Complete beginner", "Know another language", "Some Python basics"] },
      { id: "q2", question: "What do you want to build with Python?", type: "select", options: ["Web apps", "Data science / ML", "Automation scripts", "Not sure yet"] },
      { id: "q3", question: "How many hours per week can you dedicate?", type: "number", placeholder: "e.g. 10" },
      { id: "q4", question: "Do you prefer structured courses or learning by building?", type: "select", options: ["Structured courses", "Learn by building", "Mix of both"] }
    ],
    defaultAnswers: { q1: "Complete beginner", q2: "Not sure yet", q3: "10", q4: "Mix of both" },
    plan: {
      title: "Python Mastery — From Zero to Building Real Projects",
      description: "A structured path to learn Python programming from scratch, building practical projects along the way. You'll go from understanding basic syntax to writing real applications.",
      systems: [
        {
          name: "Core Syntax & Fundamentals",
          description: "Variables, data types, control flow, functions, and OOP basics",
          explanation: "This is the foundation — like learning the alphabet before writing. Every Python project uses these concepts.",
          weight: 30,
          color: "#2e86c1",
          icon: "book-open",
          effortHoursPerWeek: 3,
          isStarterFocus: true,
          taskTemplates: [
            { title: "Complete a Python basics lesson on variables and data types", category: "learn", effort: "medium", estimatedMinutes: 30, recurrence: "daily" },
            { title: "Solve 3 beginner coding challenges on loops and conditionals", category: "practice", effort: "medium", estimatedMinutes: 25, recurrence: "daily" },
            { title: "Write a small script that takes user input and processes it", category: "build", effort: "medium", estimatedMinutes: 30, recurrence: "weekly" },
            { title: "Study functions and write 3 reusable utility functions", category: "learn", effort: "deep", estimatedMinutes: 40, recurrence: "weekly" }
          ]
        },
        {
          name: "Hands-On Projects",
          description: "Build real mini-projects to solidify your understanding",
          explanation: "You learn programming by doing. Projects turn theory into muscle memory.",
          weight: 25,
          color: "#27ae60",
          icon: "hammer",
          effortHoursPerWeek: 3,
          isStarterFocus: true,
          taskTemplates: [
            { title: "Build a calculator app using functions", category: "build", effort: "medium", estimatedMinutes: 40, recurrence: "weekly" },
            { title: "Create a to-do list program with file storage", category: "build", effort: "deep", estimatedMinutes: 45, recurrence: "weekly" },
            { title: "Build a simple web scraper using requests + BeautifulSoup", category: "build", effort: "deep", estimatedMinutes: 50, recurrence: "biweekly" },
            { title: "Review and refactor your last project for cleaner code", category: "reflect", effort: "light", estimatedMinutes: 20, recurrence: "weekly" }
          ]
        },
        {
          name: "Problem Solving & Algorithms",
          description: "Develop computational thinking through challenges",
          explanation: "Problem-solving is the real skill behind programming. This trains your brain to break problems into code.",
          weight: 20,
          color: "#8e44ad",
          icon: "brain",
          effortHoursPerWeek: 2,
          isStarterFocus: false,
          taskTemplates: [
            { title: "Solve 2 easy problems on LeetCode or HackerRank", category: "practice", effort: "medium", estimatedMinutes: 30, recurrence: "daily" },
            { title: "Learn a new data structure: lists, dicts, sets, or tuples", category: "learn", effort: "medium", estimatedMinutes: 25, recurrence: "weekly" },
            { title: "Implement a sorting or searching algorithm from scratch", category: "practice", effort: "deep", estimatedMinutes: 40, recurrence: "biweekly" }
          ]
        },
        {
          name: "Libraries & Ecosystem",
          description: "Explore popular Python libraries relevant to your interests",
          explanation: "Python's power comes from its libraries. Learning the right ones unlocks entire career paths.",
          weight: 15,
          color: "#e67e22",
          icon: "folder-code",
          effortHoursPerWeek: 1.5,
          isStarterFocus: false,
          taskTemplates: [
            { title: "Explore a new Python library: read docs and run examples", category: "learn", effort: "medium", estimatedMinutes: 30, recurrence: "weekly" },
            { title: "Build a mini-project using a library you just learned", category: "build", effort: "deep", estimatedMinutes: 45, recurrence: "biweekly" },
            { title: "Set up a virtual environment and manage dependencies with pip", category: "apply", effort: "light", estimatedMinutes: 20, recurrence: "weekly" }
          ]
        },
        {
          name: "Community & Portfolio",
          description: "Share your work, get feedback, build your presence",
          explanation: "Sharing your journey publicly accelerates learning and builds proof of your skills.",
          weight: 10,
          color: "#5c6bc0",
          icon: "users",
          effortHoursPerWeek: 1,
          isStarterFocus: false,
          taskTemplates: [
            { title: "Push your latest project to GitHub with a clean README", category: "apply", effort: "light", estimatedMinutes: 20, recurrence: "weekly" },
            { title: "Write a short blog post or tweet about something you learned", category: "reflect", effort: "light", estimatedMinutes: 15, recurrence: "weekly" },
            { title: "Read and comment on someone else's Python project on GitHub", category: "apply", effort: "light", estimatedMinutes: 15, recurrence: "biweekly" }
          ]
        }
      ],
      starterFocusNote: "Start with Core Syntax and Hands-On Projects. You need the fundamentals before algorithms or libraries make sense. Building early keeps motivation high.",
      adaptivePhilosophy: "Don't rigidly follow a schedule. On high-energy days, tackle projects and algorithms. On low-energy days, do light reading or community tasks. Consistency beats intensity."
    }
  },

  "devops-career": {
    questions: [
      { id: "q1", question: "What's your current technical background?", type: "select", options: ["Software developer", "IT/Sysadmin", "Student/Fresh grad", "Non-tech background"] },
      { id: "q2", question: "Are you familiar with Linux and command line?", type: "select", options: ["Very comfortable", "Basic knowledge", "Never used it"] },
      { id: "q3", question: "How many hours per week can you dedicate?", type: "number", placeholder: "e.g. 15" },
      { id: "q4", question: "Do you have a target timeline for landing a DevOps role?", type: "select", options: ["3 months", "6 months", "No rush, learning for growth"] }
    ],
    defaultAnswers: { q1: "Software developer", q2: "Basic knowledge", q3: "15", q4: "6 months" },
    plan: {
      title: "DevOps Engineering — From Foundations to Job-Ready",
      description: "A comprehensive path to become a DevOps engineer, covering Linux, cloud, CI/CD, containerization, and infrastructure as code. Built for real-world job readiness.",
      systems: [
        {
          name: "Linux & Networking Fundamentals",
          description: "Command line mastery, shell scripting, networking basics",
          explanation: "Linux runs most of the internet. DevOps lives on the command line — this is your daily workspace.",
          weight: 25,
          color: "#e67e22",
          icon: "terminal",
          effortHoursPerWeek: 4,
          isStarterFocus: true,
          taskTemplates: [
            { title: "Practice 10 essential Linux commands in a terminal", category: "practice", effort: "light", estimatedMinutes: 20, recurrence: "daily" },
            { title: "Write a bash script to automate a repetitive task", category: "build", effort: "medium", estimatedMinutes: 30, recurrence: "weekly" },
            { title: "Study networking concepts: DNS, TCP/IP, HTTP, ports", category: "learn", effort: "medium", estimatedMinutes: 30, recurrence: "weekly" },
            { title: "Set up an SSH connection and configure key-based auth", category: "apply", effort: "medium", estimatedMinutes: 25, recurrence: "weekly" }
          ]
        },
        {
          name: "Cloud Platforms (AWS/GCP/Azure)",
          description: "Core cloud services, compute, storage, networking in the cloud",
          explanation: "Cloud is where modern apps run. Understanding at least one cloud provider is essential for any DevOps role.",
          weight: 25,
          color: "#2e86c1",
          icon: "cloud",
          effortHoursPerWeek: 4,
          isStarterFocus: true,
          taskTemplates: [
            { title: "Complete a cloud platform tutorial module (EC2, S3, VPC, etc.)", category: "learn", effort: "medium", estimatedMinutes: 35, recurrence: "daily" },
            { title: "Deploy a simple web app to a cloud VM", category: "build", effort: "deep", estimatedMinutes: 45, recurrence: "weekly" },
            { title: "Study IAM, security groups, and access control", category: "learn", effort: "medium", estimatedMinutes: 30, recurrence: "weekly" }
          ]
        },
        {
          name: "CI/CD & Automation",
          description: "GitHub Actions, Jenkins, automated testing and deployment pipelines",
          explanation: "CI/CD automates the journey from code to production. It's the heart of DevOps workflow.",
          weight: 20,
          color: "#27ae60",
          icon: "git-branch",
          effortHoursPerWeek: 3,
          isStarterFocus: false,
          taskTemplates: [
            { title: "Set up a GitHub Actions pipeline for a sample project", category: "build", effort: "deep", estimatedMinutes: 45, recurrence: "weekly" },
            { title: "Add automated testing to your CI pipeline", category: "build", effort: "medium", estimatedMinutes: 30, recurrence: "weekly" },
            { title: "Study CI/CD best practices and common patterns", category: "learn", effort: "light", estimatedMinutes: 20, recurrence: "weekly" }
          ]
        },
        {
          name: "Containers & Orchestration",
          description: "Docker, Kubernetes, container networking and management",
          explanation: "Containers package apps so they run anywhere. Kubernetes manages containers at scale — both are must-know DevOps tools.",
          weight: 20,
          color: "#8e44ad",
          icon: "server",
          effortHoursPerWeek: 3,
          isStarterFocus: false,
          taskTemplates: [
            { title: "Containerize a project using Docker and write a Dockerfile", category: "build", effort: "medium", estimatedMinutes: 35, recurrence: "weekly" },
            { title: "Learn Docker Compose and set up a multi-container app", category: "build", effort: "deep", estimatedMinutes: 45, recurrence: "biweekly" },
            { title: "Deploy a pod on a local Kubernetes cluster (minikube)", category: "apply", effort: "deep", estimatedMinutes: 50, recurrence: "biweekly" }
          ]
        },
        {
          name: "Projects & Interview Prep",
          description: "Portfolio projects, resume, interview scenarios",
          explanation: "Real projects prove your skills. A strong portfolio is often more convincing than certifications.",
          weight: 10,
          color: "#e07460",
          icon: "rocket",
          effortHoursPerWeek: 1.5,
          isStarterFocus: false,
          taskTemplates: [
            { title: "Work on your portfolio DevOps project (infra as code + CI/CD + cloud)", category: "build", effort: "deep", estimatedMinutes: 50, recurrence: "weekly" },
            { title: "Practice answering a DevOps interview question out loud", category: "practice", effort: "light", estimatedMinutes: 15, recurrence: "daily" },
            { title: "Update your resume and LinkedIn with new DevOps skills", category: "apply", effort: "light", estimatedMinutes: 20, recurrence: "biweekly" }
          ]
        }
      ],
      starterFocusNote: "Start with Linux/Networking and Cloud. These two form the base everything else builds on. You can't do CI/CD or containers without understanding the underlying systems.",
      adaptivePhilosophy: "Alternate between theory and hands-on daily. If you're tired, watch a tutorial. If you're energized, build something. The key is showing up every day, even for just 20 minutes."
    }
  },

  "fitness-transformation": {
    questions: [
      { id: "q1", question: "What's your current fitness level?", type: "select", options: ["Complete beginner", "Used to work out", "Moderately active", "Already athletic"] },
      { id: "q2", question: "What's your primary fitness goal?", type: "select", options: ["Lose weight", "Build muscle", "General health", "Athletic performance"] },
      { id: "q3", question: "How many days per week can you work out?", type: "number", placeholder: "e.g. 4" },
      { id: "q4", question: "Do you have access to a gym or prefer home workouts?", type: "select", options: ["Gym access", "Home workouts only", "Mix of both"] }
    ],
    defaultAnswers: { q1: "Complete beginner", q2: "General health", q3: "4", q4: "Mix of both" },
    plan: {
      title: "Fitness Transformation — Build Sustainable Health Habits",
      description: "A holistic fitness plan that builds exercise, nutrition, sleep, and mindset habits gradually. Designed for long-term consistency, not crash dieting.",
      systems: [
        {
          name: "Exercise & Movement",
          description: "Progressive workout routines tailored to your level",
          explanation: "Regular movement is the foundation. Start easy, build up. Consistency matters more than intensity.",
          weight: 35,
          color: "#e07460",
          icon: "dumbbell",
          effortHoursPerWeek: 4,
          isStarterFocus: true,
          taskTemplates: [
            { title: "Complete today's workout routine (follow progressive plan)", category: "practice", effort: "deep", estimatedMinutes: 40, recurrence: "daily" },
            { title: "Do a 15-minute mobility and stretching session", category: "practice", effort: "light", estimatedMinutes: 15, recurrence: "daily" },
            { title: "Try a new exercise variation you haven't done before", category: "apply", effort: "medium", estimatedMinutes: 20, recurrence: "weekly" },
            { title: "Record your workout performance (weights, reps, times)", category: "reflect", effort: "light", estimatedMinutes: 5, recurrence: "daily" }
          ]
        },
        {
          name: "Nutrition & Diet",
          description: "Clean eating habits, meal prep, calorie awareness",
          explanation: "You can't out-exercise a bad diet. Nutrition is 70% of the transformation equation.",
          weight: 30,
          color: "#27ae60",
          icon: "apple",
          effortHoursPerWeek: 3,
          isStarterFocus: true,
          taskTemplates: [
            { title: "Prepare a high-protein, balanced meal for the day", category: "apply", effort: "medium", estimatedMinutes: 30, recurrence: "daily" },
            { title: "Track your meals and water intake", category: "reflect", effort: "light", estimatedMinutes: 5, recurrence: "daily" },
            { title: "Learn a new healthy recipe and cook it", category: "learn", effort: "medium", estimatedMinutes: 40, recurrence: "weekly" },
            { title: "Meal prep 3 lunches for the upcoming week", category: "build", effort: "deep", estimatedMinutes: 60, recurrence: "weekly" }
          ]
        },
        {
          name: "Sleep & Recovery",
          description: "Optimize sleep quality and recovery between workouts",
          explanation: "Muscles grow during rest, not during exercise. Poor sleep kills all your gym progress.",
          weight: 15,
          color: "#5c6bc0",
          icon: "moon",
          effortHoursPerWeek: 1,
          isStarterFocus: false,
          taskTemplates: [
            { title: "Set and follow a consistent bedtime tonight", category: "apply", effort: "light", estimatedMinutes: 10, recurrence: "daily" },
            { title: "Do a 10-minute wind-down routine before bed (no screens)", category: "practice", effort: "light", estimatedMinutes: 10, recurrence: "daily" },
            { title: "Rate your sleep quality and note what affected it", category: "reflect", effort: "light", estimatedMinutes: 5, recurrence: "daily" }
          ]
        },
        {
          name: "Mindset & Accountability",
          description: "Building mental resilience and tracking progress",
          explanation: "The biggest battles are mental. Building a growth mindset keeps you going when motivation fades.",
          weight: 20,
          color: "#ab47bc",
          icon: "brain",
          effortHoursPerWeek: 1.5,
          isStarterFocus: true,
          taskTemplates: [
            { title: "Take a progress photo and compare with last month", category: "reflect", effort: "light", estimatedMinutes: 5, recurrence: "biweekly" },
            { title: "Journal about how your body feels and energy levels", category: "reflect", effort: "light", estimatedMinutes: 10, recurrence: "daily" },
            { title: "Read or listen to a fitness motivation/education resource", category: "learn", effort: "light", estimatedMinutes: 15, recurrence: "weekly" },
            { title: "Share your progress with an accountability partner", category: "apply", effort: "light", estimatedMinutes: 10, recurrence: "weekly" }
          ]
        }
      ],
      starterFocusNote: "Start with Exercise, Nutrition, and Mindset. Sleep optimization can come in week 3. Don't change everything at once — build one habit at a time.",
      adaptivePhilosophy: "Listen to your body. Rest days are productive days. If you feel exhausted, swap a workout for stretching and meal prep. Progress isn't linear — bad weeks happen and that's normal."
    }
  },

  "content-creation": {
    questions: [
      { id: "q1", question: "What platform do you want to focus on?", type: "select", options: ["YouTube", "Twitter/X", "Instagram/TikTok", "Blog/Newsletter", "Multiple platforms"] },
      { id: "q2", question: "What niche or topic area interests you?", type: "text", placeholder: "e.g. tech, fitness, personal finance, cooking" },
      { id: "q3", question: "How many hours per week can you dedicate to content?", type: "number", placeholder: "e.g. 10" },
      { id: "q4", question: "Have you created content before?", type: "select", options: ["Complete beginner", "Tried but inconsistent", "Active but want to grow"] }
    ],
    defaultAnswers: { q1: "Multiple platforms", q2: "tech", q3: "10", q4: "Tried but inconsistent" },
    plan: {
      title: "Content Creator — Build Your Audience From Scratch",
      description: "A systematic approach to creating consistent, high-quality content, growing an audience, and building a personal brand across platforms.",
      systems: [
        {
          name: "Content Production",
          description: "Ideation, scripting, recording, editing workflow",
          explanation: "Content creation is a production pipeline. Having a repeatable process eliminates creative blocks.",
          weight: 35,
          color: "#e67e22",
          icon: "pen-tool",
          effortHoursPerWeek: 4,
          isStarterFocus: true,
          taskTemplates: [
            { title: "Brainstorm 5 content ideas based on trending topics in your niche", category: "practice", effort: "medium", estimatedMinutes: 25, recurrence: "weekly" },
            { title: "Write a script or outline for your next piece of content", category: "build", effort: "medium", estimatedMinutes: 30, recurrence: "weekly" },
            { title: "Create and publish one piece of content (video/post/article)", category: "build", effort: "deep", estimatedMinutes: 60, recurrence: "weekly" },
            { title: "Repurpose your latest content for a different platform", category: "apply", effort: "medium", estimatedMinutes: 25, recurrence: "weekly" }
          ]
        },
        {
          name: "Audience Growth",
          description: "Engagement strategies, networking, community building",
          explanation: "Great content with no audience is a diary. You need to actively participate in your community.",
          weight: 25,
          color: "#2e86c1",
          icon: "users",
          effortHoursPerWeek: 2.5,
          isStarterFocus: true,
          taskTemplates: [
            { title: "Engage meaningfully with 10 posts in your niche", category: "apply", effort: "light", estimatedMinutes: 20, recurrence: "daily" },
            { title: "Reply to all comments on your latest content", category: "apply", effort: "light", estimatedMinutes: 15, recurrence: "daily" },
            { title: "Connect with one creator in your niche for potential collaboration", category: "apply", effort: "medium", estimatedMinutes: 20, recurrence: "weekly" }
          ]
        },
        {
          name: "Skills & Editing",
          description: "Improve writing, video editing, design, and presentation skills",
          explanation: "Better skills = better content = faster growth. Invest in learning the craft.",
          weight: 20,
          color: "#8e44ad",
          icon: "layout",
          effortHoursPerWeek: 2,
          isStarterFocus: false,
          taskTemplates: [
            { title: "Watch a tutorial on improving your content format (editing/writing/design)", category: "learn", effort: "medium", estimatedMinutes: 25, recurrence: "weekly" },
            { title: "Study a viral piece of content in your niche — analyze why it worked", category: "learn", effort: "medium", estimatedMinutes: 20, recurrence: "weekly" },
            { title: "Practice a specific skill: thumbnail design, hook writing, or editing", category: "practice", effort: "medium", estimatedMinutes: 30, recurrence: "weekly" }
          ]
        },
        {
          name: "Analytics & Strategy",
          description: "Track metrics, iterate on what works, plan content calendar",
          explanation: "Data tells you what your audience wants. Review your numbers weekly to guide decisions.",
          weight: 20,
          color: "#27ae60",
          icon: "search",
          effortHoursPerWeek: 1.5,
          isStarterFocus: false,
          taskTemplates: [
            { title: "Review analytics: what performed best this week and why?", category: "reflect", effort: "light", estimatedMinutes: 15, recurrence: "weekly" },
            { title: "Plan next week's content calendar with topics and deadlines", category: "build", effort: "medium", estimatedMinutes: 25, recurrence: "weekly" },
            { title: "Research trending topics and hashtags in your niche", category: "learn", effort: "light", estimatedMinutes: 15, recurrence: "weekly" }
          ]
        }
      ],
      starterFocusNote: "Focus on Content Production and Audience Growth first. You can't optimize what doesn't exist. Start publishing consistently, even if it's imperfect — you'll improve as you go.",
      adaptivePhilosophy: "Batch your content creation on high-energy days. Use low-energy days for engagement and analytics. The algorithm rewards consistency, so showing up regularly beats occasional perfection."
    }
  },

  "learn-guitar": {
    questions: [
      { id: "q1", question: "Have you played any musical instrument before?", type: "select", options: ["Never touched an instrument", "Played something else", "Tried guitar briefly"] },
      { id: "q2", question: "What kind of music do you want to play?", type: "select", options: ["Pop/Rock", "Classical", "Fingerstyle", "Blues/Jazz", "Just campfire songs"] },
      { id: "q3", question: "How many minutes per day can you practice?", type: "number", placeholder: "e.g. 30" },
      { id: "q4", question: "Do you already own a guitar?", type: "select", options: ["Yes, acoustic", "Yes, electric", "Not yet"] }
    ],
    defaultAnswers: { q1: "Never touched an instrument", q2: "Pop/Rock", q3: "30", q4: "Yes, acoustic" },
    plan: {
      title: "Guitar Journey — Play Your Favorite Songs in 3 Months",
      description: "A progressive guitar learning plan that takes you from holding the guitar for the first time to playing complete songs with confidence.",
      systems: [
        {
          name: "Chords & Strumming",
          description: "Open chords, barre chords, strumming patterns",
          explanation: "Chords are the building blocks of 90% of songs. Master 8 basic chords and you can play thousands of songs.",
          weight: 35,
          color: "#e67e22",
          icon: "repeat",
          effortHoursPerWeek: 2.5,
          isStarterFocus: true,
          taskTemplates: [
            { title: "Practice chord transitions: switch between 2 chords smoothly for 5 mins", category: "practice", effort: "medium", estimatedMinutes: 15, recurrence: "daily" },
            { title: "Learn a new strumming pattern and apply it to a chord progression", category: "learn", effort: "medium", estimatedMinutes: 20, recurrence: "weekly" },
            { title: "Practice a new chord shape until you can play it cleanly", category: "practice", effort: "medium", estimatedMinutes: 15, recurrence: "weekly" }
          ]
        },
        {
          name: "Song Learning",
          description: "Learn and play complete songs from start to finish",
          explanation: "Songs are why you picked up the guitar. Learning songs keeps motivation high and applies all your skills.",
          weight: 30,
          color: "#27ae60",
          icon: "mic",
          effortHoursPerWeek: 2,
          isStarterFocus: true,
          taskTemplates: [
            { title: "Practice the song you're currently learning (chorus + verse)", category: "practice", effort: "medium", estimatedMinutes: 20, recurrence: "daily" },
            { title: "Learn the chords and structure of a new song", category: "learn", effort: "medium", estimatedMinutes: 25, recurrence: "weekly" },
            { title: "Play through a song you've learned without stopping", category: "apply", effort: "medium", estimatedMinutes: 15, recurrence: "weekly" }
          ]
        },
        {
          name: "Finger Dexterity & Technique",
          description: "Finger exercises, picking technique, hand positioning",
          explanation: "Your fingers need to build muscle memory and strength. Daily exercises make everything else easier.",
          weight: 20,
          color: "#8e44ad",
          icon: "repeat",
          effortHoursPerWeek: 1,
          isStarterFocus: true,
          taskTemplates: [
            { title: "Do the spider exercise: chromatic finger walk up and down the fretboard", category: "practice", effort: "light", estimatedMinutes: 10, recurrence: "daily" },
            { title: "Practice alternate picking on a single string at slow tempo", category: "practice", effort: "light", estimatedMinutes: 10, recurrence: "daily" }
          ]
        },
        {
          name: "Music Theory Basics",
          description: "Understanding keys, scales, and how songs are constructed",
          explanation: "A little theory goes a long way. It helps you understand WHY chords sound good together and learn songs faster.",
          weight: 15,
          color: "#5c6bc0",
          icon: "book-open",
          effortHoursPerWeek: 1,
          isStarterFocus: false,
          taskTemplates: [
            { title: "Learn about a music theory concept: keys, scales, or intervals", category: "learn", effort: "light", estimatedMinutes: 15, recurrence: "weekly" },
            { title: "Identify the key and chord progression of a song you know", category: "apply", effort: "light", estimatedMinutes: 15, recurrence: "biweekly" }
          ]
        }
      ],
      starterFocusNote: "Chords, Songs, and Finger Dexterity first. Theory can wait. You want to be playing music from day one — that's what keeps you coming back to practice.",
      adaptivePhilosophy: "Practice every day, even if it's just 10 minutes. Short daily sessions beat long weekly ones for muscle memory. If your fingers hurt, switch to theory or listening."
    }
  },

  "data-science": {
    questions: [
      { id: "q1", question: "What's your math and statistics background?", type: "select", options: ["Strong (college-level)", "Basic (high school)", "Minimal/Rusty"] },
      { id: "q2", question: "Do you know any programming language?", type: "select", options: ["Python", "R", "Another language", "No programming experience"] },
      { id: "q3", question: "How many hours per week can you dedicate?", type: "number", placeholder: "e.g. 12" },
      { id: "q4", question: "What interests you most about data science?", type: "select", options: ["Machine learning / AI", "Data analysis & visualization", "Business analytics", "Research / Academia"] }
    ],
    defaultAnswers: { q1: "Basic (high school)", q2: "Python", q3: "12", q4: "Machine learning / AI" },
    plan: {
      title: "Data Science — From Fundamentals to ML Projects",
      description: "A structured learning path covering Python for data science, statistics, machine learning, and portfolio projects to break into the field.",
      systems: [
        {
          name: "Python for Data Science",
          description: "NumPy, Pandas, Matplotlib, Jupyter notebooks",
          explanation: "Python is the lingua franca of data science. These libraries are your daily tools for handling and visualizing data.",
          weight: 25,
          color: "#2e86c1",
          icon: "code",
          effortHoursPerWeek: 3,
          isStarterFocus: true,
          taskTemplates: [
            { title: "Complete a Pandas tutorial: data loading, filtering, grouping", category: "learn", effort: "medium", estimatedMinutes: 30, recurrence: "daily" },
            { title: "Analyze a real dataset and create 3 visualizations", category: "build", effort: "deep", estimatedMinutes: 45, recurrence: "weekly" },
            { title: "Practice NumPy array operations and broadcasting", category: "practice", effort: "medium", estimatedMinutes: 25, recurrence: "weekly" }
          ]
        },
        {
          name: "Statistics & Math",
          description: "Probability, distributions, hypothesis testing, linear algebra basics",
          explanation: "Statistics is the backbone of data science. Without it, ML is just pressing buttons without understanding the output.",
          weight: 25,
          color: "#e67e22",
          icon: "brain",
          effortHoursPerWeek: 3,
          isStarterFocus: true,
          taskTemplates: [
            { title: "Study a statistics concept: distributions, p-values, or correlation", category: "learn", effort: "medium", estimatedMinutes: 30, recurrence: "daily" },
            { title: "Solve practice problems on probability and hypothesis testing", category: "practice", effort: "medium", estimatedMinutes: 25, recurrence: "weekly" },
            { title: "Apply statistical analysis to a real dataset", category: "apply", effort: "deep", estimatedMinutes: 40, recurrence: "weekly" }
          ]
        },
        {
          name: "Machine Learning",
          description: "Supervised/unsupervised learning, model evaluation, scikit-learn",
          explanation: "ML is where data science gets exciting. Models learn patterns from data to make predictions.",
          weight: 25,
          color: "#8e44ad",
          icon: "brain",
          effortHoursPerWeek: 3,
          isStarterFocus: false,
          taskTemplates: [
            { title: "Study an ML algorithm: how it works, when to use it, pros/cons", category: "learn", effort: "deep", estimatedMinutes: 40, recurrence: "weekly" },
            { title: "Train a model on a Kaggle dataset and evaluate its performance", category: "build", effort: "deep", estimatedMinutes: 50, recurrence: "weekly" },
            { title: "Practice feature engineering on a messy dataset", category: "practice", effort: "medium", estimatedMinutes: 35, recurrence: "weekly" }
          ]
        },
        {
          name: "Projects & Portfolio",
          description: "End-to-end projects, Kaggle competitions, GitHub portfolio",
          explanation: "Projects are how you prove your skills. A strong portfolio with 3-4 quality projects can land you interviews.",
          weight: 25,
          color: "#27ae60",
          icon: "rocket",
          effortHoursPerWeek: 3,
          isStarterFocus: false,
          taskTemplates: [
            { title: "Work on your portfolio project: data cleaning and EDA phase", category: "build", effort: "deep", estimatedMinutes: 50, recurrence: "weekly" },
            { title: "Submit a Kaggle notebook and compare with top solutions", category: "apply", effort: "deep", estimatedMinutes: 45, recurrence: "biweekly" },
            { title: "Write a project README explaining your approach and findings", category: "reflect", effort: "medium", estimatedMinutes: 25, recurrence: "biweekly" }
          ]
        }
      ],
      starterFocusNote: "Start with Python for Data Science and Statistics. You need both before ML makes sense. Don't jump to deep learning tutorials before mastering the basics.",
      adaptivePhilosophy: "Alternate between theory and practice. Every concept you learn should be applied to a real dataset within 24 hours. Kaggle notebooks are great for guided practice."
    }
  }
};

// ── Stop words for goal normalization ──
const STOP_WORDS = new Set([
  "i", "me", "my", "want", "to", "a", "an", "the", "be", "become", "get",
  "start", "begin", "learn", "how", "do", "make", "build", "create",
  "good", "better", "best", "at", "in", "on", "for", "with", "and",
  "or", "of", "is", "it", "this", "that", "from", "into", "about",
  "can", "should", "would", "could", "need", "help", "please", "more",
  "really", "very", "just", "also", "so", "too", "will", "am", "are",
  "was", "were", "been", "being", "have", "has", "had", "having",
]);

/**
 * Normalize a goal string for matching.
 * Lowercases, removes punctuation and stop words, sorts remaining keywords.
 * Returns { normalized: string, keywords: string[] }
 */
function normalizeGoal(goal) {
  const keywords = goal
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));

  // Deduplicate and sort for stable cache keys
  const unique = [...new Set(keywords)].sort();
  return {
    normalized: unique.join(" "),
    keywords: unique,
  };
}

/**
 * Calculate keyword overlap ratio between two keyword arrays.
 * Returns a number between 0 and 1.
 */
function keywordOverlap(kwA, kwB) {
  if (!kwA.length || !kwB.length) return 0;
  const setA = new Set(kwA);
  const setB = new Set(kwB);
  const intersection = [...setA].filter((x) => setB.has(x));
  return intersection.length / Math.max(setA.size, setB.size);
}

/**
 * Find the best matching fallback plan for a given goal.
 * Returns the plan object or null if no reasonable match found.
 */
function findFallback(goal) {
  const { keywords } = normalizeGoal(goal);
  if (keywords.length === 0) return null;

  let bestMatch = null;
  let bestScore = 0;

  // Check each fallback plan's keywords
  const fallbackEntries = Object.entries(FALLBACK_PLANS);
  for (const [key, plan] of fallbackEntries) {
    // Generate keywords from the fallback key and plan title
    const fallbackKw = normalizeGoal(
      `${key.replace(/-/g, " ")} ${plan.plan.title}`
    ).keywords;
    const score = keywordOverlap(keywords, fallbackKw);
    if (score > bestScore) {
      bestScore = score;
      bestMatch = plan;
    }
  }

  // Require at least 25% keyword overlap for a fallback match
  return bestScore >= 0.25 ? bestMatch : null;
}

/**
 * Get all fallback plans as an array (for seeding trending suggestions).
 */
function getAllFallbacks() {
  return Object.entries(FALLBACK_PLANS).map(([key, data]) => ({
    key,
    title: data.plan.title,
    goalText: key.replace(/-/g, " "),
    data,
  }));
}

module.exports = {
  FALLBACK_PLANS,
  normalizeGoal,
  keywordOverlap,
  findFallback,
  getAllFallbacks,
  STOP_WORDS,
};
