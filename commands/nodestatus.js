// commands/nodestatus.js
const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const axios = require("axios");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("nodestatus")
        .setDescription("Check the current status of a node/server")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator), // only admins can run it
    async execute(interaction) {
        await interaction.deferReply(); // show "thinking..."

        try {
            const res = await axios.get(
                `${process.env.PTERO_API_URL}/servers/${process.env.SERVER_ID}`,
                {
                    headers: {
                        Authorization: `Bearer ${process.env.PTERO_API_KEY}`,
                        Accept: "Application/vnd.pterodactyl.v1+json"
                    }
                }
            );

            const server = res.data.attributes;
            const name = server.name;
            const status = server.status; // running / offline / starting
            const url = `${process.env.PTERO_PANEL_URL}/server/${process.env.SERVER_ID}`;

            const embed = new EmbedBuilder()
                .setTitle(`🖥️ Node Status: ${name}`)
                .addFields(
                    { name: "📊 Status", value: status.toUpperCase(), inline: true },
                    { name: "🔗 Panel Link", value: `[Open Server](${url})`, inline: true }
                )
                .setColor(
                    status === "running" ? 0x00FF00 :
                    status === "offline" ? 0xFF0000 :
                    0xFFA500
                )
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error("Error fetching server status:", error.response?.data || error.message);
            await interaction.editReply("❌ Failed to fetch server status. Please check the API or server ID.");
        }
    }
};
