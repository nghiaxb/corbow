export function wireCheckout(button, send) {
  button.addEventListener("click", async () => {
    await send();
  });
}
