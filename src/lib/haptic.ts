/**
 * A light haptic tick, where the browser allows one. Android has the Vibration API.
 * iPhone Safari has none, but toggling a native switch control gives a system haptic
 * (iOS 18+), so a hidden one is toggled. Elsewhere this does nothing.
 * Call it from a tap (a click handler): browsers ignore it otherwise.
 */
export function haptic(): void {
  if (typeof document === "undefined") return;
  if (typeof navigator.vibrate === "function") {
    navigator.vibrate(8);
    return;
  }
  const label = document.createElement("label");
  label.ariaHidden = "true";
  label.style.display = "none";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.setAttribute("switch", "");
  label.append(input);
  document.body.append(label);
  label.click();
  label.remove();
}
