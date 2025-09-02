const axios = require("axios");

async function getEggs() {
    try {
        const res = await axios.get(`${process.env.PTERO_URL}/api/application/nests?include=eggs`, {
            headers: {
                Authorization: `Bearer ${process.env.PTERO_API_KEY}`,
                Accept: "application/json",
                "Content-Type": "application/json",
            },
        });

        const eggs = [];
        res.data.data.forEach(nest => {
            nest.attributes.eggs.data.forEach(egg => {
                eggs.push({
                    name: egg.attributes.name,
                    id: egg.attributes.id
                });
            });
        });

        return eggs;
    } catch (err) {
        console.error("Failed to fetch eggs:", err.response?.data || err.message);
        return [];
    }
}

async function getNodes() {
    try {
        const res = await axios.get(`${process.env.PTERO_URL}/api/application/nodes`, {
            headers: {
                Authorization: `Bearer ${process.env.PTERO_API_KEY}`,
                Accept: "application/json",
                "Content-Type": "application/json",
            },
        });
        return res.data.data.map(node => ({
            name: node.attributes.name,
            id: node.attributes.id
        }));
    } catch (err) {
        console.error("Failed to fetch nodes:", err.response?.data || err.message);
        return [];
    }
}

module.exports = { getEggs, getNodes };
