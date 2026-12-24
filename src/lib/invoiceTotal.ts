export function calculateInvoiceTotal(
  lineItems: { quantity: number; unitPrice: number }[] = []
): number {
  return lineItems.reduce((sum, li) => sum + li.quantity * li.unitPrice, 0);
}
