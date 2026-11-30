/**
 * Says the given name with a greeting.
 * @param {string} name - The name to say
 * @returns {string} A greeting message
 */
function sayMyName(name) {
  if (!name || typeof name !== "string") {
    throw new Error("Please provide a valid name!");
  }
  return `Hello, ${name}! 🎉 You are awesome!`;
}

/**
 * Says the name loudly (uppercase).
 * @param {string} name - The name to shout
 * @returns {string} A loud greeting message
 */
function shoutMyName(name) {
  if (!name || typeof name !== "string") {
    throw new Error("Please provide a valid name!");
  }
  return `🔊 ${name.toUpperCase()}!!! YOU ARE LEGENDARY!`;
}

module.exports = { sayMyName, shoutMyName };
