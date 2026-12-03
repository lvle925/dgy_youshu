import { stableHash } from "./companyDetailData";

export type ParkCategory = "开发区" | "街镇" | "产业园区" | "产业载体";

export type ParkRecord = Record<string, unknown> & { id: string | number };

const parkCategoryById: Record<string, ParkCategory> = {
  K001: "产业园区",
  K002: "产业园区",
  K003: "产业载体",
  K004: "产业载体",
  K005: "产业园区",
  K006: "产业园区",
  K007: "产业园区",
  K008: "产业载体",
  K009: "开发区",
  K010: "产业园区",
};

export const streetTownRecords: ParkRecord[] = [
  {
    id: "T001",
    name: "张江镇营商服务中心",
    district: "浦东新区",
    category: "街镇",
    type: "街镇",
    buildings: 12,
    area: "8.6 万㎡",
    occupancy: 89.4,
    enterprises: 426,
    operatingEnterprises: 391,
    manager: "顾晓宁",
    phone: "021-5855****",
    address: "浦东新区张江路 576 号",
    intro: "统筹企业服务、空间协调与产业项目落地，服务张江镇企业发展。",
  },
  {
    id: "T002",
    name: "南汇新城镇企业服务中心",
    district: "浦东新区",
    category: "街镇",
    type: "街镇",
    buildings: 9,
    area: "6.2 万㎡",
    occupancy: 84.7,
    enterprises: 318,
    operatingEnterprises: 286,
    manager: "沈立新",
    phone: "021-6828****",
    address: "浦东新区环湖西一路 99 号",
    intro: "面向临港片区企业提供营商服务、项目协调与载体信息对接。",
  },
  {
    id: "T003",
    name: "莘庄镇产业服务中心",
    district: "闵行区",
    category: "街镇",
    type: "街镇",
    buildings: 7,
    area: "4.8 万㎡",
    occupancy: 91.2,
    enterprises: 352,
    operatingEnterprises: 329,
    manager: "唐瑞",
    phone: "021-5417****",
    address: "闵行区莘建东路 201 号",
    intro: "服务镇域企业日常经营、产业协作与经营空间需求。",
  },
  {
    id: "T004",
    name: "七宝镇营商服务中心",
    district: "闵行区",
    category: "街镇",
    type: "街镇",
    buildings: 6,
    area: "3.9 万㎡",
    occupancy: 87.6,
    enterprises: 284,
    operatingEnterprises: 258,
    manager: "陆雯",
    phone: "021-6478****",
    address: "闵行区沪松公路 599 号",
    intro: "联动街镇企业服务资源，跟进企业需求与产业空间使用情况。",
  },
];

export function getParkCategory(row: ParkRecord): ParkCategory {
  const explicitCategory = String(row.category ?? row.resourceCategory ?? "");
  if (["开发区", "街镇", "产业园区", "产业载体"].includes(explicitCategory)) {
    return explicitCategory as ParkCategory;
  }

  const knownCategory = parkCategoryById[String(row.id)];
  if (knownCategory) return knownCategory;

  const name = String(row.name ?? "");
  const type = String(row.type ?? "");
  if (name.includes("开发区") || type === "开发区") return "开发区";
  if (name.includes("街道") || name.includes("镇") || type === "街镇") return "街镇";
  if (name.includes("产业园") || type.includes("产业园") || type === "产业基地") return "产业园区";
  return "产业载体";
}

/** 园区 / 载体级别 */
export type ParkLevel = "国家级" | "省级" | "市级" | "区级";
export const parkLevels: ParkLevel[] = ["国家级", "省级", "市级", "区级"];

/** 产业载体基地类型 */
export type CarrierType =
  | "科技企业孵化器"
  | "众创空间"
  | "科技企业加速器"
  | "留创场地"
  | "产品示范场地"
  | "中小企业公共服务平台"
  | "政策示范场地"
  | "产业配套";

export const carrierTypes: CarrierType[] = [
  "科技企业孵化器",
  "众创空间",
  "科技企业加速器",
  "留创场地",
  "产品示范场地",
  "中小企业公共服务平台",
  "政策示范场地",
  "产业配套",
];

