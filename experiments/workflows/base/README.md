# Base Prompts

Foundational prompt components for an AI-assisted development workflow: behavior rules, architecture rules, a discovery process, role prompts and subagent prompts. They were written for the Financial project and are meant to be combined by a master prompt such as [prompt-example.md](../../../prompt-example.md).

## Core Guidelines

- **[behaviour.md](behaviour.md)** - Core behavior rules for AI collaboration, including execution model, checkpoint protocol, and repository constraints
- **[architecture.md](architecture.md)** - Architectural rules of the Financial project that every change must follow
- **[discovery-phase.md](discovery-phase.md)** - Systematic process for analyzing existing codebase patterns before implementing new features

## Role-Specific Prompts

The [role folder](role/README.md) contains prompts tailored for specific technology stacks and development roles.

## Subagent Prompts

The [subagents folder](subagents/README.md) contains specialized agent prompts for focused tasks within a larger development workflow.
