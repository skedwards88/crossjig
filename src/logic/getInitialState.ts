import type {DisplayState} from "../components/App";

export function getInitialState(
  savedDisplay: DisplayState | undefined,
  hasVisitedEver: boolean,
  hasSeenWhatsNew: boolean,
  isCustom: boolean | undefined,
): DisplayState {
  if (!hasVisitedEver) {
    return "rules";
  }

  if (!hasSeenWhatsNew) {
    return "whatsNew";
  }

  if (isCustom) {
    return "game";
  }

  if (savedDisplay === "game" || savedDisplay === "daily") {
    return savedDisplay;
  }

  return "game";
}
