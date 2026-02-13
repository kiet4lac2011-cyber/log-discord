const { Collection, ActivityType } = require("discord.js");
const Logger = require("../utils/logger");

module.exports = (bot) => {
    const { client, config } = bot;

    client.once("ready", () => {
        console.log(chalk.gray("========================================"));
        console.log(Logger.rainbow("🚀 LOG-DISCORD FRAMEWORK IS ONLINE!"));
        Logger.info(`Bot User: ${client.user.tag}`);
        Logger.info(`Prefix: ${config.prefix}`);
        Logger.info(`Guilds: ${client.guilds.cache.size}`);
        console.log(chalk.gray("========================================"));

        const activityType = ActivityType[config.activity?.type] || ActivityType.Playing;
        client.user.setPresence({
            status: config.status || "online",
            activities: [{
                name: config.activity?.name || "LogDiscord",
                type: activityType
            }]
        });
    });

    client.on("messageCreate", async (msg) => {
        if (msg.author.bot || !msg.guild) return;
        if (!msg.content.startsWith(config.prefix)) return;

        const args = msg.content.slice(config.prefix.length).trim().split(/ +/);
        const cmdName = args.shift().toLowerCase();
        
        const actualCmdName = client.commands.has(cmdName) 
            ? cmdName 
            : client.aliases.get(cmdName);
            
        const command = client.commands.get(actualCmdName);
        if (!command) return;

        if (command.adminOnly && msg.author.id !== config.adminID) {
            return msg.reply("❌ Lệnh này chỉ dành cho Admin!");
        }

        if (config.antiSpam) {
            if (!bot.cooldowns.has(actualCmdName))
                bot.cooldowns.set(actualCmdName, new Collection());

            const now = Date.now();
            const timestamps = bot.cooldowns.get(actualCmdName);
            const cooldownAmount = (command.cooldown || config.cooldown || 3000);

            if (timestamps.has(msg.author.id)) {
                const expiration = timestamps.get(msg.author.id) + cooldownAmount;
                if (now < expiration) {
                    const timeLeft = (expiration - now) / 1000;
                    return msg.reply(`⚠️ Vui lòng đợi ${timeLeft.toFixed(1)}s trước khi dùng lại.`);
                }
            }

            timestamps.set(msg.author.id, now);
            setTimeout(() => timestamps.delete(msg.author.id), cooldownAmount);
        }

        try {
            Logger.cmd(msg.author.tag, actualCmdName);
            await command.execute(msg, args, bot);
        } catch (error) {
            Logger.error(`Error executing ${actualCmdName}`, error);
            msg.reply("❌ Đã xảy ra lỗi khi thực hiện lệnh này!");
        }
    });

    process.on("unhandledRejection", (reason, promise) => {
        Logger.error("Unhandled Rejection at:", promise);
        console.error(reason);
    });

    process.on("uncaughtException", (err) => {
        Logger.error("Uncaught Exception thrown:", err);
    });
};

const chalk = require("chalk");