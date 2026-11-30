const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const prisma = require("../config/db");

function signToken(user) {
  return jwt.sign(
    { id: user.id },
    process.env.JWT_SECRET ||
      process.env.SESSION_SECRET ||
      "cohortx-dev-jwt-secret",
    { expiresIn: "30d" }
  );
}

function safeUser(user) {
  if (!user) {
    return null;
  }

  const { password, ...rest } = user;
  return rest;
}

exports.register = async (req, res) => {
  try {
    const username = (req.body?.username || "").trim();
    const email = (req.body?.email || "").trim().toLowerCase();
    const password = req.body?.password || "";

    if (!username || !email || !password) {
      return res.status(400).json({
        message: "Username, email, and password are required.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
      },
    });

    const payload = {
      user: safeUser(user),
      token: signToken(user),
    };

    if (typeof req.login === "function") {
      return req.login(user, (err) => {
        if (err) {
          return res.status(201).json(payload);
        }
        return res.status(201).json(payload);
      });
    }

    return res.status(201).json(payload);
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(409).json({
        message: "An account with this email or username already exists.",
      });
    }

    if (err.name === "PrismaClientInitializationError") {
      return res.status(503).json({
        message: "Database is currently unreachable. Check DATABASE_URL in server/.env.",
      });
    }

    return res.status(500).json({
      message: err.message || "Registration failed",
    });
  }
};

exports.logout = (req, res) => {
  req.logout(() => {
    res.json({
      message: "Logged out",
    });
  });
};

exports.me = async (req, res) => {
  try {
    if (req.user) {
      return res.json(safeUser(req.user));
    }

    const authHeader = req.headers.authorization || "";
    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({
        message: "Not authenticated",
      });
    }

    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET ||
        process.env.SESSION_SECRET ||
        "cohortx-dev-jwt-secret"
    );

    const user = await prisma.user.findUnique({
      where: {
        id: payload.id,
      },
    });

    if (!user) {
      return res.status(401).json({
        message: "Not authenticated",
      });
    }

    return res.json(safeUser(user));
  } catch {
    return res.status(401).json({
      message: "Not authenticated",
    });
  }
};
