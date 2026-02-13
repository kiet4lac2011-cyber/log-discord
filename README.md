# log-discord.js 🚀

A lightweight and professional Discord bot framework built on top of `discord.js`.

## Features ✨

- **Auto Command Loader**: Automatically loads commands from the `commands` folder.
- **Sub-folder Support**: Organize your commands into nested folders.
- **Plugin System**: Extend functionality with a flexible plugin architecture.
- **Aliases**: Support multiple names for a single command.
- **Admin Only**: Easily restrict commands to bot administrators.
- **Cooldown/Anti-Spam**: Built-in protection against command spamming.
- **Rainbow Logger**: Beautiful colored console logs.
- **Sharding Support**: Easily manage large bots with built-in sharding.
- **Embed Utility**: Quick helper to create stylish embeds.

## Installation 📦

```bash
npm install log-discord.js
```

## Quick Start 🚀

1. Create a file named `index.js`:

```javascript
const { LogDiscord } = require("log-discord.js");

const bot = new LogDiscord();

bot.start();
```

2. Run your bot for the first time to generate `config.json`.
3. Update `config.json` with your bot token and admin ID.
4. Create a `commands` folder and add a command file (e.g., `ping.js`):

```javascript
module.exports = {
    name: "ping",
    aliases: ["p"],
    description: "Check bot latency",
    execute: async (message, args, bot) => {
        message.reply(`Pong! 🏓 Latency: ${bot.client.ws.ping}ms`);
    }
};
```

5. Start the bot again!

## Configuration ⚙️

The `config.json` file allows you to customize:

- `token`: Your Discord Bot Token.
- `adminID`: Your Discord User ID for admin commands.
- `prefix`: Command prefix (default: `!`).
- `antiSpam`: Enable/Disable cooldowns.
- `cooldown`: Default cooldown time in milliseconds.
- `shards`: Enable sharding (true/false).
- `status`: Bot status (online, idle, dnd, invisible).
- `activity`: Bot activity name and type.

## License 📄

MIT
