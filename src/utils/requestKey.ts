/**
 * A random id (UUID version 4) that marks one request. It only has to be
 * different each time; it isn't a secret, so Math.random is enough.
 */
export function newRequestKey(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (letter) => {
    const digit = Math.floor(Math.random() * 16);
    return (letter === "x" ? digit : (digit % 4) + 8).toString(16);
  });
}
