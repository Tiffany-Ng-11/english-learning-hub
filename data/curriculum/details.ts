import type { LessonDetail } from "@/lib/curriculum/types";

/**
 * Hand-written, original lesson content (no copyrighted text).
 * Week 1 is complete; other days fall back to the blueprint task + resource library
 * until their detail is added here. Keys are day numbers.
 */
export const LESSON_DETAILS: Record<number, LessonDetail> = {
  1: {
    objective: "Introduce yourself in about 1 minute: name, job, hometown, and one hobby.",
    situation: "It is your first day in an online English class. The teacher asks everyone to introduce themselves.",
    listening: {
      title: "Meeting a new classmate",
      script: [
        { speaker: "Anna", text: "Hi, I'm Anna. Nice to meet you." },
        { speaker: "Minh", text: "Nice to meet you too. I'm Minh. I'm from Da Nang, but I live in Ho Chi Minh City now." },
        { speaker: "Anna", text: "Oh, nice! What do you do, Minh?" },
        { speaker: "Minh", text: "I work in marketing for an online shop. How about you?" },
        { speaker: "Anna", text: "I'm a nurse. I work at a hospital near my home. In my free time, I like cooking." },
        { speaker: "Minh", text: "I love cooking too! And I play badminton on weekends." },
      ],
      questions: [
        { type: "main-idea", question: "What are the two people doing?", options: ["Ordering food", "Introducing themselves", "Planning a trip"], answer: "Introducing themselves" },
        { type: "detail", question: "Where is Minh from?", options: ["Hanoi", "Da Nang", "Ho Chi Minh City"], answer: "Da Nang" },
        { type: "detail", question: "What is Anna's job?", options: ["Teacher", "Nurse", "Marketer"], answer: "Nurse" },
        { type: "detail", question: "What does Minh do on weekends?", answer: "He plays badminton." },
      ],
    },
    speaking: {
      prompts: [
        "Introduce yourself in about 1 minute. Say your name, where you are from, where you live now, what you do, and one thing you enjoy.",
      ],
      prepSeconds: 60,
      targetSeconds: 60,
      usefulPhrases: ["My name is … / I'm …", "I'm from … but I live in … now.", "I work as a … / I work in …", "In my free time, I like …", "Nice to meet you."],
    },
    reading: {
      title: "A short profile",
      text:
        "Hello! My name is Lan. I am 27 years old and I come from Hue. Now I live in Hanoi with my sister. I work as an accountant at a small company. My job is busy, but I like my colleagues. After work, I usually go for a walk by the lake. On Sundays, I visit my parents or read books at a café. This year, I want to improve my English because I would like to work with international clients.",
      questions: [
        { type: "main-idea", question: "What is the text mainly about?", options: ["Lan's company", "Lan's life and goals", "Cafés in Hanoi"], answer: "Lan's life and goals" },
        { type: "detail", question: "Who does Lan live with?", answer: "Her sister." },
        { type: "detail", question: "What does Lan usually do after work?", answer: "She goes for a walk by the lake." },
        { type: "inference", question: "Why does Lan want to improve her English?", answer: "She would like to work with international clients." },
      ],
    },
    writing: {
      prompt: "Write about 80 words about yourself. Include your name, hometown, where you live, your job or studies, a hobby, and one goal.",
      minWords: 70,
      maxWords: 100,
      checklist: ["I wrote my name and hometown", "I wrote about my job or studies", "I included one hobby", "I wrote one goal with 'want to' or 'would like to'", "Every sentence has a subject and a verb"],
    },
    vocabulary: [
      { phrase: "come from", meaningVi: "đến từ, quê ở", definition: "to be born in or live in a place first", partOfSpeech: "phrasal verb", example: "I come from Da Nang.", collocations: ["come from a small town", "come originally from"] },
      { phrase: "work as a …", meaningVi: "làm nghề …", definition: "to have a particular job", partOfSpeech: "phrase", example: "She works as a nurse.", collocations: ["work as an accountant", "work as a designer"] },
      { phrase: "work in marketing", meaningVi: "làm trong ngành marketing", definition: "to have a job in a certain area", partOfSpeech: "phrase", example: "I work in marketing for an online shop.", collocations: ["work in sales", "work in finance"] },
      { phrase: "in my free time", meaningVi: "trong thời gian rảnh", definition: "when I am not working or studying", partOfSpeech: "phrase", example: "In my free time, I like cooking." },
      { phrase: "nice to meet you", meaningVi: "rất vui được gặp bạn", definition: "a polite thing to say when you meet someone for the first time", partOfSpeech: "expression", example: "Hi, I'm Anna. Nice to meet you." },
      { phrase: "would like to", meaningVi: "muốn (lịch sự)", definition: "a polite way to say 'want to'", partOfSpeech: "modal phrase", example: "I would like to work with international clients." },
    ],
    grammar: {
      title: "Present simple with be and other verbs",
      structure: "I am / You are / She is …   |   I work / She works …",
      explanationVi: "Dùng thì hiện tại đơn để nói về thông tin cá nhân và sự thật. Với he/she/it, động từ thường thêm -s/-es (works, lives, watches).",
      examples: ["I am from Hue.", "She lives in Hanoi.", "My brother works in a bank."],
      commonMistakes: [
        { wrong: "I from Da Nang.", right: "I am from Da Nang." },
        { wrong: "She work in a hospital.", right: "She works in a hospital." },
        { wrong: "I am work as a teacher.", right: "I work as a teacher." },
      ],
    },
  },
  2: {
    objective: "Ask and answer basic personal-information questions (name, age, hometown, occupation).",
    situation: "You are filling in a form at a new gym, and the receptionist asks you some questions.",
    listening: {
      title: "At the gym reception",
      script: [
        { speaker: "Receptionist", text: "Good morning. Can I have your full name, please?" },
        { speaker: "Hoa", text: "Sure. It's Tran Thi Hoa." },
        { speaker: "Receptionist", text: "How do you spell your last name?" },
        { speaker: "Hoa", text: "T-R-A-N." },
        { speaker: "Receptionist", text: "Thank you. And what do you do?" },
        { speaker: "Hoa", text: "I'm a graphic designer." },
        { speaker: "Receptionist", text: "What's your phone number?" },
        { speaker: "Hoa", text: "It's 0912 345 678." },
        { speaker: "Receptionist", text: "Great. When would you like to start?" },
        { speaker: "Hoa", text: "Next Monday, please." },
      ],
      questions: [
        { type: "main-idea", question: "Where is the conversation?", options: ["At a bank", "At a gym", "At a school"], answer: "At a gym" },
        { type: "detail", question: "What is Hoa's job?", answer: "She is a graphic designer." },
        { type: "detail", question: "When does Hoa want to start?", answer: "Next Monday." },
      ],
    },
    speaking: {
      prompts: [
        "Answer these 10 questions aloud in full sentences: What's your name? How do you spell it? How old are you? Where are you from? Where do you live now? What do you do? Where do you work? Do you like your job? What do you do in your free time? Why are you learning English?",
      ],
      prepSeconds: 30,
      targetSeconds: 120,
      usefulPhrases: ["It's spelled …", "I'm … years old.", "I live in … with …", "I work for … / I work at …", "I'm learning English because …"],
    },
    reading: {
      title: "New member profile",
      text:
        "Name: David Nguyen\nAge: 31\nHometown: Can Tho\nCurrent city: Ho Chi Minh City\nOccupation: Sales manager at a furniture company\nLanguages: Vietnamese, English (intermediate)\nGoal: 'I want to get fit and sleep better. I usually sit at my desk for nine hours a day, so I need more exercise.'",
      questions: [
        { type: "detail", question: "Where does David live now?", answer: "Ho Chi Minh City." },
        { type: "detail", question: "What is his job?", answer: "Sales manager at a furniture company." },
        { type: "inference", question: "Why does David need more exercise?", answer: "Because he sits at his desk for about nine hours a day." },
      ],
    },
    writing: {
      prompt: "Write a short introduction (60–80 words) for a new member profile. Answer at least 6 of today's questions.",
      minWords: 60,
      maxWords: 90,
      checklist: ["I answered at least 6 questions", "I used 'I am' and 'I + verb' correctly", "I used capital letters for names and places"],
    },
    vocabulary: [
      { phrase: "full name", meaningVi: "họ và tên đầy đủ", definition: "your first name and family name together", partOfSpeech: "noun phrase", example: "Can I have your full name, please?" },
      { phrase: "last name / family name", meaningVi: "họ", definition: "the name you share with your family", partOfSpeech: "noun", example: "My last name is Nguyen." },
      { phrase: "How do you spell …?", meaningVi: "… đánh vần thế nào?", definition: "a question asking for the letters of a word", partOfSpeech: "question", example: "How do you spell your name?" },
      { phrase: "occupation", meaningVi: "nghề nghiệp", definition: "a person's job", partOfSpeech: "noun", example: "Occupation: sales manager." },
      { phrase: "hometown", meaningVi: "quê nhà", definition: "the town or city where you were born or grew up", partOfSpeech: "noun", example: "My hometown is Can Tho." },
      { phrase: "What do you do?", meaningVi: "Bạn làm nghề gì?", definition: "a common way to ask about someone's job", partOfSpeech: "question", example: "What do you do? – I'm a designer." },
    ],
    grammar: {
      title: "WH-questions with be and do",
      structure: "What/Where/How old + be + subject?   |   What/Where + do/does + subject + verb?",
      explanationVi: "Câu hỏi với 'be': Where are you from? Câu hỏi với động từ thường cần trợ động từ do/does: Where do you work?",
      examples: ["Where are you from?", "How old is your brother?", "What does she do?"],
      commonMistakes: [
        { wrong: "Where you work?", right: "Where do you work?" },
        { wrong: "What she does?", right: "What does she do?" },
        { wrong: "How old you are?", right: "How old are you?" },
      ],
    },
  },
  3: {
    objective: "Describe your weekday routine in order, using time expressions and frequency adverbs.",
    situation: "A new colleague asks what a normal weekday looks like for you.",
    listening: {
      title: "A busy weekday",
      script: [
        { speaker: "Tom", text: "What time do you usually get up, Linh?" },
        { speaker: "Linh", text: "At six thirty. I have a quick breakfast and then I take the bus to work." },
        { speaker: "Tom", text: "What time do you start work?" },
        { speaker: "Linh", text: "At eight. I have lunch with my team at twelve. I usually finish at five thirty." },
        { speaker: "Tom", text: "And in the evening?" },
        { speaker: "Linh", text: "I sometimes go to the gym. Then I cook dinner and watch a series. I go to bed at about eleven." },
      ],
      questions: [
        { type: "detail", question: "How does Linh go to work?", options: ["By motorbike", "By bus", "On foot"], answer: "By bus" },
        { type: "detail", question: "What time does she finish work?", answer: "At five thirty." },
        { type: "detail", question: "How often does she go to the gym?", options: ["Always", "Sometimes", "Never"], answer: "Sometimes" },
      ],
    },
    speaking: {
      prompts: ["Describe your typical weekday from morning to night. Use first, then, after that, and finally. Try to speak for 1–2 minutes."],
      prepSeconds: 60,
      targetSeconds: 90,
      usefulPhrases: ["I usually get up at …", "First, … Then, … After that, …", "I often / sometimes / never …", "I go to bed at about …"],
    },
    reading: {
      title: "Mai's weekday schedule",
      text:
        "6:15 – Wake up, drink water, stretch\n7:00 – Breakfast with family\n7:40 – Ride motorbike to the office\n8:15 – Check emails and plan the day\n12:00 – Lunch break\n13:00 – Team meeting (Mondays and Thursdays)\n17:30 – Leave the office\n19:00 – Online English class (Tuesdays and Fridays)\n22:30 – Read and go to bed",
      questions: [
        { type: "detail", question: "What does Mai do first at the office?", answer: "She checks emails and plans the day." },
        { type: "detail", question: "On which days does she have English class?", answer: "Tuesdays and Fridays." },
        { type: "inference", question: "Is Mai's morning busy or relaxed? Why?", answer: "Busy – she wakes up early and leaves home before 7:45 (accept reasonable answers)." },
      ],
    },
    writing: {
      prompt: "Write about your typical weekday in 8–10 sentences. Use at least three time expressions and two frequency adverbs.",
      minWords: 70,
      checklist: ["8–10 sentences", "3 time expressions (at 7 a.m., in the evening …)", "2 frequency adverbs (usually, sometimes …)", "He/she verbs have -s if I wrote about someone else"],
    },
    vocabulary: [
      { phrase: "get up", meaningVi: "thức dậy, ra khỏi giường", definition: "to get out of bed", partOfSpeech: "phrasal verb", example: "I get up at six thirty." },
      { phrase: "have breakfast", meaningVi: "ăn sáng", definition: "to eat the morning meal", partOfSpeech: "verb phrase", example: "I have a quick breakfast.", collocations: ["have lunch", "have dinner"] },
      { phrase: "take the bus", meaningVi: "đi xe buýt", definition: "to travel by bus", partOfSpeech: "verb phrase", example: "I take the bus to work." },
      { phrase: "start / finish work", meaningVi: "bắt đầu / kết thúc giờ làm", definition: "to begin or end your working day", partOfSpeech: "verb phrase", example: "I finish work at five thirty." },
      { phrase: "usually", meaningVi: "thường thường", definition: "most of the time", partOfSpeech: "adverb", example: "I usually walk to the office." },
      { phrase: "go to bed", meaningVi: "đi ngủ", definition: "to get into bed to sleep", partOfSpeech: "verb phrase", example: "I go to bed at about eleven." },
    ],
    grammar: {
      title: "Adverbs of frequency",
      structure: "Subject + always/usually/often/sometimes/never + verb   |   Subject + be + adverb",
      explanationVi: "Trạng từ tần suất đứng TRƯỚC động từ thường nhưng SAU động từ 'be'.",
      examples: ["I usually take the bus.", "She is often late on Mondays.", "We never work on Sundays."],
      commonMistakes: [
        { wrong: "I go usually to the gym.", right: "I usually go to the gym." },
        { wrong: "She always is tired.", right: "She is always tired." },
      ],
    },
  },
  4: {
    objective: "Talk about your hobbies and explain why you enjoy them.",
    situation: "During a coffee break, a colleague asks what you like doing at the weekend.",
    listening: {
      title: "What do you do for fun?",
      script: [
        { speaker: "Sam", text: "So, what do you do for fun, Vy?" },
        { speaker: "Vy", text: "I really enjoy taking photos. I take my camera everywhere." },
        { speaker: "Sam", text: "Why do you like it?" },
        { speaker: "Vy", text: "Because it helps me relax, and I notice small, beautiful things. What about you?" },
        { speaker: "Sam", text: "I'm into running. I run three times a week with a club. It's good for my health, and I meet new people." },
      ],
      questions: [
        { type: "detail", question: "What is Vy's hobby?", answer: "Taking photos (photography)." },
        { type: "detail", question: "Why does Vy like it? Give one reason.", answer: "It helps her relax / she notices small, beautiful things." },
        { type: "detail", question: "How often does Sam run?", answer: "Three times a week." },
      ],
    },
    speaking: {
      prompts: ["Talk about two things you enjoy doing. For each one, say how often you do it, who you do it with, and why you like it."],
      prepSeconds: 60,
      targetSeconds: 90,
      usefulPhrases: ["I really enjoy + V-ing", "I'm into …", "… helps me relax.", "I do it about … times a week.", "The reason I like it is …"],
    },
    reading: {
      title: "Why I started gardening",
      text:
        "Two years ago, I felt stressed because of work. A friend gave me a small plant, and I started to look after it every morning. Soon I bought more plants. Now my balcony is full of herbs and flowers. Gardening is not difficult, but you need to be patient. I enjoy it because it gives me a quiet moment before a busy day. I also cook with my own basil and mint!",
      questions: [
        { type: "main-idea", question: "What is the main idea?", options: ["How to cook with herbs", "How the writer started a relaxing hobby", "Problems at work"], answer: "How the writer started a relaxing hobby" },
        { type: "detail", question: "How did the writer start gardening?", answer: "A friend gave them a small plant." },
        { type: "inference", question: "What quality does gardening need, according to the writer?", answer: "Patience." },
      ],
    },
    writing: {
      prompt: "Write a paragraph (70–100 words) about your interests. Explain why you enjoy them with 'because' at least twice.",
      minWords: 70,
      maxWords: 110,
      checklist: ["I used enjoy/like/love + V-ing", "I used 'because' at least twice", "I said how often I do it"],
    },
    vocabulary: [
      { phrase: "enjoy + V-ing", meaningVi: "thích làm gì", definition: "to like doing something", partOfSpeech: "verb pattern", example: "I enjoy taking photos." },
      { phrase: "be into something", meaningVi: "mê, thích cái gì (thân mật)", definition: "to be very interested in something", partOfSpeech: "phrase", example: "I'm into running." },
      { phrase: "help me relax", meaningVi: "giúp tôi thư giãn", definition: "to make you feel calm", partOfSpeech: "phrase", example: "Reading helps me relax." },
      { phrase: "free time", meaningVi: "thời gian rảnh", definition: "time when you are not working", partOfSpeech: "noun", example: "What do you do in your free time?" },
      { phrase: "three times a week", meaningVi: "ba lần một tuần", definition: "how often something happens", partOfSpeech: "time phrase", example: "I run three times a week." },
      { phrase: "look after", meaningVi: "chăm sóc", definition: "to take care of", partOfSpeech: "phrasal verb", example: "I look after my plants every morning." },
    ],
    grammar: {
      title: "Like / enjoy / love + V-ing",
      structure: "like / love / enjoy / hate + V-ing",
      explanationVi: "Sau enjoy luôn dùng V-ing. Sau like/love có thể dùng V-ing để nói về sở thích chung.",
      examples: ["I enjoy cooking.", "She loves reading at night.", "They don't like running in the rain."],
      commonMistakes: [
        { wrong: "I enjoy to cook.", right: "I enjoy cooking." },
        { wrong: "My hobby is read books.", right: "My hobby is reading books." },
      ],
    },
  },
  5: {
    objective: "Describe a family member: relationship, appearance, personality, and what you do together.",
    situation: "A friend shows you a family photo and asks about yours.",
    listening: {
      title: "My older brother",
      script: [
        { speaker: "Ngoc", text: "This is my older brother, Khoa. He's thirty-two and he's a chef." },
        { speaker: "Ben", text: "He looks friendly. What's he like?" },
        { speaker: "Ngoc", text: "He's funny and very generous. He's married and has a little daughter." },
        { speaker: "Ben", text: "Do you see him often?" },
        { speaker: "Ngoc", text: "Every Sunday. We have lunch at our parents' house, and he usually cooks." },
      ],
      questions: [
        { type: "detail", question: "What is Khoa's job?", answer: "He is a chef." },
        { type: "detail", question: "What is Khoa like? Give two words.", answer: "Funny and generous." },
        { type: "detail", question: "When does Ngoc see him?", answer: "Every Sunday." },
      ],
    },
    speaking: {
      prompts: ["Describe one family member. Say who they are, what they do, what they are like, and what you do together."],
      prepSeconds: 60,
      targetSeconds: 75,
      usefulPhrases: ["This is my …", "He/She is … years old.", "He/She is kind / funny / hard-working.", "We often … together.", "I admire him/her because …"],
    },
    reading: {
      title: "A family profile",
      text:
        "The Pham family lives in a small house in Hai Phong. Mr. Pham is a bus driver and Mrs. Pham is a primary school teacher. They have two children. Their son, Quan, is a university student. He is quiet but very clever. Their daughter, An, is ten. She is cheerful and loves drawing. Every evening, the family eats dinner together and talks about their day.",
      questions: [
        { type: "detail", question: "What does Mrs. Pham do?", answer: "She is a primary school teacher." },
        { type: "detail", question: "Describe Quan in two words.", answer: "Quiet and clever." },
        { type: "inference", question: "Is this family close? How do you know?", answer: "Yes – they eat dinner together every evening and talk about their day." },
      ],
    },
    writing: {
      prompt: "Write a short description (70–90 words) of a family member. Use at least three personality adjectives.",
      minWords: 70,
      maxWords: 100,
      checklist: ["I used his/her correctly", "3 personality adjectives", "I wrote what we do together"],
    },
    vocabulary: [
      { phrase: "older / younger brother", meaningVi: "anh trai / em trai", definition: "a brother born before / after you", partOfSpeech: "noun phrase", example: "My older brother is a chef." },
      { phrase: "What is he/she like?", meaningVi: "Anh/cô ấy là người thế nào?", definition: "a question about personality", partOfSpeech: "question", example: "What's your sister like? – She's very kind." },
      { phrase: "generous", meaningVi: "hào phóng", definition: "happy to give money, time, or help", partOfSpeech: "adjective", example: "My uncle is very generous." },
      { phrase: "hard-working", meaningVi: "chăm chỉ", definition: "working with a lot of effort", partOfSpeech: "adjective", example: "My mother is hard-working." },
      { phrase: "be married", meaningVi: "đã kết hôn", definition: "to have a husband or wife", partOfSpeech: "phrase", example: "He's married and has a daughter." },
      { phrase: "get along (well) with", meaningVi: "hòa thuận với", definition: "to have a good relationship with someone", partOfSpeech: "phrasal verb", example: "I get along well with my sister." },
    ],
    grammar: {
      title: "Possessive adjectives and 's",
      structure: "my / your / his / her / our / their + noun   |   Name + 's + noun",
      explanationVi: "Dùng his cho nam, her cho nữ. Dùng 's để chỉ sở hữu: my mother's job (công việc của mẹ tôi).",
      examples: ["Her name is An.", "My brother's daughter is five.", "Their house is small."],
      commonMistakes: [
        { wrong: "My sister, he is a teacher.", right: "My sister is a teacher. She …" },
        { wrong: "the job of my mother", right: "my mother's job" },
      ],
    },
  },
  6: {
    objective: "Give a 2-minute self-introduction that connects your current life with your future goals.",
    situation: "You are joining an online community and want to introduce yourself and your goals.",
    speaking: {
      prompts: [
        "Give a 2-minute self-introduction: who you are, your daily life, your interests, and two goals for this year. Do not read from a script – use only 5 keywords.",
      ],
      prepSeconds: 120,
      targetSeconds: 120,
      usefulPhrases: ["At the moment, I …", "This year, I want to …", "In the future, I would like to …", "I'm planning to …", "That's a little about me. Thanks for listening!"],
    },
    reading: {
      title: "A new chapter",
      text:
        "My name is Tuan and I'm 29. For five years, I worked in a bank, but last year I decided to change my career. Now I'm studying web design in the evenings, and I work part-time in a coffee shop during the day. It isn't easy, but I feel excited. My goal is to get my first design job before next summer. I also want to save money and travel to Japan with my best friend.",
      questions: [
        { type: "main-idea", question: "What is Tuan's story mainly about?", options: ["His favorite coffee", "Changing his career", "A trip to Japan"], answer: "Changing his career" },
        { type: "detail", question: "When does Tuan study?", answer: "In the evenings." },
        { type: "detail", question: "What are Tuan's two goals?", answer: "Get his first design job before next summer, and save money to travel to Japan." },
      ],
    },
    writing: {
      prompt: "Write about your current life and your future goals (100–120 words). Use 'want to', 'would like to', or 'I'm planning to' at least twice.",
      minWords: 100,
      maxWords: 130,
      checklist: ["I described my life now (present simple)", "I wrote at least two goals", "I used 'want to / would like to / planning to'", "I used linking words (and, but, because)"],
    },
    vocabulary: [
      { phrase: "at the moment", meaningVi: "hiện tại, lúc này", definition: "now", partOfSpeech: "time phrase", example: "At the moment, I work in marketing." },
      { phrase: "change my career", meaningVi: "đổi nghề", definition: "to start a different type of job", partOfSpeech: "verb phrase", example: "I decided to change my career." },
      { phrase: "part-time", meaningVi: "bán thời gian", definition: "working only some hours of the day or week", partOfSpeech: "adjective / adverb", example: "He works part-time in a café." },
      { phrase: "goal", meaningVi: "mục tiêu", definition: "something you want to achieve", partOfSpeech: "noun", example: "My goal is to speak English at work.", collocations: ["set a goal", "reach a goal"] },
      { phrase: "I'm planning to …", meaningVi: "tôi đang dự định …", definition: "I have an idea to do something in the future", partOfSpeech: "phrase", example: "I'm planning to take an English test." },
      { phrase: "save money", meaningVi: "tiết kiệm tiền", definition: "to keep money and not spend it", partOfSpeech: "verb phrase", example: "I want to save money for a trip." },
    ],
    grammar: {
      title: "Talking about goals: want to / would like to / be planning to",
      structure: "want to + V  |  would like to + V  |  be planning to + V",
      explanationVi: "Cả ba đều dùng động từ nguyên mẫu (V) sau 'to'. 'Would like to' lịch sự hơn 'want to'.",
      examples: ["I want to speak more confidently.", "I would like to work abroad.", "We're planning to move next year."],
      commonMistakes: [
        { wrong: "I want improve my English.", right: "I want to improve my English." },
        { wrong: "I would like working abroad.", right: "I would like to work abroad." },
      ],
    },
  },
  7: {
    objective: "Review Week 1, check what you remember, and measure your progress since Day 1.",
    situation: "It's Sunday – a lighter session. Look back at your week and record a new self-introduction.",
    listening: {
      title: "Quiz: Meeting at a workshop",
      script: [
        { speaker: "Lily", text: "Hi, is this seat free?" },
        { speaker: "Nam", text: "Yes, please sit down. I'm Nam." },
        { speaker: "Lily", text: "Thanks. I'm Lily. I'm from Singapore, but I work in Hanoi now. I'm a project manager." },
        { speaker: "Nam", text: "Nice to meet you. I'm an engineer. I usually work from home, so this workshop is a nice change." },
        { speaker: "Lily", text: "Me too! In my free time I go hiking. Do you have any hobbies?" },
        { speaker: "Nam", text: "I'm into music. I play the guitar with my younger sister." },
      ],
      questions: [
        { type: "detail", question: "Where is Lily from?", answer: "Singapore." },
        { type: "detail", question: "Where does Nam usually work?", answer: "From home." },
        { type: "detail", question: "Who does Nam play the guitar with?", answer: "His younger sister." },
        { type: "inference", question: "Why does Nam say the workshop is 'a nice change'?", answer: "Because he usually works from home (alone)." },
      ],
    },
    speaking: {
      prompts: ["Record a new 1–2 minute self-introduction. Then play your Day 1 recording (if you have one) and note two things that are better now."],
      prepSeconds: 60,
      targetSeconds: 90,
    },
    reading: {
      title: "Quiz: Sentence check",
      text:
        "Read the six sentences and decide if each is correct or not. Fix the wrong ones.\n1. She work in a bank.\n2. I usually get up at 7 a.m.\n3. Where you live?\n4. I enjoy to play badminton.\n5. My brother's wife is a doctor.\n6. I would like to travel to Japan.",
      questions: [
        { question: "Which sentences are correct?", answer: "2, 5 and 6." },
        { question: "Correct sentence 1.", answer: "She works in a bank." },
        { question: "Correct sentence 3.", answer: "Where do you live?" },
        { question: "Correct sentence 4.", answer: "I enjoy playing badminton." },
      ],
    },
    writing: {
      prompt: "Reflection (50–80 words): What was easy this week? What was difficult? Which 5 new phrases will you keep using?",
      minWords: 50,
      maxWords: 90,
      checklist: ["I named one easy and one difficult thing", "I listed 5 phrases from this week", "I checked my sentences for he/she + -s"],
    },
    vocabulary: [],
  },
};
