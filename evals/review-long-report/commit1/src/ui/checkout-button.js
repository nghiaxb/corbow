export function wireCheckout(button, send) {
  button.addEventListener("click", async () => {
    button.disabled = true;
    try {
      await send();
    } finally {
      button.disabled = false;
    }
  });
}
