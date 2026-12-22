// E2E: account creation. The back-end is mocked with cy.intercept.
describe('Register page', () => {
  it('creates an account and redirects to the login page', () => {
    cy.intercept('POST', '/api/register', { statusCode: 201, body: {} }).as('register');

    cy.visit('/register');
    cy.get('input[formControlName="firstName"]').type('John');
    cy.get('input[formControlName="lastName"]').type('Doe');
    cy.get('input[formControlName="login"]').type('john_doe');
    cy.get('input[formControlName="password"]').type('password');
    cy.contains('button', 'Register').click();

    cy.wait('@register');
    cy.url().should('include', '/login');
  });
});
