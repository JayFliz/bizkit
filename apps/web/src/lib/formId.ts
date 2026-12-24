/** Read an optional record id from a form; blank means no record. */
export function getFormId(formData: FormData, name: string): number | undefined {
  const value = formData.get(name);
  return value ? Number(value) : undefined;
}
