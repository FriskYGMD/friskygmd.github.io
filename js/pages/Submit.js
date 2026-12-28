export default {
    template: `
        <main class="info-page">
            <section class="info-content">
                <div class="page-heading"><p class="eyebrow">HELP THE LIST GROW</p><h1>Submit a challenge</h1><p class="intro">Have a Geometry Dash challenge that belongs on 101 Challenges? Prepare the details below so it can be reviewed.</p></div>
                <div class="info-card-grid">
                    <article class="feature-card"><span class="feature-icon">01</span><h3>Level details</h3><p>Include the exact level name, Geometry Dash level ID, creator, and publisher if known.</p></article>
                    <article class="feature-card"><span class="feature-icon">02</span><h3>Verification</h3><p>Provide a clear verification video link and the verifier's username.</p></article>
                    <article class="feature-card"><span class="feature-icon">03</span><h3>Difficulty context</h3><p>Explain why the level belongs on this challenge list and include any relevant context.</p></article>
                </div>
                <div class="info-panel">
                    <h2>Submission checklist</h2>
                    <ul class="guideline-list">
                        <li>Level name and numeric level ID</li>
                        <li>Creator and verifier names</li>
                        <li>Verification video URL</li>
                        <li>Any required copy password or special notes</li>
                        <li>Evidence links for records, including player name and percentage</li>
                    </ul>
                </div>
                <div class="notice-panel"><strong>Submissions are reviewed manually.</strong> There is not a connected submission form yet. Please contact the list owner for the current submission method rather than sending private account information.</div>
                <router-link class="info-button secondary" to="/rules">Read the rules first</router-link>
            </section>
        </main>
    `,
};
