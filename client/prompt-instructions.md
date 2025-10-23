# Nelly Rate Limiting Configuration UI

This is a React TypeScript application for managing Nelly's rate limiting configurations. The application provides a user-friendly interface for managing:

- Rate limit rules (limits.json)
- Allowlist endpoints (allowlist.json)
- Network access control (account_id_network_allowlist.json)
- Conditional limits (conditional_limits.json)

## Tech Stack

- React 18 with TypeScript
- Vite for build tooling
- Material-UI for components
- React Router for navigation
- React Hook Form for form handling
- Zod for validation

## Development Guidelines

- Use TypeScript strictly with proper type definitions
- Follow React best practices with functional components and hooks
- Use Material-UI components consistently
- Implement proper error handling and validation
- Keep components modular and reusable
- Use semantic naming conventions

## Use cases (by author)

Conditional: Conditional rate limits are for instituting rate limits in a PINCH because your infrastructure is under attack or you “missed a spot” and you’re exposed where you didn’t expect to be. Usually it is to constrict a VERY PARTICULAR customer who is for whatever reason doing something that is causing internal infrastructure pain. The remediation is to
a) stop the bleeding
b) inform the customer of the rate limit
c) remediate.

A conditional rate limit has:
Limit class

Name (non null)
Short name not null
Incident Identification (nullable) (Not present in current schema but will add)
Endpoint regular expression ex: “/api/v2/users” (must have)

```json
Expression as outlined in the following JSON structure:
[
    {
        "limit_class" : "conditional",
        "name": "A naughty customer",
        "short_name": "Contact_Support_regarding_this_limit",
        "uri" : "\/api\/.\*",
        "limit_key": ["ngx.var.http_x_account_id"],
        "limits" : [
            {
                "condition" : {
                    "name": "Particular customer with account id 69420",
                    "lhs": "ngx.var.http_x_account_id",
                    "operator": "eq",
                    "rhs" : "69420"
                },
                "threshold": 1,
                "interval_seconds": 900
            }
         ]
    }
]
```
