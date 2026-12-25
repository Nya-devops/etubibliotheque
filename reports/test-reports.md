
# Test and coverage reports

| Layer                     | Tests     | Lines covered |
| ------------------------- | --------- | ------------- |
| Back-end (JUnit, Mockito) | 24 passed | 87%           |
| Front-end (Jest)          | 16 passed | 81%           |
| User journeys (Cypress)   | 7 passed  | 81.89%        |

## Back-end: (unit and integration testing)

Run from the `backend` folder, with Docker running:

```bash
mvn org.jacoco:jacoco-maven-plugin:0.8.16:prepare-agent test org.jacoco:jacoco-maven-plugin:0.8.16:report
```

Report: `backend/target/site/jacoco/index.html`

![Back-end tests](images/backend-tests.png)

![Back-end coverage](images/backend-coverage.png)

## Front-end: (unit testing)

Run from the `frontend` folder:

```bash
npm test
```

Report: `frontend/coverage/index.html`

![Jest tests](images/jest-tests.png)

![Jest coverage](images/jest-coverage.png)

## User journeys: (e2e testing)

Run from the `frontend` folder. Start the app first:

```bash
npx ng run etudiant-frontend:serve-e2e
```

Then, in a second terminal:

```bash
npx cypress run
```

Report: `frontend/coverage-e2e/index.html`

![Cypress tests](images/cypress-tests-1of3.png)

![Cypress tests 2 of 3](images/cypress-tests-2of3.png)

![Cypress tests 3 of 3](images/cypress-tests-3of3.png)

![Cypress coverage](images/cypress-coverage.png)

![Cypress app 1](images/cypress-UI-1.png)

![Cypress app 2](images/cypress-UI-2.png)

![Cypress app 3](images/cypress-UI-3.png)
