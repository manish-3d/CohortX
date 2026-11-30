const axios = require("axios");

function cleanGithubUsername(input) {
  if (!input || typeof input !== "string") return "";
  return input
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
    .replace(/\/.*$/, "")
    .replace(/^@/, "");
}

async function getGithubUser(rawUsername) {
  const username = cleanGithubUsername(rawUsername);
  if (!username) {
    throw new Error("Invalid GitHub username");
  }

  let profile = { login: username, public_repos: 0, followers: 0, following: 0 };
  let contributions = { contributions: [] };

  try {
    const profileRes = await axios.get(`https://api.github.com/users/${username}`, {
      headers: {
        "User-Agent": "CohortX-App",
        Accept: "application/vnd.github.v3+json",
      },
      timeout: 8000,
    });
    profile = profileRes.data;
  } catch (err) {
    console.warn(`GitHub profile fetch failed for ${username}: ${err.message}`);
  }

  try {
    const contribRes = await axios.get(
      `https://github-contributions-api.jogruber.de/v4/${username}`,
      { timeout: 8000 }
    );
    contributions = contribRes.data;
  } catch (err) {
    console.warn(`GitHub contributions API failed for ${username}: ${err.message}`);
  }

  return {
    profile,
    contributions,
  };
}

module.exports = {
  cleanGithubUsername,
  getGithubUser,
};
