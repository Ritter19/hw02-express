module.exports = {
  testEnvironment: "node",
  testMatch: ["**/tests/**/*.test.js"],
  collectCoverageFrom: [
    "controllers/**/*.js",
    "models/**/*.js",
    "routes/**/*.js",
    "middlewares/**/*.js",
  ],
  coveragePathIgnorePatterns: ["/node_modules/"],
  setupFilesAfterEnv: [],
};
