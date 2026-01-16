// module.exports = {
//     transform: {
//         "^.+\\.(js|jsx|mjs|ts|tsx)$": "babel-jest",
//     },
//     transformIgnorePatterns: ["/node_modules/(?!(module-needing-transpilation)/)"],
// };

module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
};
