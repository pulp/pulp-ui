describe('UI smoke tests', () => {
  beforeEach(() => cy.login());

  it('Logout + login', () => {
    cy.ui();

    // log out via top nav
    cy.get('[data-cy=user-dropdown]').click();
    cy.contains('a', 'Logout').click();

    // go to login via left nav
    cy.get('[data-cy=pulp-menu-item-Login]').click();
    cy.assertTitle('Login');

    // fill in form manually, submit
    cy.env(['username', 'password']).then(({ username, password }) => {
      cy.get('#pf-login-username-id').type(username);
      cy.get('#pf-login-password-id').type(password);
    });
    cy.contains('button', 'Log in').click();

    // check on Status, logged in
    cy.assertTitle('Status');
    cy.get('[data-cy=user-dropdown]');
  });

  it('Navigation', () => {
    cy.ui();

    // TODO
  });

  it('Status', () => {
    cy.ui();
    cy.assertTitle('Status');

    cy.contains('Online workers');
  });

  it('Ansible repositories', () => {
    cy.ui('ansible/repositories');
    cy.assertTitle('Repositories');

    // TODO
  });

  it('Ansible remotes', () => {
    cy.ui('ansible/remotes');
    cy.assertTitle('Remotes');

    // TODO
  });

  it('Deb repositories', () => {
    cy.ui('deb/repositories');
    cy.assertTitle('Repositories');

    cy.contains('No repositories yet');
  });

  it('Deb remotes', () => {
    cy.ui('deb/remotes');
    cy.assertTitle('Remotes');

    cy.contains('No remotes yet');

    // an apt remote cannot sync without being told which suites to fetch, so the
    // form carries fields the other plugins have no use for
    cy.contains('button', 'Add remote').click();
    cy.get('#distributions');
    cy.get('#components');
    cy.get('#architectures');
  });

  it('File repositories', () => {
    cy.ui('file/repositories');
    cy.assertTitle('Repositories');

    // TODO
  });

  it('File remotes', () => {
    cy.ui('file/remotes');
    cy.assertTitle('Remotes');

    // TODO
  });

  it('Python repositories', () => {
    cy.ui('python/repositories');
    cy.assertTitle('Repositories');

    cy.contains('No repositories yet');

    // pulp_python repositories can refuse package substitution, so the form
    // carries settings the other plugins have no use for
    cy.contains('button', 'Add repository').click();
    cy.get('#allow_package_substitution');
    cy.get('#error_on_reject');
  });

  it('Python remotes', () => {
    cy.ui('python/remotes');
    cy.assertTitle('Remotes');

    cy.contains('No remotes yet');

    // a Python remote filters what it syncs by project, package type and platform
    cy.contains('button', 'Add remote').click();
    cy.get('#policy').should('have.value', 'on_demand');
    cy.get('#includes');
    cy.get('#excludes');
    cy.get('#keep_latest_packages');
    cy.get('#package_types_sdist');
  });

  it('Python packages', () => {
    cy.ui('python/packages');
    cy.assertTitle('Packages');

    cy.contains('No packages yet');
  });

  it('RPM repositories', () => {
    cy.ui('rpm/repositories');
    cy.assertTitle('Repositories');

    cy.contains('No repositories yet');

    // pulp_rpm repositories carry publishing and retention settings the other
    // plugins have no use for
    cy.contains('button', 'Add repository').click();
    cy.get('#autopublish');
    cy.get('#retain_package_versions');
  });

  it('RPM remotes', () => {
    cy.ui('rpm/remotes');
    cy.assertTitle('Remotes');

    cy.contains('No remotes yet');

    // the download policy decides whether packages are fetched during sync or
    // on first request, so an RPM remote offers it in the form
    cy.contains('button', 'Add remote').click();
    cy.get('#policy');
  });

  it('RPMs', () => {
    cy.ui('rpm/rpms');
    cy.assertTitle('Packages');

    cy.contains('No packages yet');
  });

  it('Task management', () => {
    cy.ui('tasks');
    cy.assertTitle('Task management');

    // TODO
  });

  it('Users', () => {
    cy.ui('users');
    cy.assertTitle('Users');

    // TODO
  });

  it('Groups', () => {
    cy.ui('groups');
    cy.assertTitle('Groups');

    // TODO
  });

  it('Roles', () => {
    cy.ui('roles');
    cy.assertTitle('Roles');

    // TODO
  });

  it('About project', () => {
    cy.ui('about');
    cy.assertTitle('About project');

    // TODO
  });
});
