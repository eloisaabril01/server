const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } = require("discord.js");
const { getEggs, getNodes } = require("../utils/ptero");
const axios = require("axios");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("create-server")
        .setDescription("Admin-only: Create a new server")
        .addStringOption(option =>
            option.setName("name")
                .setDescription("Server name")
                .setRequired(true))
        .addStringOption(option =>
            option.setName("egg")
                .setDescription("Server type / egg")
                .setRequired(false))
        .addIntegerOption(option =>
            option.setName("memory")
                .setDescription("Memory in MB")
                .setRequired(false))
        .addIntegerOption(option =>
            option.setName("disk")
                .setDescription("Disk in MB")
                .setRequired(false))
        .addStringOption(option =>
            option.setName("node")
                .setDescription("Node ID")
                .setRequired(false)),

    async execute(interaction) {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return interaction.reply({ content: "❌ Admins only!", ephemeral: true });
        }

        const name = interaction.options.getString("name");
        let egg = interaction.options.getString("egg");
        let memory = interaction.options.getInteger("memory") || 512;
        let disk = interaction.options.getInteger("disk") || 1024;
        let node = interaction.options.getString("node");

        // Fetch eggs & nodes if not provided
        if (!egg) {
            const eggs = await getEggs();
            egg = eggs[0].id; // default to first egg
        }
        if (!node) {
            const nodes = await getNodes();
            node = nodes[0].id; // default to first node
        }

        try {
            const res = await axios.post(`${process.env.PTERO_URL}/api/application/servers`, {
                name,
                user: interaction.user.id,
                egg,
                allocation: 1,
                limits: { memory, disk, cpu: 100 },
                feature_limits: {}
            }, {
                headers: {
                    Authorization: `Bearer ${process.env.PTERO_API_KEY}`,
                    "Content-Type": "application/json",
                    Accept: "application/json"
                }
            });

            const server = res.data.attributes;
            const embed = new EmbedBuilder()
                .setTitle("✅ Server Created")
                .setDescription(`Server **${server.name}** has been created!`)
                .addFields(
                    { name: "ID", value: `${server.id}`, inline: true },
                    { name: "Node", value: `${server.node}`, inline: true },
                    { name: "Egg", value: `${server.egg}`, inline: true },
                    { name: "Memory", value: `${server.limits.memory} MB`, inline: true },
                    { name: "Disk", value: `${server.limits.disk} MB`, inline: true }
                )
                .setColor(0x57F287)
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });

        } catch (err) {
            console.error(err.response?.data || err.message);
            await interaction.reply({ content: "❌ Failed to create server.", ephemeral: true });
        }
    }
};
