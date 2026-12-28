import { fetchList } from '../content.js';
import { RECORDS_API_URL, apiRequest } from '../records-api.js';

export default {
    data: () => ({ levels: [], player: '', levelId: '', percent: 100, hz: 60, mobile: false, evidence: '', loading: true, sending: false, message: '', error: '' }),
    async mounted() {
        const result = await fetchList();
        this.levels = (result || []).filter(([level]) => level).map(([level]) => level);
        this.levelId = this.levels[0] ? String(this.levels[0].id) : '';
        this.loading = false;
    },
    methods: {
        async submitRecord() {
            this.error = ''; this.message = '';
            if (!RECORDS_API_URL) { this.error = 'The submission service is not connected yet. The site owner must finish the Cloudflare setup.'; return; }
            this.sending = true;
            try {
                const result = await apiRequest('/api/records', { method: 'POST', body: JSON.stringify({ player: this.player, levelId: this.levelId, percent: Number(this.percent), hz: Number(this.hz), mobile: this.mobile, evidence: this.evidence }) });
                this.message = result.message || 'Submission received.';
                this.player = ''; this.percent = 100; this.evidence = ''; this.mobile = false;
            } catch (error) { this.error = error.message; }
            this.sending = false;
        },
    },
    template: `
        <main class="info-page"><section class="info-content">
            <div class="page-heading"><p class="eyebrow">101 CHALLENGES</p><h1>Submit a record</h1><p class="intro">Send your progress for review. Accepted records are added to the public list and leaderboard.</p></div>
            <form class="record-form" @submit.prevent="submitRecord">
                <label>Player username<input v-model.trim="player" required maxlength="40" placeholder="Your Geometry Dash username"></label>
                <label>Challenge<select v-model="levelId" required><option v-for="level in levels" :value="String(level.id)">{{ level.name }} ({{ level.id }})</option></select></label>
                <div class="record-form-row"><label>Progress (%)<input v-model.number="percent" type="number" min="1" max="100" required></label><label>FPS<select v-model.number="hz" required><option :value="60">60</option><option :value="120">120</option><option :value="144">144</option><option :value="165">165</option><option :value="240">240</option><option :value="360">360</option></select></label></div>
                <label>Evidence video URL<input v-model.trim="evidence" type="url" required placeholder="https://youtu.be/..."></label>
                <label class="record-checkbox"><input v-model="mobile" type="checkbox"> Played on mobile</label>
                <p v-if="error" class="form-error" role="alert">{{ error }}</p><p v-if="message" class="form-success" role="status">{{ message }}</p>
                <button class="info-button" type="submit" :disabled="sending || loading || !levels.length">{{ sending ? 'Submitting…' : 'Send for review' }}</button>
                <p class="form-note">Submissions are not published automatically. A moderator must review the evidence first.</p>
            </form>
            <router-link class="info-button secondary" to="/rules">Review the rules</router-link>
        </section></main>
    `,
};
