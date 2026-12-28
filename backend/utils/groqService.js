const Groq = require("groq-sdk");

let groq;

const getGroqClient = () => {
    if (!process.env.GROQ_API_KEY) {
        throw new Error("GROQ_API_KEY is not configured.");
    }

    if (!groq) {
        groq = new Groq({
            apiKey: process.env.GROQ_API_KEY
        });
    }

    return groq;
};

exports.generateAnswer = async (question) => {
    const isHR =
        question.category === "HR" ||
        /HR Round|Behavioral/i.test(question.interviewRound || "");

    const techStack = Array.isArray(question.techStack)
        ? question.techStack.join(", ")
        : "Not specified";

    const prompt = isHR
        ? `
You are an experienced HR interviewer and career coach.

Prepare a professional sample answer for this HR or behavioral interview question.

Question: ${question.description}

Requirements:
1. Write in natural, conversational first-person language.
2. For behavioral questions, use the STAR method where appropriate.
3. Never invent the candidate's personal history, employment, achievements, skills, metrics, or experiences.
4. Use clear placeholders such as [your project], [your achievement], or [your experience] wherever personal details are required.
5. For 'Tell me about yourself', provide a customizable introduction covering education, skills, projects, and career goals. Do not invent employment history.
6. For behavioral questions, provide a STAR structure with placeholders instead of fabricated events or results.
7. For general HR questions, provide a realistic and adaptable sample response.
8. Keep the answer concise, ideally under 250 words.
9. Do not include introductory or concluding remarks.
`
        : `
You are a senior technical interviewer and expert software engineer.

Prepare a professional interview answer for the following question.

Context:
- Role: ${question.role || "Not specified"}
- Company: ${question.company || "Not specified"}
- Tech Stack: ${techStack}
- Difficulty: ${question.difficulty || "Not specified"}
- Question: ${question.description}

Requirements:
1. Explain the concept accurately and clearly.
2. Use bullet points where appropriate.
3. For coding questions, explain the logic and include code when useful.
4. Keep the answer under 300 words.
5. Make the answer relevant to the role and technology.
6. Do not include introductory or concluding remarks.
`;

    try {
        const client = getGroqClient();

        const response = await client.chat.completions.create({
            model: "openai/gpt-oss-120b",
            messages: [
                {
                    role: "system",
                    content: "You provide accurate, practical, professional interview preparation answers."
                },
                {
                    role: "user",
                    content: prompt
                }
            ],
            temperature: 0.7,
            max_tokens: 1024,
            top_p: 1,
            stream: false
        });

        const answer = response.choices[0]?.message?.content?.trim();

        if (!answer) {
            throw new Error("Groq returned an empty answer.");
        }

        return answer;
    } catch (error) {
        console.error("Groq answer generation failed:", error);
        throw error;
    }
};
