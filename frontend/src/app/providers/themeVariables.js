import { themes } from "../../theme/colors.js";

export function getThemeVariables(theme) {
  const variables = {};

  for (const [name, value] of Object.entries(themes[theme])) {
    const hex = value.trim().slice(1);
    const red = parseInt(hex.slice(0, 2), 16);
    const green = parseInt(hex.slice(2, 4), 16);
    const blue = parseInt(hex.slice(4, 6), 16);

    variables[`--${name}`] = value.trim();
    variables[`--${name}-rgb`] = `${red} ${green} ${blue}`;
  }

  return variables;
}
