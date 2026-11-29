const launchVelocity = 14;
const playMoveSpeedRate = 0.25;
const playJumpSpeedRate = 0.25;
const returnBelowY = -3;
const checkInterval = 0.25;
const defaultGravity = -9.81;

const activePlayers = new Map<string, PlayerHandle>();
let elapsedSinceCheck = 0;

function restorePlayerControls(player: PlayerHandle) {
  player.setMoveSpeedRate(1);
  player.setJumpSpeedRate(1);
  player.setGravity(defaultGravity);
}

$.onInteract((player) => {
  if (!player.exists() || activePlayers.has(player.id)) {
    return;
  }

  player.setMoveSpeedRate(playMoveSpeedRate);
  player.setJumpSpeedRate(playJumpSpeedRate);
  player.setGravity(defaultGravity);
  player.addVelocity(new Vector3(0, launchVelocity, 0));
  activePlayers.set(player.id, player);
  $.log(`Prototype launch started for player ${player.id}.`);
});

$.onUpdate((deltaTime) => {
  elapsedSinceCheck += deltaTime;
  if (elapsedSinceCheck < checkInterval) {
    return;
  }
  elapsedSinceCheck = 0;

  for (const [playerId, player] of activePlayers) {
    if (!player.exists()) {
      activePlayers.delete(playerId);
      continue;
    }

    const position = player.getPosition();
    if (!position || position.y > returnBelowY) {
      continue;
    }

    restorePlayerControls(player);
    activePlayers.delete(playerId);
    $.log(`Prototype controls restored for player ${playerId}.`);
  }
});
