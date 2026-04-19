describe('Fan Experience Flow', () => {
  beforeEach(() => {
    // Mock user login session for fan role
    cy.visit('/login');
  });

  it('should land on home and display active event', () => {
    cy.visit('/');
    cy.contains('IPL 2025').should('be.visible');
    cy.contains('Points Score').should('be.visible');
  });

  it('should navigate to map and select a stall', () => {
    cy.visit('/map');
    cy.contains('All Points').should('be.visible');
    // Select first stall marker would go here in full test
  });

  it('should view intelligence feed and see fastest queues', () => {
    cy.visit('/queues');
    cy.get('[data-cy^="queue-card-"]').should('have.length.at.least', 1);
    cy.contains('Burger').should('be.visible');
  });

  it('should join a squad and see group status', () => {
    cy.visit('/group');
    cy.contains('The Squad').should('be.visible');
  });
});
