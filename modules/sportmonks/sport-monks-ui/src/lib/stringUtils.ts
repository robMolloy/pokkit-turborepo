type HomeAwayScoreTemplate = `${string}{home}${string}{away}${string}`;

/** Fills `{home}` and `{away}` in a template such as `` `{home} - {away}` ``. */
export const formatHomeAwayScore = (
  homeScore: number,
  awayScore: number,
  template: HomeAwayScoreTemplate,
) =>
  template.replace("{home}", String(homeScore)).replace("{away}", String(awayScore));

export const getInitialsFromString = (str: string) =>
  str
    .split(" ")
    .map((x) => x[0])
    .filter((x) => x)
    .join("")
    .slice(0, 3)
    .toUpperCase();
