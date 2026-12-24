import { askGemini } from "../AI/gemini.ts";

export const chatWithAI = async (req, res) => {
  try {
    const { message } = req.body;


    if (!message) {
      return res.status(400).json({
        message: "Message is required",
      });
    }

    // Get JWT from cookie
    const token = req.cookies.token
    const { reply, ui } = await askGemini(message, token);

    return res.status(200).json({
      success: true,
      reply,
      ui,
    });

  } catch (error) {
    console.error("AI Chat Error:", error);

    return res.status(500).json({
      success: false,
      message: "AI response failed",
    });
  }
};
