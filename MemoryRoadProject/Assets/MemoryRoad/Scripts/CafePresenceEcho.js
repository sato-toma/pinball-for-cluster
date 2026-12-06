const echoRing = $.subNode("Cafe Presence Echo");
let remainingSeconds = 0;
const echoDurationSeconds = 5;
const nearbyRadius = 5;

$.onStart(() => {
  echoRing.setEnabled(false);
});

$.onInteract((interactingPlayer) => {
  const center = $.getPosition();
  const anotherVisitorIsNearby = $.getPlayersNear(center, nearbyRadius)
    .some((visitor) => visitor.id !== interactingPlayer.id);

  if (!anotherVisitorIsNearby) {
    echoRing.setEnabled(false);
    remainingSeconds = 0;
    return;
  }

  echoRing.setEnabled(true);
  remainingSeconds = echoDurationSeconds;
});

$.onUpdate((deltaTime) => {
  if (remainingSeconds <= 0) return;

  remainingSeconds = Math.max(0, remainingSeconds - deltaTime);
  if (remainingSeconds === 0) {
    echoRing.setEnabled(false);
  }
});
