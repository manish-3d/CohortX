const { getLeetcodeUser } = require("../services/leetcodeService");

exports.getLeetcodeProfile = async (req, res) => {
  try {
    const { username } = req.params;
    if (!username) {
      return res.status(400).json({ message: "Username is required" });
    }

    const data = await getLeetcodeUser(username);

    return res.json(data);
  } catch (err) {
    console.error("LeetCode fetch error:", err.message);
    return res.status(500).json({
      message: "LeetCode fetch failed",
      error: err.message,
    });
  }
};
