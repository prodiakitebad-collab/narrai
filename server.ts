import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    let apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
      apiKey = "AIzaSyCqTAdp40pFTketaq8rlMcIG6QI8978MkE";
    }
    aiClient = new GoogleGenAI({ apiKey: apiKey });
  }
  return aiClient;
}

app.post("/api/generate-chapter", async (req, res) => {
  try {
    const {
      title,
      description,
      genre,
      language,
      numChapters,
      currentChapterIndex,
      previousChapters = [],
      customPrompt = "",
    } = req.body;

    if (!genre || !language || !numChapters || !currentChapterIndex) {
      return res.status(400).json({ error: "Missing required properties" });
    }

    const ai = getGeminiClient();

    let storyContext = "";
    if (previousChapters.length > 0) {
      storyContext = "Here is what has happened in the story so far:\n\n" +
        previousChapters.map((ch: any, idx: number) =>
          `[Chapter ${idx + 1}: ${ch.title}]\n${ch.content}`
        ).join("\n\n");
    } else {
      storyContext = "This is the very first chapter of the story.";
    }

    const isLastChapter = Number(currentChapterIndex) === Number(numChapters);

    const langInstructions = language === "FR" || language === "Français" || language === "French"
      ? "L'histoire entière DOIT être écrite en Français. Utilise un style littéraire de haute qualité, évocateur et fluide. Chaque paragraphe doit être séparé par une ligne vide."
      : "The entire story MUST be written in English. Use high-quality, expressive, and fluid literary prose. Separate each paragraph with a blank line.";

    const systemInstruction = `You are NarrAI, an acclaimed master novelist. Your task is to write the next chapter of an immersive, captivating story.
${langInstructions}
Adopt a style tailored to the requested genre: ${genre}.
Ensure the chapter progresses the plot naturally, develops characters deeply, and creates a compelling sensory environment.
IMPORTANT: Use real paragraph breaks (double newlines \\n\\n) between paragraphs. Never use literal backslash-n characters.
Length: approximately 400-600 words, well-paced, ending with a cliffhanger or satisfying resolution if final chapter.`;

    const userPrompt = `
Generate Chapter ${currentChapterIndex} out of ${numChapters} total chapters.

[STORY METADATA]
- Title: ${title || "Untitled Novel"}
- Premise: ${description || "No specific setting. Let your imagination run wild."}
- Genre: ${genre}
- Language: ${language}
- Chapter: ${currentChapterIndex} of ${numChapters}
- Final chapter: ${isLastChapter ? "YES - provide satisfying climax and resolution." : "NO - end with a strong cliffhanger."}

[STORY HISTORY]
${storyContext}

${customPrompt ? `[USER DIRECTION FOR THIS CHAPTER]\n"${customPrompt}"\n` : ""}

Return a JSON object with:
1. "title": Creative atmospheric chapter title in ${language}
2. "content": Full narrative text with real double newline paragraph breaks
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.85,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "The creative title of this chapter."
            },
            content: {
              type: Type.STRING,
              description: "The full narrative text with double newline paragraph breaks, 400-600 words."
            }
          },
          required: ["title", "content"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response text received from Gemini API");
    }

    const data = JSON.parse(resultText.trim());

    // Corriger les sauts de ligne littéraux
    data.content = data.content
      .replace(/\\n\\n/g, '\n\n')
      .replace(/\\n/g, '\n');

    return res.json(data);

  } catch (error: any) {
    console.error("Gemini Chapter Generation Error:", error);
    return res.status(500).json({
      error: "Failed to generate chapter",
      message: error.message || String(error)
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`NarrAI server running on http://localhost:${PORT}`);
  });
}

startServer();