const API = 'https://moderator-approval.lincolnburgess41.workers.dev';

export default {
    data: () => ({
        token: '',
        me: null,
        records: [],
        moderators: [],
        username: '',
        loading: true,
        busy: false,
        message: '',
        error: '',
        unauthorized: false,
    }),
    async mounted() {
        const query = window.location.hash.split('?')[1] || '';
        const params = new URLSearchParams(query);
        const incoming = params.get('session');
        if (incoming) {
            sessionStorage.setItem('101c_mod_session', incoming);
            window.history.replaceState(null, '', window.location.pathname + window.location.search + '#/admin');
        }
        this.token = sessionStorage.getItem('101c_mod_session') || '';
        if (this.token) await this.loadDashboard();
        this.loading = false;
    },
    methods: {
        async api(path, options = {}) {
            const response = await fetch(API + path, {
                ...options,
                headers: {
                    'Content-Type': 'application/json',
                    ...(this.token ? { Authorization: 'Bearer ' + this.token } : {}),
                    ...(options.headers || {}),
                },
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(data.error || 'The moderation service returned an error.');
            return data;
        },
        login() {
            this.unauthorized = false;
            window.location.href = API + '/auth/login';
        },
        logout() {
            sessionStorage.removeItem('101c_mod_session');
            this.token = '';
            this.me = null;
            this.records = [];
            this.moderators = [];
            this.message = 'You have been signed out.';
            this.error = '';
        },
        async loadDashboard() {
            this.error = '';
            try {
                this.me = await this.api('/api/me');
                const [pending] = await Promise.all([
                    this.api('/api/pending'),
                    this.me.owner ? this.loadModerators() : Promise.resolve(),
                ]);
                this.records = pending.records || [];
            } catch (error) {
                const denied = /authori[sz]ed|forbidden|access denied|not allowed/i.test(error.message);
                if (denied) {
                    sessionStorage.removeItem('101c_mod_session');
                    this.token = '';
                    this.me = null;
                    this.records = [];
                    this.moderators = [];
                    this.unauthorized = true;
                    this.error = '';
                } else {
                    this.error = error.message;
                }
            }
        },
        async loadModerators() {
            const data = await this.api('/api/moderators');
            this.moderators = data.moderators || [];
        },
        async decide(record, decision) {
            let reason = '';
            if (decision === 'denied') {
                reason = window.prompt('Why is this record being rejected? Please give the player a clear reason (up to 300 characters).', '') || '';
                reason = reason.trim();
                if (!reason) {
                    this.error = 'A rejection reason is required. The record was not rejected.';
                    return;
                }
            }
            this.busy = true;
            this.error = '';
            this.message = '';
            try {
                await this.api('/api/records/' + encodeURIComponent(record.id), {
                    method: 'POST',
                    body: JSON.stringify({ decision, reason }),
                });
                this.records = this.records.filter(item => item.id !== record.id);
                this.message = 'Record ' + decision + '.';
            } catch (error) { this.error = error.message; }
            this.busy = false;
        },
        async addModerator() {
            const username = this.username.trim();
            if (!username) return;
            this.busy = true;
            this.error = '';
            this.message = '';
            try {
                await this.api('/api/moderators', {
                    method: 'POST',
                    body: JSON.stringify({ username }),
                });
                this.username = '';
                await this.loadModerators();
                this.message = 'Moderator authorized.';
            } catch (error) { this.error = error.message; }
            this.busy = false;
        },
        async removeModerator(username) {
            if (!window.confirm('Remove moderator access for @' + username + '?')) return;
            this.busy = true;
            this.error = '';
            try {
                await this.api('/api/moderators/' + encodeURIComponent(username), { method: 'DELETE' });
                await this.loadModerators();
                this.message = 'Moderator access removed.';
            } catch (error) { this.error = error.message; }
            this.busy = false;
        },
    },
    template: `
        <main class="info-page">
            <section class="info-content">
                <div class="page-heading">
                    <p class="eyebrow">101 CHALLENGES STAFF</p>
                    <h1>Moderator panel</h1>
                    <p class="intro">Sign in with GitHub to review submitted records.</p>
                </div>
                <p v-if="message" class="notice-panel">{{ message }}</p>
                <p v-if="error" class="notice-panel">{{ error }}</p>
                <div v-if="loading" class="info-panel">Loading moderator panel…</div>
                <div v-else-if="unauthorized" class="info-panel">
                    <h2>Cannot log in to the mod panel</h2>
                    <p>This GitHub account has not been authorized to access 101 Challenges moderation.</p>
                    <p>Ask the site owner to add your exact GitHub username to the authorized moderators list. If you have another authorized account, sign in with that account instead.</p>
                    <button class="info-button" @click="login">Try another GitHub account</button>
                </div>
                <div v-else-if="!token" class="info-panel">
                    <h2>Staff sign-in</h2>
                    <p>Only GitHub accounts authorized by the site owner can enter the moderator panel. Your owner account cannot be removed or replaced by moderators.</p>
                    <button class="info-button" @click="login">Continue with GitHub</button>
                </div>
                <div v-else-if="me">
                    <div class="info-panel">
                        <h2>Signed in as @{{ me.login }}</h2>
                        <p>{{ me.owner ? 'Site owner — full moderator management access.' : 'Authorized moderator.' }}</p>
                        <button class="info-button secondary" @click="logout">Sign out</button>
                        <button class="info-button secondary" @click="loadDashboard">Refresh</button>
                    </div>
                    <div class="info-panel">
                        <h2>Pending records ({{ records.length }})</h2>
                        <p v-if="!records.length">No records are waiting for review.</p>
                        <article v-for="record in records" :key="record.id" class="feature-card" style="margin: 14px 0;">
                            <h3>{{ record.player }} — {{ record.percent }}%</h3>
                            <p>Level ID: {{ record.level_id }} · {{ record.hz }} FPS · {{ record.mobile ? 'Mobile' : 'PC' }}</p>
                            <p><a :href="record.evidence_url" target="_blank" rel="noopener">Open evidence</a></p>
                            <button class="info-button" :disabled="busy" @click="decide(record, 'approved')">Approve</button>
                            <button class="info-button secondary" :disabled="busy" @click="decide(record, 'denied')">Reject</button>
                        </article>
                    </div>
                    <div v-if="me.owner" class="info-panel">
                        <h2>Authorize moderators</h2>
                        <p>Enter an exact GitHub username. Only accounts on this list can moderate.</p>
                        <form @submit.prevent="addModerator">
                            <input v-model="username" autocomplete="off" placeholder="GitHub username" maxlength="39" />
                            <button class="info-button" type="submit" :disabled="busy || !username.trim()">Authorize account</button>
                        </form>
                        <h3>Authorized accounts ({{ moderators.length }})</h3>
                        <p v-if="!moderators.length">No additional moderators yet.</p>
                        <ul>
                            <li v-for="mod in moderators" :key="mod.github_username">
                                @{{ mod.github_username }}
                                <button class="info-button secondary" :disabled="busy" @click="removeModerator(mod.github_username)">Remove</button>
                            </li>
                        </ul>
                    </div>
                </div>
            </section>
        </main>
    `,
};
