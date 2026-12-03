// The critic sees the founder's call and reasons, never the probability,
// and is asked only for the strongest case against — never for a recommendation.

export function buildCriticPrompt(d, frame = null) {
  const c = d.commitment;
  const others = d.options.filter((o) => o !== c.option);
  return [
    'You are a skeptical reviewer for a startup founder.',
    ...(frame ? [frame.lens] : []),
    `Decision: ${d.question}`,
    `Options: ${d.options.join(' | ')}`,
    `The founder has already chosen: "${c.option}".`,
    `Their reasons: ${c.reasons.map((r) => `- ${r}`).join('\n')}`,
    `Write the strongest case against "${c.option}" (and for ${others.map((o) => `"${o}"`).join(', ')}).`,
    'Give 3 to 5 separate challenges, one per line, each starting with "- ".',
    'Each challenge must name a concrete fact the founder could check before the resolve-by date.',
    'Do not recommend an option. Do not give a probability. Do not praise the founder.',
  ].join('\n');
}

export function parseChallenges(text) {
  return String(text || '')
    .split('\n')
    .map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim())
    .filter((l) => l.length >= 8)
    .slice(0, 5);
}
