function calculateEqualSplit(grandTotal: number, count: number): number[] {
  if (count === 0) return [];
  if (count === 1) return [grandTotal];

  // Làm tròn LÊN đến hàng nghìn đồng gần nhất (43.333đ -> 44.000đ)
  const baseShare = Math.ceil(grandTotal / count / 1000) * 1000;
  const amounts = new Array(count).fill(baseShare);

  // Vì làm tròn lên nên (baseShare * count) >= grandTotal
  // diff sẽ <= 0, trừ bớt phần dư cho thành viên đầu tiên
  const diff = grandTotal - baseShare * count;
  amounts[0] += diff;

  return amounts;
}

export default calculateEqualSplit;

// function calculateEqualSplit(grandTotal: number, count: number): number[] {
//   if (count === 0) return [];
//   if (count === 1) return [grandTotal];

//   // Làm tròn LÊN đến hàng nghìn đồng gần nhất
//   const share = Math.ceil(grandTotal / count / 1000) * 1000;
//   return new Array(count).fill(share);
// }
