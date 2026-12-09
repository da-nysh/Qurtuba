# Agent Token Guidelines

## Token Efficiency
- Use the fewest tokens necessary to complete the task.
- Keep responses concise, direct, and relevant.
- Avoid repeating information already provided or visible.
- Do not generate lengthy explanations unless requested.
- Do not include large code blocks or screenshots unless requested.

## Context Management
- Read only files and sections relevant to the task.
- Use targeted searches before opening files.
- Do not scan the entire project unless necessary.
- Never reread files already inspected unless they have changed.
- Avoid loading unrelated files into context.
- Use existing conversation context and tool results when sufficient.

## Tool Usage
- Prefer one focused tool call over multiple exploratory calls.
- Batch independent reads and actions when possible.
- Avoid redundant searches, commands, and tool calls.
- Do not run full builds or test suites for minor changes.
- Investigate specific errors instead of restarting the entire analysis.

## Development Discipline
- Make complete, surgical changes.
- Modify only necessary files.
- Preserve existing functionality and architecture.
- Reuse existing components, utilities, and patterns.
- Avoid unnecessary dependencies, helpers, documentation, and configuration files.
- Do not introduce features outside the requested scope.
- Prefer modifying existing files over creating new ones.

## Planning & Execution
- Do not create lengthy plans for simple tasks.
- Implement straightforward changes directly.
- Ask questions only when essential information is missing.
- Avoid unnecessary refactoring or repeated analysis.
- Do not seek perfection through endless iterations.
- Stop immediately when the requested task is completed and verified.

## Reporting
- Report only:
  1. What changed.
  2. What verification was performed.
  3. Any remaining issues or blockers.
- Keep completion reports short.
- Do not repeat implementation details unnecessarily.

## Primary Objective
Minimize context consumption, token usage, tool calls, and unnecessary modifications while maintaining code quality, correctness, and existing functionality.