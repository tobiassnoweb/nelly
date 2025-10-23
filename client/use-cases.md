# Rate Limit Classes

## Conditional Limits

**Conditional rate limits** are used in urgent situations — for example, when your infrastructure is under attack or when an unexpected exposure occurs.  
Typically, they are applied to **a very specific customer** whose behavior is causing infrastructure strain.

### Purpose

1. Stop the bleeding
2. Inform the customer of the rate limit
3. Remediate the issue

### Structure

A conditional rate limit includes:

- **Limit class**
- **Name** _(non-null)_
- **Short name** _(non-null)_
- **Incident Identification** _(nullable — not in current schema but will be added)_
- **Endpoint regular expression** — e.g. `"/api/v2/users"` _(required)_
- **Expression** as outlined in  
  [conditional_limits.json](https://github.com/bersama-systems/nelly/blob/main/src/conditional_limits.json)

---

## Account-Affine IP Allowlist

Some customers require traffic to originate only from specific IP addresses.  
This is enforced via an **allowlist**, mapping integer account IDs to arrays of IP addresses or blocks.

- Needs IP address block picker (e.g. `/16`, `/24`, etc.)
- Example:  
  [account_id_network_allowlist.json](https://github.com/bersama-systems/nelly/blob/main/src/account_id_network_allowlist.json)

---

## Plan and Product Rate Limits

Both **plan** and **product** rate limits are defined in the same file but belong to different classes.

### Plan Rate Limits

Plan limits govern the **aggregate number of calls** a customer can execute (e.g., 400 RPM or 700 RPM).  
They use expressions as matchers, just like product limits.

- **Executed first**, before product limits
- **Evaluated more frequently** due to broader criteria

**Example:** [limits.json #L3](https://github.com/bersama-systems/nelly/blob/main/src/limits.json#L3)

#### Structure

- Limit class
- Name
- URI
- Limit key
- Array of Limits → [limits.json #L9](https://github.com/bersama-systems/nelly/blob/main/src/limits.json#L9)

Each **Limit** is defined as a condition with:

- Name
- `lhs`
- `rhs` _(can be another condition if operator = AND / OR)_
- `operator`
- `threshold`
- `interval_seconds`

---

## Product Rate Limits

**Product rate limits** are the most flexible and widely supported class.  
**Example:** [limits.json #L148](https://github.com/bersama-systems/nelly/blob/main/src/limits.json#L148)

### Structure

- Limit class
- Name
- Short name
- Verb
- URI
- Limit key
- Limits _(same as above)_

### Key Concept

Repeated access to the same endpoint requires **strict key management**.  
See [limits.json #L123](https://github.com/bersama-systems/nelly/blob/main/src/limits.json#L123)  
where the URI includes a REST path parameter used for enforcement.

---

## Allowlist Limits

**Allowlist limits** define a whitelist of approved endpoints — often preferred by CISOs.  
**Example:** [allowlist.json](https://github.com/bersama-systems/nelly/blob/main/src/allowlist.json)

### Structure

- Limit class
- Name
- Verb
- URI

---

# Overall Design and Product Specification

### Objective

Create a **ReactFlow-based builder** that allows users to visually construct and manage these types of limits.  
The app should output a JSON blob that can later be sent to the FEBE and stored in Redis.

### Requirements

- Separate upload paths for:
  - IP rate limits
  - Allowlist
  - Conditional limits
- Plan and product limits are stored together in one file
- Support reading and writing of all limit types via FEBE URLs
- Provide a **visual tester** that simulates requests and evaluates matching rules

### Visual Tester

- Form inputs include:  
  `http_verb`, `uri`, `account_id`, `plan_id`, etc.
- On submission, a **client-side JavaScript evaluation engine** runs through all limit classes.
- Any node matching a “positive hit” turns **red**, indicating it was part of the evaluation.
