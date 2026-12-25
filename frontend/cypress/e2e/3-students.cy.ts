// E2E: student pages (list, delete, add, edit, details). The back-end is mocked with cy.intercept.
describe('Student pages', () => {
  const johnny = { id: 1, firstName: 'JOHNNY', lastName: 'BRAVO', email: 'johnny.bravo@example.com' };
  const sophie = { id: 2, firstName: 'SOPHIE', lastName: 'CLARKE', email: 'sophie.clarke@example.com' };

  beforeEach(() => {
    // Simulates a logged-in user: the guard only checks that a token is saved.
    window.localStorage.setItem('token', 'fake-token-0123');
    cy.intercept('GET', '/api/students', [johnny, sophie]).as('getStudents');
  });

  it('displays the list of students', () => {
    cy.visit('/students');
    cy.wait('@getStudents');
    cy.get('tbody tr').should('have.length', 2);
    cy.contains('td', 'JOHNNY');
  });

  it('deletes a student and reloads the list', () => {
    cy.intercept('DELETE', '/api/students/1', { statusCode: 204 }).as('delete');
    cy.visit('/students');
    cy.wait('@getStudents');

    // After the delete, the back-end only returns SOPHIE CLARKE.
    cy.intercept('GET', '/api/students', [sophie]).as('reload');
    cy.get('tbody tr').first().contains('button', 'Delete').click();

    cy.wait('@delete');
    cy.wait('@reload');
    cy.get('tbody tr').should('have.length', 1);
  });

  it('adds a student and goes back to the list', () => {
    cy.intercept('POST', '/api/students', { statusCode: 201, body: johnny }).as('create');

    cy.visit('/students');
    cy.contains('a', 'Add student').click();
    cy.get('#firstName').type('JOHNNY');
    cy.get('#lastName').type('BRAVO');
    cy.get('#email').type('johnny.bravo@example.com');
    cy.contains('button', 'Save').click();

    cy.wait('@create');
    cy.url().should('match', /\/students$/);
  });

  it('edits a student: form pre-filled, then saved', () => {
    cy.intercept('GET', '/api/students/1', johnny);
    cy.intercept('PUT', '/api/students/1', { statusCode: 200, body: johnny }).as('update');

    cy.visit('/students/1/edit');
    cy.get('#firstName').should('have.value', 'JOHNNY');
    cy.get('#firstName').clear().type('SOPHIE');
    cy.contains('button', 'Save').click();

    cy.wait('@update');
    cy.url().should('match', /\/students$/);
  });

  it('displays the details of a student', () => {
    cy.intercept('GET', '/api/students/1', johnny);

    cy.visit('/students');
    cy.get('tbody tr').first().contains('a', 'View').click();

    cy.url().should('include', '/students/1');
    cy.contains('johnny.bravo@example.com');
  });
});
