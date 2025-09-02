const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("ping")
        .setDescription("Check the bot's latency"),

    async execute(interaction, client) {
        // Reply first (no fetchReply here)
        await interaction.reply({ content: "🏓 Pinging..." });

        // Then fetch the reply separately
        const sent = await interaction.fetchReply();

        // Latencies
        const apiLatency = client.ws.ping;
        const botLatency = sent.createdTimestamp - interaction.createdTimestamp;

        // Status function
        const getStatus = (latency) => {
            if (latency < 150) return "🟢 Excellent";
            if (latency < 300) return "🟡 Moderate";
            return "🔴 Poor";
        };

        // Fancy embed
        const embed = new EmbedBuilder()
            .setColor(apiLatency < 150 ? 0x57F287 : apiLatency < 300 ? 0xFEE75C : 0xED4245)
            .setTitle("🏓 Pong!")
            .setDescription("Latency check results:")
            .addFields(
                { name: "🤖 Bot Latency", value: `${botLatency}ms\n${getStatus(botLatency)}`, inline: true },
                { name: "📡 API Latency", value: `${apiLatency}ms\n${getStatus(apiLatency)}`, inline: true }
            )
            .setThumbnail(client.user.displayAvatarURL())
            .setFooter({ text: `Requested by ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
            .setTimestamp();

        await interaction.editReply({ content: " ", embeds: [embed] });
    }
};
