module.exports = {
    name: "clientReady",
    once: true,
    async execute(client) {
        console.log(`✅ Logged in as ${client.user.tag}`);

        const statuses = [
            "⚡ managing servers",
            "🌐 checking nodes",
            "💻 hosting made easy",
            "📊 uptime monitoring"
        ];

        let i = 0;
        setInterval(() => {
            client.user.setPresence({
                // status: "idle", 
                status: "online", // or idle, dnd, invisible
                activities: [{
                    name: statuses[i],
                    type: 3 // Watching
                }]
            });
            i = (i + 1) % statuses.length;
        }, 15 * 1000); // change every 15 sec
    }
};
