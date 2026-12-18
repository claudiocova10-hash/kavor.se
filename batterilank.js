// Preserve shared links from the original 12 V guide, including in-page navigation.
function followBatteryLink() {
  if (location.hash === '#batteriguide') location.replace('batteriguide-husbil-husvagn.html#batteriguide');
}
window.addEventListener('hashchange', followBatteryLink);
followBatteryLink();
