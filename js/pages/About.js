import { fetchList } from "../content.js";
import { score } from "../score.js";

export default {
    data: () => ({ challenges: [], loading: true }),
    computed: {
        totalPoints() {
            return this.challenges.reduce((total, level, index) => {
                if (!level) return total;
                return total + score(index + 1, 100, level.percentToQualify);
            }, 0);
        },
        topChallenge() {
            return this.challenges[0] || null;
        },
    },
    async mounted() {
        const result = await fetchList();
        this.challenges = (result || [])
            .filter(([level]) => level)
            .map(([level]) => level);
        this.loading = false;
    },
    template: `
        <main class="info-page">
            <section class="info-content">
                <div class="info-hero">
                    <p class="eyebrow">GEOMETRY DASH COMMUNITY LIST</p>
                    <h1>101 Challenges</h1>
                    <p class="intro">A place to discover, complete, and keep track of Geometry Dash challenges.</p>
                    <div class="info-actions">
                        <router-link class="info-button" to="/">Explore the list</router-link>
                        <router-link class="info-button secondary" to="/rules">Read the rules</router-link>
                    </div>
                </div>
                <h2>List at a glance</h2>
                <p v-if="loading">Loading list statistics…</p>
                <div v-else class="stat-grid">
                    <article class="stat-card"><span class="stat-number">{{ challenges.length }}</span><span>Listed challenges</span></article>
                    <article class="stat-card"><span class="stat-number">{{ totalPoints }}</span><span>Available completion points</span></article>
                    <article class="stat-card"><span class="stat-number">{{ topChallenge ? topChallenge.name : '—' }}</span><span>Current #1 challenge</span></article>
                </div>
                <div class="info-panel">
                    <h2>Getting started</h2>
                    <p>Choose a challenge from the List page to see its creator, verifier, video, level ID, points, and records.</p>
                    <p>The list currently has {{ challenges.length }} {{ challenges.length === 1 ? 'challenge' : 'challenges' }}. It will grow as entries are reviewed and added.</p>
                </div>
                <div class="info-card-grid">
                    <router-link to="/" class="feature-card"><span class="feature-icon">01</span><h3>Browse challenges</h3><p>See the current ranked list and open each challenge's details.</p></router-link>
                    <router-link to="/rules" class="feature-card"><span class="feature-icon">02</span><h3>Understand the rules</h3><p>Check the basic expectations for valid progress and records.</p></router-link>
                    <router-link to="/submit" class="feature-card"><span class="feature-icon">03</span><h3>Suggest a challenge</h3><p>See what information to prepare when suggesting a level.</p></router-link>
                </div>
            </section>
        </main>
    `,
};
