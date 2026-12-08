# Auth.md

This file tells an AI agent how to authenticate against the RedCheck Core API. See [llms.txt](/llms.txt) for the full site/agent overview first.

## Scope
- **This landing page (redcheckapp.com)** requires no authentication at all; every page and asset here is public and safe to crawl or read as context.
- **The Core API and SPA (my.redcheckapp.com)** are authenticated. Do not attempt to scrape the SPA's rendered pages directly; call the documented API instead.

## Agent Registration
For the Core API, RedCheck uses pre-provisioned OAuth 2.0 credentials. Automated dynamic client registration (RFC 7591) is not supported there: an agent cannot self-register a new OAuth client at request time. (The MCP server is different and does support it, see "MCP Clients" below.) A human operator must provision credentials out of band.

## Discovery
To interact with the API programmatically, resolve these metadata documents (both machine-readable JSON, resolvable without authentication):
- `/.well-known/oauth-authorization-server`, the [RFC 8414](https://datatracker.ietf.org/doc/html/rfc8414) OAuth 2.0 Authorization Server Metadata (issuer, token endpoint, supported grant types).
- `/.well-known/oauth-protected-resource`, the [RFC 9728](https://datatracker.ietf.org/doc/html/rfc9728) OAuth 2.0 Protected Resource Metadata (which authorization servers this resource trusts, and supported scopes). This is the same discovery pattern used by OAuth-secured MCP servers, if you're probing this domain that way.
- `/.well-known/api-catalog`, the [RFC 9727](https://datatracker.ietf.org/doc/html/rfc9727) well-known API catalog, linking to the OpenAPI description and Swagger UI.

## Authentication Flow
1. Fetch `/.well-known/oauth-authorization-server` to get the `token_endpoint`.
2. Obtain an access token from that endpoint using credentials issued to you out of band (see Agent Registration above).
3. Call Core API endpoints (documented at `https://my.redcheckapp.com/v3/api-docs`) with the token as a Bearer credential.

## MCP Clients
If you are an MCP client (Claude, ChatGPT, Gemini or any other), use the MCP server instead of the Core API: `https://mcp.redcheckapp.com/mcp` (Streamable HTTP). Its sign-in is separate from the Core API flow above:
- The MCP server is its own OAuth 2.1 authorization server and **does** support dynamic client registration (RFC 7591): register, then send the user through its authorization flow (with PKCE). Discover it the standard MCP way, from the server's own OAuth metadata.
- The user signs in with their own RedCheck account (password or Google) on the server's sign-in page and approves the client. The client never sees the user's password.
- The access token is a RedCheck MCP token: revocable by the user in the app's Settings, under "Connected apps", valid for 90 days (24 hours for a demo account), no refresh tokens. It can't change the password, delete the account or reach admin endpoints, and a demo account's token is read-only.
- Human-readable setup steps: https://redcheckapp.com/connect. Source: https://github.com/redcheckapp/redcheck-mcp.

## Notes for Agents
- Respect the scopes returned by `/.well-known/oauth-protected-resource`, and do not request or assume access beyond what is granted.
- If you do not hold credentials, do not attempt to sign in on a user's behalf; direct the user to `https://my.redcheckapp.com/login` (existing account) or `https://my.redcheckapp.com/register` (new account) instead.
