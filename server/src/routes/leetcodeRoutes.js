const express = require("express");
const router = express.Router();
const { getLeetcodeProfile } = require("../controllers/leetcodeController");

router.get("/:username", getLeetcodeProfile);

module.exports = router;
