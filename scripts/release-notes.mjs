const REPOSITORY = 'https://github.com/Codex-Memoria/scorify';

/** @typedef {'breaking' | 'feature' | 'fix' | 'internal'} Change - what a pull request changes for the people who play */
/** @typedef {{ readonly number: number, readonly title: string, readonly change: Change }} PullRequest */

/** @type {readonly { readonly change: Change, readonly heading: string }[]} */
const SECTIONS = [
  { change: 'breaking', heading: '⚠️ À savoir avant de mettre à jour' },
  { change: 'feature', heading: '✨ Nouveautés' },
  { change: 'fix', heading: '🐛 Corrections' },
];

/**
 * @param {readonly PullRequest[]} pullRequests - the pull requests to list
 * @returns {string} one line each, whose number GitHub turns into a link
 */
const list = (pullRequests) => pullRequests.map(({ title, number }) => `- ${title} (#${number})`).join('\n');

/**
 * The page GitHub shows for a version: what changes for the people who play, the rest folded (decision 0050).
 * @param {object} release - the version
 * @param {string} release.tag - its tag, from which the page takes its picture
 * @param {boolean} release.candidate - whether it is only for the testers
 * @param {readonly PullRequest[]} release.pullRequests - what it brings, in display order
 * @returns {string} the page, in Markdown
 */
export function releaseNotes({ tag, candidate, pullRequests }) {
  const having = (/** @type {Change} */ change) => pullRequests.filter((pullRequest) => pullRequest.change === change);
  const internal = having('internal');

  return [
    `<p align="center"><img src="https://raw.githubusercontent.com/Codex-Memoria/scorify/${tag}/assets/images/icon.png" width="120" alt=""></p>`,
    '<h1 align="center">Vous jouez. Scorify compte.</h1>',
    ...SECTIONS.map(({ change, heading }) => ({ heading, entries: having(change) }))
      .filter(({ entries }) => entries.length > 0)
      .map(({ heading, entries }) => `## ${heading}\n\n${list(entries)}`),
    ...(internal.length > 0 ? [`<details>\n<summary>Sous le capot (${internal.length})</summary>\n\n${list(internal)}\n\n</details>`] : []),
    ...(candidate
      ? [`🧪 **C'est une pré-version**, pour trouver ce qui cloche avant la sortie. Une idée, un bug ? [Dites-le-nous](${REPOSITORY}/issues).`]
      : []),
    `[Tous les commits](${REPOSITORY}/commits/${tag})`,
  ].join('\n\n');
}
