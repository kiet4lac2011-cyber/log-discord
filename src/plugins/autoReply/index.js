/**
 * Plugin mẫu: Auto-Reply
 */
module.exports = {
    name: "Auto Reply",
    version: "1.0.0",
    /**
     * @param {import('../index').LogDiscord} bot 
     */
    init: (bot) => {
        bot.client.on("messageCreate", (msg) => {
            if (msg.author.bot) return;
            if (msg.content.toLowerCase() === "hello") {
                msg.reply("Chào bạn! Chúc bạn một ngày tốt lành.");
            }
        });
        bot.logger.success("Auto-Reply Plugin initialized!");
    }
};