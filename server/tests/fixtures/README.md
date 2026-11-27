# ATS fixtures

Saved, real public responses from official ATS endpoints. Tests parse these files and
never call a live API.

Rules:

- One fixture per provider board, named for the provider and company.
- Keep the response shape intact; do not hand-edit fields to make a test pass.
- If a provider changes its shape, replace the fixture and update the parser test.
- No secrets, tokens, or private candidate data in a fixture.