/** 数值区间筛选项（含区间两端；「0个」为精确值） */
export type RangeOption = { label: string; min: number; max: number | null };
export const buildingRangeOptions: RangeOption[] = [
  { label: "0个", min: 0, max: 0 },
  { label: "1-10个", min: 1, max: 10 },
  { label: "10-50个", min: 10, max: 50 },
  { label: "50-100个", min: 50, max: 100 },
  { label: "100个以上", min: 100, max: null },
];
export const enterpriseRangeOptions: RangeOption[] = [
  { label: "0个", min: 0, max: 0 },
  { label: "1-1000个", min: 1, max: 1000 },
  { label: "1000-5000个", min: 1000, max: 5000 },
  { label: "5000-10000个", min: 5000, max: 10000 },
  { label: "10000个以上", min: 10000, max: null },
];
export const customRangeLabel = "自定义";
export type CustomRange = { min: string; max: string };
export const emptyCustomRange: CustomRange = { min: "", max: "" };

/** 数值是否命中已勾选的区间（多选为「或」关系；勾选「自定义」时按上下限判断，留空表示不限） */
export function matchesRangeOptions(value: number, selected: string[], options: RangeOption[], custom: CustomRange = emptyCustomRange) {
  if (!selected.length) return true;
  if (selected.includes(customRangeLabel)) {
    const min = custom.min.trim();
    const max = custom.max.trim();
    if ((min === "" || value >= Number(min)) && (max === "" || value <= Number(max))) return true;
  }
  return options.some((option) => selected.includes(option.label) && value >= option.min && (option.max === null || value <= option.max));
}

/** 注册企业数（非数值按 0 处理） */
export function parkRegisteredEnterprises(row: ParkRecord) {
  const value = Number(row.enterprises ?? 0);
  return Number.isFinite(value) && value > 0 ? Math.round(value) : 0;
}

/** 经营企业数：未登记时按注册企业数的 92% 估算 */
export function parkOperatingEnterprises(row: ParkRecord) {
  const raw = row.operatingEnterprises ?? undefined;
  const value = Number(raw);
  if (raw !== undefined && raw !== "" && Number.isFinite(value) && value >= 0) return Math.round(value);
  return Math.round(parkRegisteredEnterprises(row) * 0.92);
}

/** 主导产业与级别：已登记园区按标识整理，未收录的记录按标识稳定生成 */
const parkProfileById: Record<string, { level: ParkLevel; tags: string[] }> = {
  K001: { level: "市级", tags: ["生物医药", "高端医疗器械", "生命健康服务"] },
  K002: { level: "市级", tags: ["集成电路", "芯片制造", "半导体材料"] },
  K003: { level: "市级", tags: ["人工智能", "智能算法", "数据服务"] },
  K004: { level: "市级", tags: ["数字经济", "软件信息", "生命健康"] },
  K005: { level: "市级", tags: ["5G通信", "智能制造", "车联网"] },
  K006: { level: "市级", tags: ["智能制造", "检验检测", "供应链管理"] },
  K007: { level: "市级", tags: ["数字贸易", "航空服务", "时尚创意"] },
  K008: { level: "市级", tags: ["人工智能", "创意设计", "创新创业"] },
  K009: { level: "国家级", tags: ["电子信息", "生命科学", "新能源", "新材料"] },
  K010: { level: "市级", tags: ["工业互联网", "智能制造", "生物医药"] },
  T001: { level: "区级", tags: ["企业服务", "集成电路", "人工智能"] },
  T002: { level: "区级", tags: ["新能源装备", "海洋工程", "智能制造"] },
  T003: { level: "区级", tags: ["商务商贸", "软件信息", "企业服务"] },
  T004: { level: "区级", tags: ["文化创意", "商贸服务", "企业服务"] },
};
const industryTagPool = ["集成电路", "人工智能", "生物医药", "新能源汽车", "新材料", "高端装备", "数字经济", "软件信息", "智能制造", "绿色低碳", "总部经济", "现代物流", "金融科技", "文化创意", "检验检测", "航空服务"];

/** 企业分层统计：科技型小微企业、科技成果与比上年增速 */
export type ParkTierStats = { total: number; techSme: number; achievements: number; yoy: number };
export type ParkProfile = {
  level: ParkLevel;
  tags: string[];
  /** 营收 / 纳税，单位亿元 */
  revenue: number;
  tax: number;
  registered: ParkTierStats;
  operating: ParkTierStats;
};

function tierStats(id: string, key: string, total: number): ParkTierStats {
  return {
    total,
    techSme: Math.round(total * (0.06 + (stableHash(id, key, "tech") % 1100) / 10000)),
    achievements: Math.round(total * (0.05 + (stableHash(id, key, "achievement") % 3600) / 10000)),
    yoy: ((stableHash(id, key, "yoy") % 4001) - 1200) / 100,
  };
}

