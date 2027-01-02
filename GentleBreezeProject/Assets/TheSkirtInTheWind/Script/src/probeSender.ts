export function sendProbe(sendTransform: boolean, sendDamage: boolean): void {
  const receiver = $.worldItemReference("receiver");
  if (!receiver.exists()) {
    $.log("Probe receiver is unavailable.");
    return;
  }

  if (sendTransform) {
    receiver.send("item-transform/v1", {
      position: $.getPosition(),
      rotation: $.getRotation(),
    });
    $.log("Sent item-transform/v1.");
  }
  if (sendDamage) {
    receiver.send("damage", 1);
    $.log("Sent damage: 1.");
  }
}
