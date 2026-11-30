const axios = require("axios");

function cleanLeetcodeUsername(input) {
  if (!input || typeof input !== "string") return "";
  return input
    .trim()
    .replace(/^https?:\/\/(www\.)?leetcode\.com\/(u\/)?/i, "")
    .replace(/\/.*$/, "")
    .replace(/^@/, "");
}

function parseSubmissionCalendar(calendarObj) {
  if (!calendarObj) return [];
  let parsed = calendarObj;
  if (typeof calendarObj === "string") {
    try {
      parsed = JSON.parse(calendarObj);
    } catch {
      return [];
    }
  }

  const entries = Object.entries(parsed);
  return entries
    .map(([ts, count]) => {
      const date = new Date(Number(ts) * 1000).toISOString().slice(0, 10);
      return {
        date,
        count: Number(count) || 0,
      };
    })
    .sort((a, b) => new Date(a.date) - new Date(b.date));
}

async function fetchFromOfficialGraphQL(username) {
  const query = `query getUserProfile($username: String!) {
    matchedUser(username: $username) {
      username
      profile {
        ranking
        reputation
      }
      submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
        }
      }
      userCalendar {
        activeYears
        streak
        totalActiveDays
        submissionCalendar
      }
    }
  }`;

  const res = await axios.post(
    "https://leetcode.com/graphql",
    {
      query,
      variables: { username },
    },
    {
      headers: {
        "Content-Type": "application/json",
        Referer: "https://leetcode.com",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
      timeout: 8000,
    }
  );

  const matchedUser = res.data?.data?.matchedUser;
  if (!matchedUser) return null;

  let userCalendar = matchedUser.userCalendar || {};
  let calendarDays = parseSubmissionCalendar(userCalendar.submissionCalendar);

  // If current year calendar is empty but activeYears has past years, fetch the most recent active year
  const activeYears = Array.isArray(userCalendar.activeYears)
    ? [...userCalendar.activeYears].sort((a, b) => a - b)
    : [];

  if (calendarDays.length === 0 && activeYears.length > 0) {
    const latestYear = activeYears[activeYears.length - 1];
    try {
      const yearQuery = `query getUserCalendar($username: String!, $year: Int) {
        matchedUser(username: $username) {
          userCalendar(year: $year) {
            streak
            totalActiveDays
            submissionCalendar
          }
        }
      }`;
      const yearRes = await axios.post(
        "https://leetcode.com/graphql",
        {
          query: yearQuery,
          variables: { username, year: latestYear },
        },
        {
          headers: {
            "Content-Type": "application/json",
            Referer: "https://leetcode.com",
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          },
          timeout: 8000,
        }
      );
      const pastCalendar =
        yearRes.data?.data?.matchedUser?.userCalendar || {};
      const pastDays = parseSubmissionCalendar(pastCalendar.submissionCalendar);
      if (pastDays.length > 0) {
        calendarDays = pastDays;
        userCalendar.streak = pastCalendar.streak || userCalendar.streak;
        userCalendar.totalActiveDays =
          pastCalendar.totalActiveDays || userCalendar.totalActiveDays;
      }
    } catch {}
  }

  const acStats = matchedUser.submitStatsGlobal?.acSubmissionNum || [];
  const getCount = (diff) =>
    Number(acStats.find((s) => s.difficulty === diff)?.count) || 0;

  return {
    username: matchedUser.username,
    ranking: matchedUser.profile?.ranking || 0,
    reputation: matchedUser.profile?.reputation || 0,
    streak: userCalendar.streak || 0,
    totalActiveDays: userCalendar.totalActiveDays || calendarDays.length,
    totalSolved: getCount("All"),
    easySolved: getCount("Easy"),
    mediumSolved: getCount("Medium"),
    hardSolved: getCount("Hard"),
    heatmap: calendarDays,
    activeYears,
  };
}

async function fetchFromFallbackAPIs(username) {
  let statsData = {};
  let calendarDays = [];

  try {
    const res = await axios.get(
      `https://leetcode-api-faisalshohag.vercel.app/${username}`,
      { timeout: 7000 }
    );
    statsData = res.data || {};
    if (statsData.submissionCalendar) {
      calendarDays = parseSubmissionCalendar(statsData.submissionCalendar);
    }
  } catch {}

  if (calendarDays.length === 0) {
    try {
      const res = await axios.get(
        `https://alfa-leetcode-api.onrender.com/${username}/calendar`,
        { timeout: 7000 }
      );
      if (res.data?.submissionCalendar) {
        calendarDays = parseSubmissionCalendar(res.data.submissionCalendar);
      }
      if (!statsData.totalSolved && res.data) {
        statsData.totalActiveDays = res.data.totalActiveDays;
        statsData.streak = res.data.streak;
      }
    } catch {}
  }

  return {
    username,
    ranking: statsData.ranking || 0,
    streak: statsData.streak || 0,
    totalActiveDays: statsData.totalActiveDays || calendarDays.length,
    totalSolved: statsData.totalSolved || 0,
    easySolved: statsData.easySolved || 0,
    mediumSolved: statsData.mediumSolved || 0,
    hardSolved: statsData.hardSolved || 0,
    heatmap: calendarDays,
    activeYears: [],
  };
}

async function getLeetcodeUser(rawUsername) {
  const username = cleanLeetcodeUsername(rawUsername);
  if (!username) {
    throw new Error("Invalid username");
  }

  try {
    const data = await fetchFromOfficialGraphQL(username);
    if (data) return data;
  } catch (err) {
    console.warn(
      `LeetCode official GraphQL failed for ${username}: ${err.message}`
    );
  }

  try {
    return await fetchFromFallbackAPIs(username);
  } catch (err) {
    throw new Error("Failed to fetch LeetCode data");
  }
}

module.exports = {
  cleanLeetcodeUsername,
  getLeetcodeUser,
};
