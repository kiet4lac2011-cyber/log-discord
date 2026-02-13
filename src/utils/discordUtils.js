const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } = require("discord.js");

class DiscordUtils {
    /**
     * Tự động phân trang cho danh sách các Embed
     * @param {import('discord.js').Message} message 
     * @param {EmbedBuilder[]} pages 
     * @param {number} timeout 
     */
    static async paginate(message, pages, timeout = 60000) {
        if (!message || !pages || pages.length === 0) return;
        if (pages.length === 1) return message.reply({ embeds: [pages[0]] });

        let index = 0;
        const prev = new ButtonBuilder().setCustomId("prev").setEmoji("⬅️").setStyle(ButtonStyle.Primary);
        const next = new ButtonBuilder().setCustomId("next").setEmoji("➡️").setStyle(ButtonStyle.Primary);
        const pageCount = new ButtonBuilder().setCustomId("page").setLabel(`${index + 1}/${pages.length}`).setStyle(ButtonStyle.Secondary).setDisabled(true);

        const row = new ActionRowBuilder().addComponents(prev, pageCount, next);
        const curPage = await message.reply({
            embeds: [pages[index]],
            components: [row],
        });

        const collector = curPage.createMessageComponentCollector({
            componentType: ComponentType.Button,
            time: timeout,
        });

        collector.on("collect", async (i) => {
            if (i.user.id !== message.author.id) return i.reply({ content: "Bạn không thể điều khiển menu này!", ephemeral: true });

            if (i.customId === "prev") index = index > 0 ? --index : pages.length - 1;
            else if (i.customId === "next") index = index + 1 < pages.length ? ++index : 0;

            pageCount.setLabel(`${index + 1}/${pages.length}`);
            await i.update({ embeds: [pages[index]], components: [row] });
        });

        collector.on("end", () => {
            const disabledRow = new ActionRowBuilder().addComponents(
                prev.setDisabled(true),
                pageCount.setDisabled(true),
                next.setDisabled(true)
            );
            curPage.edit({ components: [disabledRow] }).catch(() => {});
        });
    }

    /**
     * Xác nhận một hành động qua nút bấm
     * @param {import('discord.js').Message} message 
     * @param {string} text 
     * @param {number} timeout 
     */
    static async confirm(message, text, timeout = 30000) {
        const confirm = new ButtonBuilder().setCustomId("confirm").setLabel("Xác nhận").setStyle(ButtonStyle.Success);
        const cancel = new ButtonBuilder().setCustomId("cancel").setLabel("Hủy bỏ").setStyle(ButtonStyle.Danger);
        const row = new ActionRowBuilder().addComponents(confirm, cancel);

        const msg = await message.reply({ content: text, components: [row] });

        try {
            const i = await msg.awaitMessageComponent({
                filter: (i) => i.user.id === message.author.id,
                time: timeout,
            });

            if (i.customId === "confirm") {
                await i.update({ content: "✅ Đã xác nhận!", components: [] });
                return true;
            } else {
                await i.update({ content: "❌ Đã hủy!", components: [] });
                return false;
            }
        } catch (e) {
            await msg.edit({ content: "⏰ Hết thời gian xác nhận.", components: [] }).catch(() => {});
            return false;
        }
    }
}

module.exports = DiscordUtils;