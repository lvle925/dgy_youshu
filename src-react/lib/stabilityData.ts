import { stableHash } from "./companyDetailData";

export type CampusLike = { id: string | number; name: string; district?: string; buildings?: number; enterprises?: number; area?: string; occupancy?: number; manager?: string; status?: string };

const today = new Date();
export function isoShift(days: number) {
  const date = new Date(today);
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString("sv-SE");
}

export const buildingStatuses = ["已入住", "已出租", "空置", "设计中"] as const;
export type Building = {
  id: string; name: string; campus: string; district: string; properties: number; settled: number;
  occupancy: number; totalArea: number; wholeArea: number; leaseForm: string; status: string;
  floors: number; height: string; load: string; elevators: number; enterprises: string[];
};
export function buildingsFor(campuses: CampusLike[], companyPool: string[]): Building[] {
  return campuses.flatMap(campus => Array.from({ length: Math.min(Number(campus.buildings) || 0, 6) }, (_, index) => {
    const hash = stableHash(String(campus.id), "building", String(index));
    const status = buildingStatuses[hash % 4];
    const settled = status === "已入住" ? 3 + hash % 5 : status === "已出租" ? 1 + hash % 2 : 0;
    const totalArea = 8000 + hash % 26000;
    return {
      id: `${campus.id}-B${index + 1}`,
      name: `${campus.name} ${String.fromCharCode(65 + index)}座`,
      campus: campus.name,
      district: campus.district ?? "",
      properties: 1 + hash % 3,
      settled,
      occupancy: status === "空置" || status === "设计中" ? 0 : 46 + hash % 54,
      totalArea,
      wholeArea: Math.round(totalArea * (0.3 + (hash % 5) / 10)),
      leaseForm: hash % 3 === 0 ? "整租" : "散租",
      status,
      floors: 6 + hash % 22,
      height: `${(3.6 + (hash % 8) / 10).toFixed(1)} m`,
      load: `${200 + hash % 400} kg/㎡`,
      elevators: 2 + hash % 6,
      enterprises: Array.from({ length: settled }, (_, i) => companyPool[(hash + i * 7) % companyPool.length]),
    };
  }));
}

export const campusRoleNames = ["园区管理员", "招商专员", "物业服务", "安全专员"];
export type CampusStaff = { id: string; name: string; campus: string; role: string; superior: string; account: string; status: string; created: string; disabledAt: string };
export function campusStaffFor(campuses: CampusLike[], namePool: string[]): CampusStaff[] {
  return campuses.flatMap((campus, campusIndex) => Array.from({ length: 3 }, (_, index) => {
    const hash = stableHash(String(campus.id), "staff", String(index));
    const disabled = hash % 7 === 0;
    return {
      id: `${campus.id}-S${index + 1}`,
      name: namePool[(campusIndex * 3 + index) % namePool.length],
      campus: campus.name,
      role: campusRoleNames[(hash + index) % campusRoleNames.length],
      superior: campus.manager ?? "待分配",
      account: `campus_${String(campus.id).toLowerCase()}_${index + 1}`,
      status: disabled ? "停用" : "启用",
      created: isoShift(-(120 + hash % 600)),
      disabledAt: disabled ? isoShift(-(hash % 60)) : "",
    };
  }));
}
export const campusRoles = campusRoleNames.map((name, index) => ({
  id: `CR${index + 1}`, name, status: index === 3 ? "停用" : "启用", created: isoShift(-(200 + index * 45)),
}));

export const moveOutSituations = ["本市", "本省", "外省"];
export type ArchiveExit = { id: string; company: string; campus: string; owner: string; date: string; situation: string };
export function movedOutRows(companyPool: string[], campuses: CampusLike[], namePool: string[]): ArchiveExit[] {
  return Array.from({ length: 10 }, (_, index) => {
    const hash = stableHash("moveout", String(index));
    return {
      id: `OUT-${index + 1}`,
      company: companyPool[(hash + index * 3) % companyPool.length],
      campus: campuses[hash % campuses.length].name,
      owner: namePool[hash % namePool.length],
      date: isoShift(-(10 + hash % 420)),
      situation: moveOutSituations[hash % 3],
    };
  });
}
export const deadSituations = ["迁出", "注销"];
export function deadRows(companyPool: string[], campuses: CampusLike[], namePool: string[]): ArchiveExit[] {
  return Array.from({ length: 12 }, (_, index) => {
    const hash = stableHash("dead", String(index));
    return {
      id: `DEAD-${index + 1}`,
      company: companyPool[(hash + index * 5) % companyPool.length],
      campus: campuses[hash % campuses.length].name,
      owner: namePool[hash % namePool.length],
      date: isoShift(-(10 + hash % 500)),
      situation: deadSituations[hash % 2],
    };
  });
}

