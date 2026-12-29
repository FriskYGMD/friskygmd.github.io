const API = 'https://moderator-approval.lincolnburgess41.workers.dev';

export default {
    data: () => ({ token: '', player: null, loading: true, error: '', message: '' }),
    async mounted() {
        const query = window.location.hash.split('?')[1] || '';
        const params = new URLSearchParams(query);
        const incoming = params.get('player_session');
        if (incoming) {
            localStorage.setItem('101c_player_session', incoming);
            window.history.replaceState(null, '', window.location.pathname + window.location.search + '#/profile');
        }
        this.token = localStorage.getItem('101c_player_session') || '';
        if (this.token) await this.loadProfile();
        this.loading = false;
    },
    methods: {
        signIn() {
            window.location.href = API + '/player/auth/google';
        },
        signInGithub() {
            window.location.href = API + '/player/auth/github';
        },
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
            if (!response.ok) throw new Error(data.error || 'The player account service returned an error.');
            return data;
        },
        async loadProfile() {
            this.error = '';
            try {
                const data = await this.api('/player/api/me');
                this.player = data.player;
            } catch (error) {
                this.error = error.message;
                if (/expired|sign in/i.test(error.message)) {
                    localStorage.removeItem('101c_player_session');
                    this.token = '';
                }
            }
        },
        async logout() {
            try { if (this.token) await this.api('/player/api/logout', { method: 'POST' }); } catch (_) {}
            localStorage.removeItem('101c_player_session');
            this.token = '';
            this.player = null;
            this.message = 'You have been signed out.';
            this.error = '';
        },
    },
    template: `
        <main class="info-page">
            <section class="info-content">
                <div class="page-heading">
                    <p class="eyebrow">101 CHALLENGES PLAYER ACCOUNT</p>
                    <h1>Player profile</h1>
                    <p class="intro">Sign in to create your player identity and keep your challenge-list activity together.</p>
                </div>
                <p v-if="message" class="notice-panel">{{ message }}</p>
                <p v-if="error" class="notice-panel">{{ error }}</p>
                <div v-if="loading" class="info-panel">Loading your player account…</div>
                <div v-else-if="player" class="info-panel">
                    <img v-if="player.avatar_url" :src="player.avatar_url" alt="Profile picture" style="width:88px;height:88px;border-radius:50%;object-fit:cover;">
                    <h2>{{ player.display_name }}</h2>
                    <p>Player username: <strong>@{{ player.username }}</strong></p>
                    <p>Member since {{ new Date(player.created_at).toLocaleDateString() }}</p>
                    <button class="info-button secondary" @click="loadProfile">Refresh profile</button>
                    <button class="info-button secondary" @click="logout">Sign out</button>
                </div>
                <div v-else class="info-panel">
                    <h2>Sign in to 101 Challenges</h2>
                    <p>Use Google or GitHub to create a regular player account. This is separate from staff and moderator access. Signing in here never grants moderation permissions.</p>
                    <button class="info-button" @click="signIn">Continue with Google</button>
                    <button class="info-button secondary" @click="signInGithub">Continue with GitHub</button>
                </div>
            </section>
        </main>
    `,
};
