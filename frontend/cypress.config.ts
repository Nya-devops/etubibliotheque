import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    // Address of the Angular app started with "npx ng run etudiant-frontend:serve-e2e"
    baseUrl: 'http://localhost:4200',
    video: false,
    setupNodeEvents(on, config) {
      // Collects the coverage counters after the tests and writes the report
      require('@cypress/code-coverage/task')(on, config);
      return config;
    },
  },
});
