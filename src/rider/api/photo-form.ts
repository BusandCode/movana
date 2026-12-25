/** A form holding one photo from the phone. React Native reads the file from its uri while sending. */
export function photoForm(field: string, uri: string, values: Record<string, string> = {}): FormData {
  const form = new FormData();
  for (const [name, value] of Object.entries(values)) form.append(name, value);
  // The shared types only know the browser's Blob; React Native takes this object instead.
  const photo = { uri, name: "photo.jpg", type: "image/jpeg" };
  form.append(field, photo as unknown as Blob);
  return form;
}

export const formHeaders = { headers: { "Content-Type": "multipart/form-data" }, timeout: 90_000 };
