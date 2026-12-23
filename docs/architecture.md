# Architecture

Phase 2. Who and what is in the app, and what does each part do?

## Component diagram

Every app starts with these. Your app adds its own components, and the things they handle. "Answers for" names the requirements of phase 1, such as "R1, R3". Together the components cover them all.

```mermaid
flowchart LR
  Person(["Person (actor)"])
  subgraph App["The app: index.html"]
    Page["Page (component)"]
    Rules["Rules (component)"]
  end
  Person -- keys and touches --> Page
  Page -- picture --> Person
  Page -- what the person did --> Rules
  Rules -- new state --> Page
```

| Component | Responsible for | Does not do | Answers for |
|---|---|---|---|
| Rules | What is true and what happens next | Never touches the page | |
| Page | Drawing, keys and touches | Never decides what is allowed | |

## Things in the app

| Thing | What we know about it | Which component changes it |
|---|---|---|

Example of a row: Ball, "position, direction, speed", Rules.

## Structure chosen
