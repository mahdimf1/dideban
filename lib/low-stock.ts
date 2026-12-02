/** Stock at or below this number counts as "low" (dashboard, inventory filter, reports). */
export const LOW_STOCK = Number(process.env.LOW_STOCK_THRESHOLD) > 0 ? Number(process.env.LOW_STOCK_THRESHOLD) : 5
