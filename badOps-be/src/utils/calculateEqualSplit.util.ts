function calculateEqualSplit(grandTotal: number, count: number): number[] {
  if (count <= 0) return [];
  // Làm tròn LÊN đến hàng nghìn đồng gần nhất (vd: 100.000đ / 3 người = 33.333đ -> 34.000đ/người)
  const share = Math.ceil(grandTotal / count / 1000) * 1000;
  return new Array(count).fill(share);
}

export default calculateEqualSplit;
