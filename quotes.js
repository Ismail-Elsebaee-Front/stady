const studyMotivationalQuotes = [
    {
        quote: "The secret of getting ahead is getting started.",
        author: "Mark Twain",
        category: "motivation"
    },
    {
        quote: "It's not that I'm so smart, it's just that I stay with problems longer.",
        author: "Albert Einstein",
        category: "persistence"
    },
    {
        quote: "The future depends on what you do today.",
        author: "Mahatma Gandhi",
        category: "focus"
    },
    {
        quote: "Don't watch the clock; do what it does. Keep going.",
        author: "Sam Levenson",
        category: "persistence"
    },
    {
        quote: "You don't have to be great to start, but you have to start to be great.",
        author: "Zig Ziglar",
        category: "motivation"
    },
    {
        quote: "Quality is not an act, it is a habit.",
        author: "Aristotle",
        category: "discipline"
    },
    {
        quote: "The only way to do great work is to love what you do.",
        author: "Steve Jobs",
        category: "passion"
    },
    {
        quote: "Push yourself, because no one else is going to do it for you.",
        author: "Unknown",
        category: "self-motivation"
    },
    {
        quote: "Small progress is still progress.",
        author: "Unknown",
        category: "encouragement"
    },
    {
        quote: "The expert in anything was once a beginner.",
        author: "Helen Hayes",
        category: "learning"
    },
    {
        quote: "Your focus determines your reality.",
        author: "George Lucas",
        category: "focus"
    },
    {
        quote: "The harder you work for something, the greater you'll feel when you achieve it.",
        author: "Unknown",
        category: "achievement"
    },
    {
        quote: "Dreams don't work unless you do.",
        author: "John C. Maxwell",
        category: "action"
    },
    {
        quote: "Stay positive, work hard, make it happen.",
        author: "Unknown",
        category: "positive"
    },
    {
        quote: "Success is the sum of small efforts, repeated day in and day out.",
        author: "Robert Collier",
        category: "consistency"
    }
];

function getRandomStudyQuote() {
    const randomIndex = Math.floor(Math.random() * studyMotivationalQuotes.length);
    return studyMotivationalQuotes[randomIndex];
}