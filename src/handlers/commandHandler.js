const fs = require("fs");
const path = require("path");
const Logger = require("../utils/logger");

module.exports = (bot) => {
    const cmdPath = path.join(bot.root, "commands");
    if (!fs.existsSync(cmdPath)) {
        fs.mkdirSync(cmdPath, { recursive: true });
        return;
    }

    const loadDir = (dir) => {
        const files = fs.readdirSync(dir);
        for (const file of files) {
            const fullPath = path.join(dir, file);
            if (fs.statSync(fullPath).isDirectory()) {
                loadDir(fullPath);
            } else if (file.endsWith(".js")) {
                try {
                    const cmd = require(fullPath);
                    if (cmd.name) {
                        bot.client.commands.set(cmd.name, cmd);
                        if (cmd.aliases && Array.isArray(cmd.aliases)) {
                            cmd.aliases.forEach(alias => bot.client.aliases.set(alias, cmd.name));
                        }
                        Logger.success(`Loaded command: ${cmd.name}`);
                    }
                } catch (e) {
                    Logger.error(`Failed to load command ${file}`, e);
                }
            }
        }
    };

    loadDir(cmdPath);
};