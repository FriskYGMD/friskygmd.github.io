export default {
    template: `
        <main class="info-page">
            <section class="info-content">
                <div class="page-heading"><p class="eyebrow">101 CHALLENGES</p><h1>Rules & guidelines</h1><p class="intro">These are the basic guidelines for keeping challenge entries and submitted records clear and fair.</p></div>
                <div class="info-panel">
                    <h2>Playing fairly</h2>
                    <ul class="guideline-list">
                        <li>Play the original, unmodified Geometry Dash level.</li>
                        <li>Do not use hacks or tools that alter gameplay to obtain a record.</li>
                        <li>Do not use secret routes or unintended bug routes as a shortcut.</li>
                        <li>Make sure the level ID matches the entry on this website.</li>
                    </ul>
                </div>
                <div class="info-panel">
                    <h2>Proof and records</h2>
                    <ul class="guideline-list">
                        <li>Provide clear video evidence of the completion or progress being submitted.</li>
                        <li>The footage should make the player, level, and achieved percentage understandable.</li>
                        <li>Include the player's username and a link to the evidence.</li>
                        <li>Records may be reviewed before they are added to the list.</li>
                    </ul>
                </div>
                <div class="notice-panel"><strong>Important:</strong> These are the site's starter guidelines. The list owner may clarify or update requirements as the project grows. A submission is not automatically accepted just because it is sent in.</div>
                <router-link class="info-button" to="/submit">What to include in a submission</router-link>
            </section>
        </main>
    `,
};
