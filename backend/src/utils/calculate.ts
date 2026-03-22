export const calculateRice = (rawData: any[], standard: any) => {
  if (!Array.isArray(rawData) || rawData.length === 0 || !standard) {
    return {
      totalSample: 0,
      composition: [],
      defect: [],
    };
  }

  // ใช้ || 1 เพื่อกันการหารด้วย 0 ถ้า weight ทั้งหมดเป็น 0
  const totalWeight =
    rawData.reduce((sum, r) => sum + (Number(r.weight) || 0), 0) || 1;

  const checkCond = (value: number, condition: string, target: number) => {
    if (condition === "GT") return value > target;
    if (condition === "GE") return value >= target;
    if (condition === "LT") return value < target;
    if (condition === "LE") return value <= target;
    return false;
  };

  // ======================
  // Composition
  // ======================
  const composition = (standard.standardData || []).map((sub: any) => {
    const matched = rawData.filter((r: any) => {
      return (
        r.length !== undefined &&
        r.weight !== undefined &&
        checkCond(Number(r.length), sub.conditionMin, sub.minLength) &&
        checkCond(Number(r.length), sub.conditionMax, sub.maxLength) &&
        sub.shape?.includes(r.shape)
      );
    });

    const weight = matched.reduce(
      (sum: number, r: any) => sum + (Number(r.weight) || 0),
      0
    );

    return {
      name: sub.name,
      // แสดงรูปแบบช่วงความยาวให้สวยงาม
      length: `${sub.conditionMin} ${sub.minLength} - ${sub.conditionMax} ${sub.maxLength}`,
      actual: ((weight / totalWeight) * 100).toFixed(2),
    };
  });

  // ======================
  // Defect
  // ======================
  const defectTypes = [
    "yellow",
    "chalky",
    "paddy",
    "red",
    "damage",
    "glutinous",
  ];

  const defect = defectTypes.map((type) => {
    const weight = rawData
      .filter((r) => r.type === type)
      .reduce((sum, r) => sum + (Number(r.weight) || 0), 0);

    return {
      name: type,
      actual: ((weight / totalWeight) * 100).toFixed(2),
    };
  });

  // ======================
  // total (foreign matter)
  // ✅ ถูกต้อง: คิดจากทุกอย่างยกเว้นสีขาว (White)
  // ======================
  const totalForeignWeight = rawData
    .filter((r) => r.type !== "white")
    .reduce((sum, r) => sum + (Number(r.weight) || 0), 0);

  defect.push({
    name: "total",
    actual: ((totalForeignWeight / totalWeight) * 100).toFixed(2),
  });

  return {
    totalSample: rawData.length,
    composition,
    defect,
  };
};