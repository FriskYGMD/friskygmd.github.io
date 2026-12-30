import { round, score } from './score.js';

/**
 * Path to directory containing `_list.json` and all levels
 */
const dir = '/data';
const moderationApi = 'https://moderator-approval.lincolnburgess41.workers.dev';

export async function fetchList() {
    const listResult = await fetch(`${dir}/_list.json`);
    try {
        const list = await listResult.json();
        return await Promise.all(
            list.map(async (path, rank) => {
                const levelResult = await fetch(`${dir}/${path}.json`);
                try {
                    const level = await levelResult.json();
                    return [
                        {
                            ...level,
                            path,
                            records: (level.records || []).sort(
                                (a, b) => b.percent - a.percent,
                            ),
                        },
                        null,
                    ];
                } catch {
                    console.error(`Failed to load level #${rank + 1} ${path}.`);
                    return [null, path];
                }
            }),
        );
    } catch {
        console.error('Failed to load list.');
        return null;
    }
}

export async function fetchEditors() {
    try {
        const editorsResults = await fetch(`${dir}/_editors.json`);
        return await editorsResults.json();
    } catch {
        return null;
    }
}

async function fetchApprovedRecords() {
    const response = await fetch(`${moderationApi}/api/approved`);
    if (!response.ok) throw new Error('Approved player records could not be loaded.');
    const data = await response.json();
    return Array.isArray(data.records) ? data.records : [];
}

function mergeApprovedRecords(list, approvedRecords) {
    const levelsById = new Map();
    list.forEach(([level]) => {
        if (level) levelsById.set(String(level.id), level);
    });

    approvedRecords.forEach((record) => {
        const level = levelsById.get(String(record.level_id));
        if (!level || !record.player || !Number.isFinite(Number(record.percent))) return;

        const incoming = {
            user: String(record.player).trim(),
            percent: Number(record.percent),
            link: record.evidence_url,
            hz: Number(record.hz) || 60,
            mobile: !!record.mobile,
        };
        const existingIndex = level.records.findIndex(
            (item) => String(item.user).toLowerCase() === incoming.user.toLowerCase(),
        );

        if (existingIndex === -1) {
            level.records.push(incoming);
        } else if (incoming.percent > Number(level.records[existingIndex].percent)) {
            level.records.splice(existingIndex, 1, incoming);
        }
        level.records.sort((a, b) => Number(b.percent) - Number(a.percent));
    });
}

export async function fetchLeaderboard() {
    const list = await fetchList();
    const errs = [];
    if (!list) return [[], ['challenge list']];

    try {
        const approvedRecords = await fetchApprovedRecords();
        mergeApprovedRecords(list, approvedRecords);
    } catch (error) {
        console.error(error);
        errs.push('approved player records');
    }

    const scoreMap = {};
    list.forEach(([level, err], rank) => {
        if (err || !level) {
            if (err) errs.push(err);
            return;
        }

        // "Open Verification" is a status label, not a player username.
        const verifierName = String(level.verifier || '').trim();
        const verifier = /^open verification$/i.test(verifierName)
            ? ''
            : (Object.keys(scoreMap).find(
                (u) => u.toLowerCase() === verifierName.toLowerCase(),
            ) || verifierName);
        if (verifier) {
            scoreMap[verifier] ??= { verified: [], completed: [], progressed: [] };
            scoreMap[verifier].verified.push({
                rank: rank + 1,
                level: level.name,
                score: score(rank + 1, 100, level.percentToQualify),
                link: level.verification,
            });
        }

        level.records.forEach((record) => {
            const user = Object.keys(scoreMap).find(
                (u) => u.toLowerCase() === String(record.user).toLowerCase(),
            ) || record.user;
            if (!user) return;
            scoreMap[user] ??= { verified: [], completed: [], progressed: [] };
            const { completed, progressed } = scoreMap[user];
            if (Number(record.percent) === 100) {
                completed.push({
                    rank: rank + 1,
                    level: level.name,
                    score: score(rank + 1, 100, level.percentToQualify),
                    link: record.link,
                });
                return;
            }

            progressed.push({
                rank: rank + 1,
                level: level.name,
                percent: Number(record.percent),
                score: score(rank + 1, Number(record.percent), level.percentToQualify),
                link: record.link,
            });
        });
    });

    const res = Object.entries(scoreMap).map(([user, scores]) => {
        const { verified, completed, progressed } = scores;
        const total = [verified, completed, progressed]
            .flat()
            .reduce((prev, cur) => prev + cur.score, 0);

        return {
            user,
            total: round(total),
            completions: verified.length + completed.length,
            ...scores,
        };
    });

    return [res.sort((a, b) => b.total - a.total), errs];
}
