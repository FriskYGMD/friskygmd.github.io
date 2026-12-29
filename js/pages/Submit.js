const API = 'https://moderator-approval.lincolnburgess41.workers.dev';

export default {
    data: () => ({
        player: '',
        levelId: '',
        percent: '',
        hz: 60,
        mobile: false,
        evidence: '',
        submitting: false,
        message: '',
        error: '',
    }),
    methods: {
        async submitRecord() {
            this.message = '';
            this.error = '';

            const payload = {
                player: this.player.trim(),
                levelId: this.levelId.trim(),
                percent: Number(this.percent),
                hz: Number(this.hz),
                mobile: this.mobile,
                evidence: this.evidence.trim(),
            };

            if (!payload.player || !payload.levelId || !payload.percent || !payload.evidence) {
                this.error = 'Please complete every required field.';
                return;
            }

            this.submitting = true;
            try {
                const response = await fetch(API + '/api/records', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                });
                const data = await response.json().catch(() => ({}));
                if (!response.ok) {
                    throw new Error(data.error || 'The submission could not be sent. Please try again.');
                }

                this.message = data.message || 'Your record was submitted for moderator review.';
                this.player = '';
                this.levelId = '';
                this.percent = '';
                this.hz = 60;
                this.mobile = false;
                this.evidence = '';
            } catch (error) {
                this.error = error.message || 'Could not connect to the submission service. Please try again.';
            } finally {
                this.submitting = false;
            }
        },
    },
    template: `
        <main class="info-page">
            <section class="info-content">
                <div class="page-heading">
                    <p class="eyebrow">HELP THE LIST GROW</p>
                    <h1>Submit a record</h1>
                    <p class="intro">Send your Geometry Dash progress to the 101 Challenges moderators for review.</p>
                </div>

                <div class="info-panel">
                    <h2>Record submission</h2>
                    <p>Complete the form below. Your submission will appear in the staff moderation queue and will not be added to the public list until approved.</p>

                    <form @submit.prevent="submitRecord">
                        <label class="type-label-lg" for="record-player">Player username</label>
                        <input id="record-player" v-model.trim="player" type="text" maxlength="40" autocomplete="nickname" placeholder="Your in-game username" required>

                        <label class="type-label-lg" for="record-level">Geometry Dash level ID</label>
                        <input id="record-level" v-model.trim="levelId" type="text" inputmode="numeric" pattern="[0-9]{1,12}" maxlength="12" placeholder="Numeric level ID" required>

                        <label class="type-label-lg" for="record-percent">Progress percentage</label>
                        <input id="record-percent" v-model.number="percent" type="number" min="1" max="100" step="1" placeholder="1–100" required>

                        <label class="type-label-lg" for="record-fps">FPS</label>
                        <select id="record-fps" v-model.number="hz">
                            <option :value="60">60 FPS</option>
                            <option :value="120">120 FPS</option>
                            <option :value="144">144 FPS</option>
                            <option :value="165">165 FPS</option>
                            <option :value="240">240 FPS</option>
                            <option :value="360">360 FPS</option>
                        </select>

                        <label class="type-label-lg">
                            <input v-model="mobile" type="checkbox">
                            Played on mobile
                        </label>

                        <label class="type-label-lg" for="record-evidence">Evidence video URL</label>
                        <input id="record-evidence" v-model.trim="evidence" type="url" placeholder="https://youtu.be/..." required>
                        <p class="type-label-md">Accepted evidence hosts: YouTube, youtu.be, Streamable, and Google Drive. Use an HTTPS link.</p>

                        <p v-if="error" class="notice-panel" role="alert">{{ error }}</p>
                        <p v-if="message" class="notice-panel" role="status">{{ message }}</p>

                        <button class="info-button" type="submit" :disabled="submitting">
                            {{ submitting ? 'Submitting…' : 'Submit record for review' }}
                        </button>
                    </form>
                </div>

                <div class="notice-panel">
                    <strong>What happens next?</strong>
                    A moderator will review your evidence. You will see your submission in the staff queue only after it has been sent successfully. Do not submit passwords or private account information.
                </div>

                <div class="info-panel">
                    <h2>Suggesting a new challenge</h2>
                    <p>New challenge suggestions are not connected to the moderation queue yet. This form is for player records on existing levels.</p>
                </div>
                <router-link class="info-button secondary" to="/rules">Read the rules first</router-link>
            </section>
        </main>
    `,
};
