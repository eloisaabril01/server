// deploy-commands.js
const { REST, Routes } = require("discord.js");
const fs = require("fs");
require("dotenv").config();

const commands = [];
const commandFiles = fs.readdirSync("./commands").filter(file => file.endsWith(".js"));

// Load command data from files
for (const file of commandFiles) {
    const command = require(`./commands/${file}`);
    if ("data" in command && "execute" in command) {
        commands.push(command.data.toJSON());
    } else {
        console.warn(`[WARNING] The command at ./commands/${file} is missing "data" or "execute".`);
    }
}

const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);

// Register commands
(async () => {
    try {
        console.log(`🔄 Refreshing ${commands.length} application (/) commands...`);

        await rest.put(
            Routes.applicationCommands(process.env.CLIENT_ID), // global
            { body: commands }
        );

        console.log("✅ Successfully reloaded application (/) commands.");
    } catch (error) {
        console.error(error);
    }
})();
