import { fetchLeaderboard } from '../content.js?v=20261230-2';
import { localize } from '../util.js';

import Spinner from '../components/Spinner.js';

export default {
    components: { Spinner },
    data: () => ({
        leaderboard: [],
        loading: true,
        selected: 0,
        tab: 'points',
        search: '',
        err: [],
    }),
    template: `
        <main v-if="loading">
            <Spinner></Spinner>
        </main>
        <main v-else class="page-leaderboard-container">
            <div class="page-leaderboard">
                <div class="error-container">
                    <p class="error" v-if="err.length > 0">
                        Leaderboard may be incomplete. Could not load: {{ err.join(', ') }}.
                    </p>
                </div>

                <section class="board-container">
                    <div class="leaderboard-heading">
                        <p class="eyebrow">101 CHALLENGES</p>
                        <h1>Leaderboard</h1>
                        <p class="leaderboard-intro">See who's climbing the challenge list.</p>
                    </div>

                    <div class="leaderboard-tabs" role="tablist" aria-label="Leaderboard type">
                        <button role="tab" :aria-selected="tab === 'points'" :class="{ active: tab === 'points' }" @click="changeTab('points')">🏆 Points</button>
                        <button role="tab" :aria-selected="tab === 'completions'" :class="{ active: tab === 'completions' }" @click="changeTab('completions')">🎯 Completions</button>
                    </div>

                    <label class="leaderboard-search-label" for="leaderboard-search">Find a player</label>
                    <input id="leaderboard-search" class="leaderboard-search" v-model.trim="search" type="search" placeholder="Search usernames...">

                    <p class="leaderboard-count">{{ filteredLeaderboard.length }} players</p>
                    <div class="board-scroll">
                        <table class="board">
                            <tbody>
                                <tr v-for="(ientry, i) in filteredLeaderboard" :key="ientry.user">
                                    <td class="rank"><p class="type-label-lg">#{{ ientry.rank }}</p></td>
                                    <td class="total">
                                        <p class="type-label-lg" v-if="tab === 'points'">{{ localize(ientry.total) }}</p>
                                        <p class="type-label-lg" v-else>{{ ientry.completions }}</p>
                                        <span class="metric-label">{{ tab === 'points' ? 'points' : 'wins' }}</span>
                                    </td>
                                    <td class="user" :class="{ active: selectedPlayer?.user === ientry.user }">
                                        <button @click="selectPlayer(ientry)">
                                            <span class="type-label-lg">{{ ientry.user }}</span>
                                        </button>
                                    </td>
                                </tr>
                                <tr v-if="filteredLeaderboard.length === 0">
                                    <td colspan="3" class="empty-state">No players match that search.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </section>

                <section class="player-container">
                    <div class="player" v-if="selectedPlayer">
                        <p class="eyebrow">PLAYER PROFILE</p>
                        <h1>#{{ selectedPlayer.rank }} {{ selectedPlayer.user }}</h1>
                        <div class="player-stats">
                            <div><strong>{{ localize(selectedPlayer.total) }}</strong><span>Total points</span></div>
                            <div><strong>{{ selectedPlayer.completions }}</strong><span>Completions</span></div>
                        </div>

                        <h2 v-if="selectedPlayer.verified.length > 0">Verified ({{ selectedPlayer.verified.length }})</h2>
                        <table class="table" v-if="selectedPlayer.verified.length > 0">
                            <tbody><tr v-for="score in selectedPlayer.verified" :key="'v-' + score.rank">
                                <td class="rank"><p>#{{ score.rank }}</p></td>
                                <td class="level"><a class="type-label-lg" target="_blank" rel="noopener" :href="score.link">{{ score.level }}</a></td>
                                <td class="score"><p>+{{ localize(score.score) }}</p></td>
                            </tr></tbody>
                        </table>

                        <h2 v-if="selectedPlayer.completed.length > 0">Completed ({{ selectedPlayer.completed.length }})</h2>
                        <table class="table" v-if="selectedPlayer.completed.length > 0">
                            <tbody><tr v-for="score in selectedPlayer.completed" :key="'c-' + score.rank">
                                <td class="rank"><p>#{{ score.rank }}</p></td>
                                <td class="level"><a class="type-label-lg" target="_blank" rel="noopener" :href="score.link">{{ score.level }}</a></td>
                                <td class="score"><p>+{{ localize(score.score) }}</p></td>
                            </tr></tbody>
                        </table>

                        <h2 v-if="selectedPlayer.progressed.length > 0">Progressed ({{ selectedPlayer.progressed.length }})</h2>
                        <table class="table" v-if="selectedPlayer.progressed.length > 0">
                            <tbody><tr v-for="score in selectedPlayer.progressed" :key="'p-' + score.rank">
                                <td class="rank"><p>#{{ score.rank }}</p></td>
                                <td class="level"><a class="type-label-lg" target="_blank" rel="noopener" :href="score.link">{{ score.percent }}% {{ score.level }}</a></td>
                                <td class="score"><p>+{{ localize(score.score) }}</p></td>
                            </tr></tbody>
                        </table>
                    </div>
                    <div v-else class="player empty-player">
                        <h2>Select a player</h2>
                        <p>Choose someone from the leaderboard to see their challenge records.</p>
                    </div>
                </section>
            </div>
        </main>
    `,
    computed: {
        rankedLeaderboard() {
            const sorted = this.tab === 'points'
                ? [...this.leaderboard].sort((a, b) => b.total - a.total || a.user.localeCompare(b.user))
                : [...this.leaderboard].sort((a, b) => b.completions - a.completions || b.total - a.total || a.user.localeCompare(b.user));
            return sorted.map((entry, index) => ({ ...entry, rank: index + 1 }));
        },
        filteredLeaderboard() {
            const query = this.search.toLowerCase();
            return this.rankedLeaderboard.filter((entry) => entry.user.toLowerCase().includes(query));
        },
        selectedPlayer() {
            if (!this.filteredLeaderboard.length) return null;
            return this.filteredLeaderboard.find((entry) => entry.user === this.selected) || this.filteredLeaderboard[0];
        },
    },
    watch: {
        search() { this.selected = ''; },
    },
    async mounted() {
        const [leaderboard, err] = await fetchLeaderboard();
        this.leaderboard = leaderboard;
        this.err = err;
        this.loading = false;
        if (leaderboard.length) this.selected = leaderboard[0].user;
    },
    methods: {
        localize,
        changeTab(tab) {
            this.tab = tab;
            this.selected = '';
        },
        selectPlayer(player) {
            this.selected = player.user;
        },
    },
};
