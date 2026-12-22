// Used only by "npx ng run etudiant-frontend:serve-e2e": adds coverage counters to the app's code
// so Cypress can measure which lines the E2E tests reached.
module.exports = {
  module: {
    rules: [
      {
        test: /\.ts$/,
        loader: '@jsdevtools/coverage-istanbul-loader',
        options: { esModules: true },
        enforce: 'post',
        include: require('path').join(__dirname, 'src'),
        exclude: [/\.spec\.ts$/, /node_modules/],
      },
    ],
  },
};
