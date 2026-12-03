// Offline critic: deterministic checklist of classic decision failure modes
// (base rates, reversibility, disconfirming evidence, opportunity cost, premortem).
// Cost 0, no network. Used when no free-tier key is configured or all providers fail.

export const offlineCritic = {
  name: 'offline',
  async critique(d) {
    const pick = d.commitment.option;
    const alt = d.options.filter((o) => o !== pick).join(' / ');
    const reason = d.commitment.reasons[0];
    return [
      `Premortem: it is ${d.resolveBy} and "${pick}" turned out wrong. What is the most likely single reason?`,
      `Base rate: how often has "${pick}" worked for teams like yours before? Name one number you could look up today.`,
      `Disconfirming evidence: what would you expect to see this week if "${reason}" were false? Have you looked for it before committing to "${pick}"?`,
      `Opportunity cost: what does choosing "${pick}" stop you from doing that "${alt}" would allow?`,
      `Reversibility: if "${pick}" is wrong, how many days and how much money does it take to undo?`,
    ];
  },
};
