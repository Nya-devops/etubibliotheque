// E2E: login. The back-end is mocked with cy.intercept.
describe('Login page', () => {
  beforeEach(() => {
    cy.intercept('GET', '/api/students', []);
  });

  it('logs in and opens the student list', () => {
    cy.intercept('POST', '/api/login', { statusCode: 200, body: 'fake-token-0123' }).as('login');

    cy.visit('/login');
    cy.get('input[formControlName="login"]').type('john_doe');
    cy.get('input[formControlName="password"]').type('password');
    cy.contains('button', 'Login').click();

    cy.wait('@login');
    cy.url().should('include', '/students');
  });
});
