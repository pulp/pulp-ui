describe('/next login page', () => {
  beforeEach(() => {
    cy.ui('next/en-US/login');
  });

  afterEach(() => {
    cy.clearAllCookies();
  });

  it('shows validation errors when submitted empty', () => {
    cy.contains('button', 'Sign In').click();
    cy.contains('Username is required');
    cy.contains('Password is required');
  });

  it('shows an error on the wrong password', () => {
    cy.get('#username').type('admin');
    cy.get('#password').type('wrong');
    cy.contains('button', 'Sign In').click();
    cy.contains('Invalid username or password.');
  });

  it('logs in once the password is correct', () => {
    cy.intercept('POST', '/pulp/api/v3/login/').as('login');

    cy.env(['username', 'password']).then(({ username, password }) => {
      cy.get('#username').type(username);
      cy.get('#password').type(password);
    });
    cy.contains('button', 'Sign In').click();

    cy.wait('@login').its('response.statusCode').should('eq', 201);
    cy.getAllCookies().then((cookies) => {
      const names = cookies.map((cookie) => cookie.name);
      expect(names).to.include('sessionid');
      expect(names).to.include('csrftoken');
    });
  });
});