export const annualStatuses = ["已报送", "未报送", "逾期未报"];
export type AnnualReport = { id: string; company: string; campus: string; owner: string; year: number; status: string; date: string; history: number; address: string };
export function annualReports(companyPool: string[], campuses: CampusLike[], namePool: string[]): AnnualReport[] {
  return Array.from({ length: 24 }, (_, index) => {
    const hash = stableHash("annual", String(index));
    const status = annualStatuses[hash % 10 < 7 ? 0 : hash % 10 < 9 ? 1 : 2];
    const campus = campuses[hash % campuses.length];
    return {
      id: `AR-${index + 1}`,
      company: companyPool[(hash + index * 11) % companyPool.length],
      campus: campus.name,
      owner: namePool[hash % namePool.length],
      year: 2025 + hash % 2,
      status,
      date: status === "已报送" ? isoShift(-(20 + hash % 200)) : "",
      history: 1 + hash % 4,
      address: `${campus.district ?? "上海市"}${["临港新片区", "张江科学城", "漕河泾开发区", "G60科创走廊"][hash % 4]}${100 + hash % 800}号`,
    };
  });
}

export const cultivationTypes = ["专精特新", "高新技术企业", "科技型中小企业", "创新型中小企业"];
export type CultivationRow = { id: string; code: string; company: string; type: string; tags: string[]; score: number; suggestion: string; owner: string };
export function cultivationRows(companyPool: string[], namePool: string[]): CultivationRow[] {
  const suggestions = ["补齐研发费用归集，申报下一批高新技术企业", "对接专精特新梯度培育库，补充知识产权材料", "纳入科技型中小企业评价名单，跟踪社保人数口径", "辅导创新型中小企业复核，完善主导产品说明"];
  return Array.from({ length: 12 }, (_, index) => {
    const hash = stableHash("cultivation", String(index));
    return {
      id: `CUL-${index + 1}`,
      code: `91310${String(100000 + hash % 899999)}MA${String(1000 + hash % 8999)}`,
      company: companyPool[(hash + index * 13) % companyPool.length],
      type: cultivationTypes[hash % 4],
      tags: cultivationTypes.slice(0, 1 + hash % 3),
      score: 42 + hash % 54,
      suggestion: suggestions[hash % 4],
      owner: namePool[hash % namePool.length],
    };
  });
}

export type ExpiryRow = { id: string; company: string; type: string; policy: string; status: string; approved: string; expiry: string; remaining: number; campus: string; owner: string };
export function expiryRows(companyPool: string[], campuses: CampusLike[], namePool: string[]): ExpiryRow[] {
  return Array.from({ length: 16 }, (_, index) => {
    const hash = stableHash("expiry", String(index));
    const type = cultivationTypes[hash % 4];
    const remaining = (hash % 400) - 60;
    return {
      id: `EXP-${index + 1}`,
      company: companyPool[(hash + index * 17) % companyPool.length],
      type,
      policy: `${type}认定（${2023 + hash % 3} 年度）`,
      status: hash % 5 === 0 ? "申报中" : "已获取",
      approved: isoShift(-(300 + hash % 700)),
      expiry: isoShift(remaining),
      remaining,
      campus: campuses[hash % campuses.length].name,
      owner: namePool[hash % namePool.length],
    };
  });
}

export const riskDrivers = ["双向承压", "内部主导", "外部主导", "综合风险"];
export const pushDrivers = ["经营不稳", "人才流失", "创新衰退"];
export const pullDrivers = ["业务外拓", "关联外迁", "招聘扩散", "资本外引"];
export type MigrationExtra = { riskDriver: string; push: string; pull: string; trendChange: number; fusionGroup: string; fusionRelation: string; trend: number[] };
export function migrationExtra(id: string | number): MigrationExtra {
  const hash = stableHash("migration", String(id));
  return {
    riskDriver: riskDrivers[hash % 4],
    push: pushDrivers[hash % 3],
    pull: pullDrivers[hash % 4],
    trendChange: (hash % 9) - 4,
    fusionGroup: ["集团同源", "供应链协同", "股权关联", "无融合关系"][hash % 4],
    fusionRelation: ["母子公司", "同一实际控制人", "上下游配套", "参股合作"][hash % 4],
    trend: Array.from({ length: 8 }, (_, index) => 20 + ((hash >> index) % 60)),
  };
}

export const reportQualifications = [
  { label: "专精特新", value: 25 },
  { label: "高新技术企业", value: 48 },
  { label: "科技型中小企业", value: 32 },
  { label: "创新型中小企业", value: 28 },
];