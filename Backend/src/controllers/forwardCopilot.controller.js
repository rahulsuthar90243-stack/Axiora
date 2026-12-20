import "dotenv/config";

const forwardCopilot = async (req, res) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        message: "Authentication token not found",
      });
    }

    const response = await fetch(
      `${process.env.COPILOT_SERVER_URL}/internal/auth-check`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();
    console.log(data);
    return res.status(response.status).json(data);

  } catch (error) {
    return res.status(500).json({
      message: "Unable to connect to Copilot Server",
    });
  }
};

export default forwardCopilot;