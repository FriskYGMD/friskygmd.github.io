import { RECORDS_API_URL, apiRequest } from '../records-api.js';

export default {
    data: () => ({ token: '', me: null, records: [], moderators: [], newModerator: '', loading: true, busy: '', error: '', notice: '', denialReasons: {} }),
    async mounted() {
        const queryToken = this.$route.query.session;
        if (queryToken) {
            this.token = String(queryToken);
            sessionStorage.setItem('101c_mod_session', this.token);
            this.$router.replace({ path: '/admin' });
        } else this.token = sessionStorage.getItem('101c_mod_session') || '';
        if (this.token) await this.refresh(); else this.loading = false;
    },
    methods: {
        async login() { if (!RECORDS_API_URL) { this.error = 'The Cloudflare service has not been connected yet.'; return; } window.location.href = RECORDS_API_URL + '/auth/login'; },
        async refresh() {
            this.loading = true; this.error = '';
            try {
                this.me = await apiRequest('/api/me', { token: this.token });
                const pending = await apiRequest('/api/pending', { token: this.token });
                this.records = pending.records || [];
                if (this.me.owner) { const mods = await apiRequest('/api/moderators', { token: this.token }); this.moderators = mods.moderators || []; }
            } catch (error) { this.error = error.message; this.token = ''; sessionStorage.removeItem('101c_mod_session'); this.me = null; }
            this.loading = false;
        },
        async decide(record, decision) {
            this.busy = record.id; this.error = ''; this.notice = '';
            try {
                await apiRequest('/api/records/' + encodeURIComponent(record.id), { token: this.token, method: 'POST', body: JSON.stringify({ decision, reason: this.denialReasons[record.id] || '' }) });
                this.records = this.records.filter(item => item.id !== record.id);
                this.notice = decision === 'approved' ? 'Record accepted and added to the public leaderboard.' : 'Record denied.';
            } catch (error) { this.error = error.message; }
            this.busy = '';
        },
        async addModerator() {
            this.error = ''; this.notice = '';
            try { await apiRequest('/api/moderators', { token: this.token, method: 'POST', body: JSON.stringify({ username: this.newModerator }) }); this.notice = 'Moderator added.'; this.newModerator = ''; await this.refresh(); }
            catch (error) { this.error = error.message; }
        },
        async removeModerator(username) {
            if (!window.confirm('Remove @' + username + ' as a moderator?')) return;
            try { await apiRequest('/api/moderators/' + encodeURIComponent(username), { token: this.token, method: 'DELETE' }); this.notice = 'Moderator removed.'; await this.refresh(); }
            catch (error) { this.error = error.message; }
        },
        logout() { sessionStorage.removeItem('101c_mod_session'); this.token = ''; this.me = null; this.records = []; this.moderators = []; },
    },
    template: `
      <main class="info-page"><section class="info-content">
        <div class="page-heading"><p class="eyebrow">PRIVATE STAFF AREA</p><h1>Record moderation</h1><p class="intro">Review evidence and decide which records appear on 101 Challenges.</p></div>
        <p v-if="error" class="form-error" role="alert">{{ error }}</p><p v-if="notice" class="form-success" role="status">{{ notice }}</p>
        <div v-if="loading" class="info-panel">Loading moderation dashboard…</div>
        <div v-else-if="!me" class="info-panel"><h2>Moderator sign in</h2><p>Sign in with an authorized GitHub account. Access is checked by the server.</p><button class="info-button" @click="login">Continue with GitHub</button></div>
        <template v-else>
          <div class="info-panel admin-toolbar"><div><h2>Signed in as @{{ me.login }}</h2><p>{{ me.owner ? 'Owner access' : 'Moderator access' }}</p></div><div class="admin-actions"><button class="info-button secondary" @click="refresh">Refresh queue</button><button class="info-button secondary" @click="logout">Sign out</button></div></div>
          <h2>Pending records ({{ records.length }})</h2>
          <div v-if="!records.length" class="info-panel">No records are waiting for review.</div>
          <article v-for="record in records" :key="record.id" class="info-panel moderation-card">
            <div class="moderation-meta"><h3>{{ record.player }} — {{ record.percent }}%</h3><span>{{ record.hz }} FPS · {{ record.mobile ? 'Mobile' : 'PC' }}</span></div>
            <p>Challenge ID: {{ record.level_id }}</p><p>Submitted: {{ new Date(record.submitted_at).toLocaleString() }}</p>
            <a :href="record.evidence_url" target="_blank" rel="noopener noreferrer">Open evidence video</a>
            <label v-if="me.owner || me.login">Denial note (optional)<input v-model="denialReasons[record.id]" maxlength="300" placeholder="Reason for denial"></label>
            <div class="admin-actions"><button class="info-button" :disabled="busy === record.id" @click="decide(record, 'approved')">Accept</button><button class="info-button deny-button" :disabled="busy === record.id" @click="decide(record, 'denied')">Deny</button></div>
          </article>
          <section v-if="me.owner" class="info-panel"><h2>Manage moderators</h2><p>Only @FriskYGMD can add or remove moderators. Enter their exact GitHub username.</p><form class="moderator-add" @submit.prevent="addModerator"><input v-model.trim="newModerator" required maxlength="39" pattern="[A-Za-z0-9-]+" placeholder="GitHub username"><button class="info-button" type="submit">Add moderator</button></form><ul class="moderator-list"><li v-for="mod in moderators" :key="mod.github_username"><span>@{{ mod.github_username }}</span><button class="text-danger" @click="removeModerator(mod.github_username)">Remove</button></li></ul></section>
        </template>
      </section></main>
    `,
};