/** 园区概况：营收纳税按注册企业规模稳定估算（开发区为多园区汇总口径，系数放大） */
export function parkProfile(row: ParkRecord): ParkProfile {
  const id = String(row.id);
  const curated = parkProfileById[id];
  const registeredTotal = parkRegisteredEnterprises(row);
  const scale = getParkCategory(row) === "开发区" ? 8 : 1;
  const revenue = registeredTotal * scale * (0.08 + (stableHash(id, "revenue") % 82) / 100);
  const tax = revenue * (0.03 + (stableHash(id, "tax") % 9) / 100);
  return {
    level: curated?.level ?? parkLevels[stableHash(id, "level") % parkLevels.length],
    tags: curated?.tags ?? Array.from({ length: 3 }, (_, index) => industryTagPool[stableHash(id, "tags", String(index)) % industryTagPool.length]),
    revenue,
    tax,
    registered: tierStats(id, "registered", registeredTotal),
    operating: tierStats(id, "operating", parkOperatingEnterprises(row)),
  };
}

/** 亿元规模转中文数量级：如 9千亿+ / 4百亿+ / 53亿+ */
export function formatScale(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "—";
  const units: Array<[number, string]> = [[1000, "千亿"], [100, "百亿"], [1, "亿"]];
  for (const [size, label] of units) {
    const scaled = value / size;
    if (scaled < 1) continue;
    const rounded = Math.round(scaled);
    return rounded >= 10 && size > 1 ? formatScale(rounded * size) : `${rounded}${label}+`;
  }
  return `${Math.round(value * 10000)}万+`;
}

/** 产业载体档案 */
export type CarrierProfile = {
  type: CarrierType;
  level: ParkLevel;
  year: number;
  operator: string;
  parentPark: string;
  policy: string;
  department: string;
};

const carrierProfileById: Record<string, Pick<CarrierProfile, "type" | "level" | "year" | "operator" | "parentPark" | "department">> = {
  K003: { type: "科技企业孵化器", level: "市级", year: 2023, operator: "上海张江高科技园区开发股份有限公司", parentPark: "张江高科技园区", department: "上海市科学技术委员会" },
  K004: { type: "中小企业公共服务平台", level: "国家级", year: 2022, operator: "上海漕河泾新兴技术开发区发展总公司", parentPark: "漕河泾新兴技术开发区", department: "工业和信息化部" },
  K008: { type: "众创空间", level: "市级", year: 2024, operator: "上海杨浦科技创业中心有限公司", parentPark: "杨浦科技创业中心", department: "上海市科学技术委员会" },
};
const carrierDepartments = ["上海市科学技术委员会", "上海市经济和信息化委员会", "上海市人力资源和社会保障局", "上海市发展和改革委员会"];
const carrierPolicyNames: Record<CarrierType, string> = {
  科技企业孵化器: "科技企业孵化器认定名单",
  众创空间: "众创空间备案名单",
  科技企业加速器: "科技企业加速器认定名单",
  留创场地: "留学人员创业场地认定名单",
  产品示范场地: "创新产品示范场地认定名单",
  中小企业公共服务平台: "中小企业公共服务平台认定名单",
  政策示范场地: "园区政策示范场地认定名单",
  产业配套: "产业配套基地认定名单",
};

/** 产业载体的级别、获批年份、运营主体、所属园区、获批政策与组织部门（未收录的记录按标识稳定生成） */
export function carrierProfile(row: ParkRecord): CarrierProfile {
  const id = String(row.id);
  const curated = carrierProfileById[id];
  const name = String(row.name ?? "");
  const type = curated?.type ?? carrierTypes[stableHash(id, "carrier-type") % carrierTypes.length];
  const year = curated?.year ?? 2021 + (stableHash(id, "carrier-year") % 5);
  return {
    type,
    level: curated?.level ?? parkLevels[stableHash(id, "carrier-level") % parkLevels.length],
    year,
    operator: curated?.operator ?? `${name}运营管理有限公司`,
    parentPark: curated?.parentPark ?? name,
    policy: `上海市${year}年${carrierPolicyNames[type]}`,
    department: curated?.department ?? carrierDepartments[stableHash(id, "carrier-department") % carrierDepartments.length],
  };
}
