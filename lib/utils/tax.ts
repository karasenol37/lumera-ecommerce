export const KDV_RATE = 20;
export const KDV_LABEL = "+KDV";

export function calculateKdv(
  netAmount: number,
  rate: number = KDV_RATE
): number {
  const safeAmount = Number(netAmount) || 0;
  return Math.round(safeAmount * (rate / 100) * 100) / 100;
}

export function calculatePriceWithKdv(
  netAmount: number,
  rate: number = KDV_RATE
): number {
  const safeAmount = Number(netAmount) || 0;
  return Math.round((safeAmount + calculateKdv(safeAmount, rate)) * 100) / 100;
}

export function formatTryAmount(amount: number): string {
  const safe = Number(amount) || 0;
  const hasDecimals = Math.abs(safe - Math.round(safe)) > 0.001;
  return safe.toLocaleString("tr-TR", {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  });
}

export function calculateCartTotals(
  subtotalExclKdv: number,
  cargoFee: number,
  kdvRate: number = KDV_RATE
) {
  const safeSubtotal = Math.round((Number(subtotalExclKdv) || 0) * 100) / 100;
  const safeCargo = Math.round((Number(cargoFee) || 0) * 100) / 100;
  const kdvAmount = calculateKdv(safeSubtotal, kdvRate);
  const subtotalInclKdv = Math.round((safeSubtotal + kdvAmount) * 100) / 100;
  const grandTotal = Math.round((subtotalInclKdv + safeCargo) * 100) / 100;

  return {
    kdvRate,
    subtotalExclKdv: safeSubtotal,
    kdvAmount,
    subtotalInclKdv,
    cargo: safeCargo,
    grandTotal,
  };
}
