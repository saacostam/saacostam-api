# Football Agent

Conversational football assistant. Football tools currently use mock data while a real data provider is selected.

## Scope

Primary use cases:

- Ask about a team's recent results and upcoming fixtures.
- Ask about results and upcoming fixtures for the user's favorite teams.
- Track and update favorite teams.
- Store and use the user's preferred timezone for kickoff times.

Team fixture queries are filtered by team only, so league, cup, and international fixtures are included by default.

Other football data capabilities (standings, head-to-head, live scores, team/player statistics, predictions, odds, injuries, transfers, etc.) are out of scope for now and can be added as needed.

## Decisions

### Favorites

- Favorites are scoped to the authenticated user.
- Store the full `Team` domain object (`id`, `name`, `code`), with the team ID as the canonical identifier.
- Use `search_teams` to discover teams from user requests.
- Ask for confirmation when a search result is ambiguous.
- Provide a tool to read favorites and a tool to update the whole list. The agent reads the current list, modifies it, and writes it back.

### Timezone

- Store the user's timezone in their profile.
- The agent can read and update it through internal tools.
- These operations use the application's own business logic and do not consume external football-data requests.
- If no timezone is stored, the agent should ask the user.
- Fixture queries should use the stored timezone so kickoff times are returned in the user's local time.

### User Context Boundaries

- Timezone and favorite teams are separate domain and application concerns; they share only the authenticated `userId`.
- Use separate use cases, tools, and repository ports instead of a combined `UserContext` service.
- Persistence may live behind one lightweight database adapter, but the features should not read or mutate each other's data.
- Fixture formatting depends only on the timezone read port/use case, not favorite-team data.

### Results and Upcoming Fixtures

- Default to 5 recent results and 5 upcoming fixtures per team.
- Return score, status, competition, date, teams, and fixture ID for each match.
- Fetch scorers and lineups on demand for a specific fixture only. Do not fetch them eagerly for every match in a list.
- Lineups may not be available until close to kickoff, and coverage varies by competition. Report them as unavailable when necessary rather than as an error.

### Favorite Teams Overview

- Provide a batch tool that fetches recent results and/or upcoming fixtures for all favorite teams.
- The batch tool must support partial success: some teams may succeed while others fail due to rate limits or API errors.
- Return per-team results and per-team errors instead of failing the entire batch.

## Tools

Existing:

- `get_all_countries`
- `get_all_leagues`
- `search_teams`
- `get_team_fixtures` — retrieves recent results and upcoming fixtures for one team by ID, defaulting to five of each and accepting an optional limit.

Planned:

- `get_favorite_teams`
- `update_favorite_teams`
- `get_user_timezone`
- `set_user_timezone`
- `get_favorite_teams_overview` — batch query with partial-failure handling.
- `get_fixture_details` — on-demand scorers and/or lineups for a specific fixture.

## Agent Behavior

- Resolve team names with `search_teams` and confirm ambiguous matches.
- Use `get_team_fixtures` for recent results and upcoming fixtures for a resolved team.
- Use the batch overview tool for questions about the user's favorite teams.
- Fetch scorers and lineups only when the user asks about a specific match.
- Ask for the user's timezone if none is stored.
- Report per-team failures and unavailable data clearly.

## Suggested Commit Order

Start with the single-team fixtures tool. It delivers the core use case, does not depend on favorites or persistent user context, and builds on the existing `search_teams` tool.

1. `feat: add team fixtures tool` — Add `get_team_fixtures`, return compact match summaries with fixture ID, competition, date, teams, score, and status, default to 5 results and 5 upcoming fixtures, and include tests.
2. `feat: add user context and timezone preference` — Pass the authenticated `userId` into agent tool execution, add profile timezone read/update tools, and instruct the agent to ask when it is missing. Timezone is the smallest user-scoped feature, so it validates the user-context plumbing needed by favorites.
3. `feat: add favorite teams` — Persist the full `Team` object per user, add `get_favorite_teams` and `update_favorite_teams`, and add team discovery and confirmation behavior. Depends on commit 2.
4. `feat: add on-demand fixture details` — Add scorers and lineups, expose `get_fixture_details`, and update the prompt to fetch details only for a specifically requested match. Depends on commit 1 for fixture IDs.
5. `feat: add favorite teams overview` — Add the batch tool for favorites, returning successful teams alongside per-team failures caused by rate limits or API errors. Depends on commits 1, 2, and 3.
6. `perf: harden quota handling` — Optional follow-up once usage is visible: short-lived fixture caching and improved provider rate-limit handling.

Each commit should include its tests and update the corresponding README items.

## Upcoming Tasks

- [ ] Add favorite-team persistence and tools.
- [ ] Add user timezone persistence and tools.
- [ ] Extend the football client for fixture events, lineups, and timezone support.
- [x] Add single-team fixture retrieval with 5-result and 5-upcoming defaults.
- [ ] Add the batch favorites overview with partial-failure handling.
- [ ] Add on-demand fixture detail retrieval for scorers and lineups.
- [ ] Update the agent system prompt with team resolution, confirmation, on-demand details, timezone, batch, and partial-failure behavior.
- [ ] Add tests for favorite persistence, timezone behavior, fixture queries, batch partial failures, and detail availability.
