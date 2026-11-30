const prisma = require("../config/db");
const uploadToCloudinary = require("../config/uploadToCloudinary");

exports.getProfile = async (req, res) => {
  try {
    const { username } = req.params;
    const viewerId = req.user?.id;

    const user = await prisma.user.findUnique({
      where: {
        username,
      },

      include: {
        projects: {
          include: {
            author: {
              select: {
                avatar: true,

                username: true,
              },
            },

            _count: {
              select: {
                likes: true,
                comments: true,
              },
            },

            likes: {
              ...(viewerId
                ? {
                    where: {
                      userId: viewerId,
                    },
                  }
                : {}),

              select: {
                userId: true,
              },
            },
          },
        },

        _count: {
          select: {
            followers: true,
            following: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.json(user);
  } catch (err) {
    console.log(err);

    return res.status(500).json({
      message: "Server error",
    });
  }
};
exports.updateProfile = async (req, res) => {
  try {
    let {
      bio,
      avatar,
      githubUsername,
      linkedinUrl,
      xUrl,
      leetcodeUsername,
      leetcodeUrl,
    } = req.body;

    if (githubUsername) {
      githubUsername = githubUsername
        .trim()
        .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
        .replace(/\/.*$/, "")
        .replace(/^@/, "");
    }

    if (leetcodeUsername) {
      leetcodeUsername = leetcodeUsername
        .trim()
        .replace(/^https?:\/\/(www\.)?leetcode\.com\/(u\/)?/i, "")
        .replace(/\/.*$/, "")
        .replace(/^@/, "");
    }

    if (!leetcodeUrl && leetcodeUsername) {
      leetcodeUrl = `https://leetcode.com/u/${leetcodeUsername}`;
    }

    const user = await prisma.user.update({
      where: {
        id: req.user.id,
      },
      data: {
        bio,
        avatar,
        githubUsername,
        linkedinUrl,
        xUrl,
        leetcodeUsername,
        leetcodeUrl,
      },
    });

    res.json(user);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};
exports.searchUsers = async (req, res) => {
  try {
    const { q } = req.query;

    const users = await prisma.user.findMany({
      where: {
        username: {
          contains: q,

          mode: "insensitive",
        },
      },

      select: {
        id: true,

        username: true,

        bio: true,

        avatar: true,
      },

      take: 20,
    });

    return res.json(users);
  } catch {
    return res.status(500).json({
      message: "Search failed",
    });
  }
};
exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Image required",
      });
    }

    const result = await uploadToCloudinary(req.file, "cohortx/avatars");

    const avatar = result.secure_url;

    const user = await prisma.user.update({
      where: {
        id: req.user.id,
      },

      data: {
        avatar,
      },
    });

    return res.json(user);
  } catch {
    return res.status(500).json({
      message: "Upload failed",
    });
  }
};
