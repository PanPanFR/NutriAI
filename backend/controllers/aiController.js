import fetch from "node-fetch";

// Controller function to handle AI questions
export const askAI = async (req, res) => {
  const { question } = req.body;

  const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

  if (!OPENROUTER_API_KEY) {
    return res.status(500).json({ reply: "API key is not set." });
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "deepseek/deepseek-r1:free",
        messages: [{ role: "user", content: question }],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`OpenRouter API error: ${response.status} ${errText}`);
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || "Sorry, I couldn't answer that.";
    res.json({ reply });
  } catch (error) {
    console.error("❌ Error contacting OpenRouter:", error.message);
    res.status(500).json({ reply: "An error occurred while contacting the AI." });
  }
};