# replit.md

## Overview

log-discord.js is a lightweight Discord bot framework built on top of `discord.js` v14. It provides a structured way to build Discord bots with features like automatic command loading from a `commands` folder, a plugin system, command aliases, admin-only command restrictions, cooldown/anti-spam protection, colored console logging (rainbow logger), sharding support, and embed utilities. The package is published as an npm module (`log-discord.js`) and is designed to be used as a dependency in other projects.

This is a **library/framework** project, not an application. The entry point is `src/index.js` which exports the `LogDiscord` class that consumers instantiate and call `.start()` on.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Project Structure
- `src/index.js` — Main entry point; contains the `LogDiscord` class which wraps `discord.js` Client
- `package.json` — CommonJS module (`"type": "commonjs"`), entry point set to `src/index.js`
- No frontend — this is a Node.js library/framework only

### Core Design Patterns

**Wrapper Pattern**: The `LogDiscord` class wraps the discord.js `Client`, adding opinionated defaults and convenience features on top. It creates the client with all Gateway intents enabled by default, while allowing users to pass additional options.

**Convention-based Command Loading**: Commands are auto-loaded from a `commands` folder in the consumer's project root (`process.cwd()`). Commands are plain JS modules exporting an object with `name`, `aliases`, `description`, and `execute` properties. Sub-folder nesting is supported.

**Collection-based Storage**: Commands and aliases are stored in discord.js `Collection` instances (extended Maps) on the client object (`client.commands`, `client.aliases`). Cooldowns are tracked in a separate Collection.

**Config File Generation**: On first run, a `config.json` file is auto-generated in the consumer's project root with default values (token, adminID, prefix, cooldown settings, shard config, activity/status). The framework reads this config on startup.

**Plugin System**: Extensible via plugins (architecture details are in the class but the source file is truncated — plugins likely follow a register/load pattern similar to commands).

**Sharding**: Built-in sharding support via discord.js `ShardingManager`, toggled by the `shards` config option.

### Key Technical Decisions

1. **CommonJS over ESM**: The project uses `require()` syntax and `"type": "commonjs"`. This ensures broad compatibility with Node.js >=16.9.0 and the chalk v4 dependency (chalk v5+ is ESM-only, so v4.x is pinned).

2. **All Intents Enabled**: `Object.values(GatewayIntentBits)` enables every intent. This simplifies setup but requires the bot to have privileged intents enabled in the Discord Developer Portal.

3. **File-based Configuration**: Uses a JSON config file (`config.json`) at the project root rather than environment variables for primary configuration, though `dotenv` is included as a dependency for optional `.env` support.

4. **CWD-based Resolution**: The framework resolves paths relative to `process.cwd()` (the consumer's project root), not `__dirname`. This is intentional since it's used as an npm dependency.

## External Dependencies

### Core Dependencies
- **discord.js v14.14.1+** — The underlying Discord API library; provides Client, Collections, Sharding, EmbedBuilder, etc.
- **chalk v4.1.2** — Terminal string styling for the rainbow logger feature (pinned to v4 for CommonJS compatibility)
- **axios v1.6.0+** — HTTP client, likely used for plugin system or webhook integrations
- **dotenv v16.3.1+** — Optional environment variable loading from `.env` files

### External Services
- **Discord API** — The bot connects to Discord's gateway and REST API via discord.js. Requires a bot token from the Discord Developer Portal.

### Runtime Requirements
- **Node.js >=16.9.0** — Minimum version required by discord.js v14
- No database — state is in-memory (Collections) and config is file-based (JSON)