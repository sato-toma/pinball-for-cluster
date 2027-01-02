import { sendProbe } from "./probeSender";

$.onInteract(() => {
  sendProbe(true, false);
});
