# Service Integration Checklist

Use one block per service.

## Workflow

- What user job does this service unblock?
- Is the service read-mostly, write-heavy, or mixed?

## Access model

- MCP, CLI, direct API, or export
- Transport or execution method
- Auth source and scope

## Safety

- Read-only phase possible first?
- Write actions that need approval
- Data that must never be exposed

## Reliability

- Rate limits
- Retry policy
- Fallback path
- Observability needs

## Verification

- Sandbox or test workspace
- Commands or traces that prove the integration works
