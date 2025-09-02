const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("createuser")
        .setDescription("Setup user creation embed"),

    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setTitle("👤 Welcome to TindoHost!")
            .setDescription(
                "Create your account on our Pterodactyl panel in a few simple steps.\n\n" +
                "**Steps:**\n" +
                "1️⃣ Click the **Create Account** button below.\n" +
                "2️⃣ Fill out your **Email, First Name, Last Name, and Password** in the popup.\n" +
                "3️⃣ Wait for an admin to approve your account.\n\n" +
                "Once approved, you’ll receive a DM with confirmation and can start using our servers immediately! 🚀\n\n" +
                "🔗 **To Login:** (https://panel.tindohost.cloud/auth/login)"
            )
            .setColor(0x5865F2)
            .setThumbnail("https://cdn.discordapp.com/attachments/1411776309679358002/1411776400381448416/lgoo.jpg")
            .setFooter({ text: "TindoHost • Your servers, simplified" })
            .setTimestamp();

        const button = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId("create_account")
                .setLabel("Create Account")
                .setStyle(ButtonStyle.Primary)
        );

        await interaction.reply({ embeds: [embed], components: [button], flags: 0 });
    }
};
