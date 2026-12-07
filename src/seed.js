// Explicit demo data; the normal server never seeds or grants roles.
const { openStore } = require('./data/store');
async function seed() {
    const data = await openStore();
    try {
        const today = new Date().toISOString().slice(0, 10);
        const dateAfter = days => {
            const date = new Date();
            date.setUTCDate(date.getUTCDate() + days);
            return date.toISOString().slice(0, 10);
        };
        const events = [
            { name: 'Coding Club Meeting', date: dateAfter(3), place: 'Computer Lab', capacity: 20 },
            { name: 'Football Tournament', date: dateAfter(7), place: 'University Sports Ground', capacity: 30 },
            { name: 'Movie Night', date: dateAfter(14), place: 'Student Hall', capacity: 40 }
        ];
        const existing = await data.listUpcoming('0000-01-01');
        for (const event of events) {
            if (!existing.some(row => row.name === event.name && row.date >= today)) await data.addEvent(event);
        }
        console.log('Demo events saved. Existing events were preserved.');
    } finally { await data.close(); }
}
seed().catch(error => { console.error('Seeding failed:', error.name); process.exitCode = 1; });
