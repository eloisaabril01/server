const {
    Events,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ActionRowBuilder,
    EmbedBuilder,
    ButtonBuilder,
    ButtonStyle
} = require("discord.js");
const axios = require("axios");
const fs = require("fs");
const path = require("path");

const dataFile = path.join(__dirname, "../accounts.json");

// Helper to load and save JSON
function loadData() {
    if (!fs.existsSync(dataFile)) {
        return { pending: [], approved: [] };
    }
    return JSON.parse(fs.readFileSync(dataFile, "utf8"));
}

function saveData(data) {
    fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction, client) {
        // 1️⃣ User clicks Create Account button → show modal
        if (interaction.isButton() && interaction.customId === "create_account") {
            const modal = new ModalBuilder()
                .setCustomId("account_modal")
                .setTitle("Create Account");

            const emailInput = new TextInputBuilder()
                .setCustomId("email")
                .setLabel("📧 Enter your Email")
                .setStyle(TextInputStyle.Short)
                .setPlaceholder("you@example.com")
                .setRequired(true);

            const firstNameInput = new TextInputBuilder()
                .setCustomId("firstname")
                .setLabel("📝 First Name")
                .setStyle(TextInputStyle.Short)
                .setPlaceholder("John")
                .setRequired(true);

            const lastNameInput = new TextInputBuilder()
                .setCustomId("lastname")
                .setLabel("📝 Last Name")
                .setStyle(TextInputStyle.Short)
                .setPlaceholder("Doe")
                .setRequired(true);

            const passwordInput = new TextInputBuilder()
                .setCustomId("password")
                .setLabel("🔑 Password")
                .setStyle(TextInputStyle.Short)
                .setPlaceholder("••••••••")
                .setRequired(true);

            modal.addComponents(
                new ActionRowBuilder().addComponents(emailInput),
                new ActionRowBuilder().addComponents(firstNameInput),
                new ActionRowBuilder().addComponents(lastNameInput),
                new ActionRowBuilder().addComponents(passwordInput)
            );

            await interaction.showModal(modal);
        }

        // 2️⃣ User submits modal → check duplicates and send to admin
        if (interaction.isModalSubmit() && interaction.customId === "account_modal") {
            const email = interaction.fields.getTextInputValue("email");
            const username = interaction.user.username;
            const firstname = interaction.fields.getTextInputValue("firstname");
            const lastname = interaction.fields.getTextInputValue("lastname");
            const password = interaction.fields.getTextInputValue("password");

            const adminChannel = await client.channels.fetch(process.env.DUP_CHANNEL_ID);
            if (!adminChannel) return;

            let db = loadData();

            // --- Check duplicates in pending or approved ---
            if (
                db.pending.some(acc => acc.discord_id === interaction.user.id || acc.email === email) ||
                db.approved.some(acc => acc.discord_id === interaction.user.id || acc.email === email)
            ) {
                await interaction.reply({
                    content: "⚠️ You or this email already has an account request or account.",
                    ephemeral: true
                });

                const dupEmbed = new EmbedBuilder()
                    .setTitle("⚠️ Duplicate Account Attempt")
                    .setDescription(
                        `User: <@${interaction.user.id}>\n` +
                        `Email: \`${email}\`\n` +
                        `Discord: \`${username}\` tried to create a duplicate account.`
                    )
                    .setColor(0xFF0000)
                    .setTimestamp();

                await adminChannel.send({ embeds: [dupEmbed] });
                return;
            }

            // --- Store in pending JSON ---
            db.pending.push({
                discord_id: interaction.user.id,
                email,
                username,
                first_name: firstname,
                last_name: lastname,
                password
            });
            saveData(db);

            // --- Send embed to admin channel ---
            const embed = new EmbedBuilder()
                .setTitle("🛡️ New Account Request")
                .setDescription(
                    `User: <@${interaction.user.id}>\n` +
                    `📧 Email: \`${email}\`\n` +
                    `👤 Discord Username: \`${username}\`\n` +
                    `📝 Name: \`${firstname} ${lastname}\``)
                .setColor(0xFFA500)
                .setTimestamp();

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId(`approve_${interaction.user.id}`)
                    .setLabel("Approve")
                    .setStyle(ButtonStyle.Success),
                new ButtonBuilder()
                    .setCustomId(`reject_${interaction.user.id}`)
                    .setLabel("Reject")
                    .setStyle(ButtonStyle.Danger)
            );

            await adminChannel.send({ embeds: [embed], components: [row] });
            await interaction.reply({ content: "✅ Your request has been sent to admins for approval.", ephemeral: true });
        }

        // 3️⃣ Admin clicks Approve / Reject
        if (interaction.isButton() && (interaction.customId.startsWith("approve_") || interaction.customId.startsWith("reject_"))) {
            const [action, userId] = interaction.customId.split("_");

            let db = loadData();
            const pending = db.pending.find(acc => acc.discord_id === userId);

            if (!pending) {
                return interaction.reply({ content: "❌ Request not found or expired.", ephemeral: true });
            }

            if (action === "approve") {
                try {
                    await axios.post(
                        `${process.env.PTERO_URL}/api/application/users`,
                        {
                            email: pending.email,
                            username: pending.username,
                            first_name: pending.first_name,
                            last_name: pending.last_name,
                            password: pending.password,
                            external_id: userId
                        },
                        {
                            headers: {
                                Authorization: `Bearer ${process.env.PTERO_API_KEY}`,
                                "Content-Type": "application/json",
                                Accept: "application/json"
                            }
                        }
                    );

                    // Move from pending → approved
                    db.pending = db.pending.filter(acc => acc.discord_id !== userId);
                    db.approved.push(pending);
                    saveData(db);

                    await interaction.update({ content: "✅ Account approved and created!", embeds: [], components: [] });

                    const user = await client.users.fetch(userId);
                    await user.send("✅ Your account has been approved and created on the panel!");
                } catch (err) {
                    console.error(err);
                    await interaction.reply({ content: "❌ Failed to create account in Pterodactyl.", ephemeral: true });
                }
            }

            if (action === "reject") {
                db.pending = db.pending.filter(acc => acc.discord_id !== userId);
                saveData(db);

                await interaction.update({ content: "❌ Account request rejected.", embeds: [], components: [] });

                const user = await client.users.fetch(userId);
                await user.send("❌ Your account request has been rejected by the admins.");
            }
        }
    }
};
