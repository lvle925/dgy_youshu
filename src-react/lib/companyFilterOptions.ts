import {
  aboveScaleGroups,
  amountGradeHint,
  amountGradeOptions,
  biddingRoleOptions,
  capitalTypeOptions,
  companyProfile,
  companyTagList,
  countBandOptions,
  establishYearsOptions,
  enterpriseScaleOptions,
  fundingRoundOptions,
  growthRateOptions,
  ipKindLabels,
  ipRangeOptions,
  listingBoardOptions,
  peopleBandOptions,
  phoneOptions,
  projectClueOptions,
  projectDemandOptions,
  rankingOptions,
  rdExpenseLevelHint,
  rdExpenseLevelOptions,
  rdStaffSizeHint,
  rdStaffSizeOptions,
  recruitMajorMap,
  recruitMajorOptions,
  regCapitalOptions,
  registerStatusGroups,
  stateCapitalOptions,
  taxGradeHint,
  taxGradeOptions,
  techTypeModeOptions,
  techTypeOptions,
  type CompanyProfile,
  type CompanyRecord,
} from "@/lib/companyDetailData";
import { districts, industriesShort } from "../../src/data/mock.js";

/**
 * 企业高级筛选（企业查询 / 商机地图共用）：维度与选项定义、匹配逻辑、已选条件 chips。
 * 选项词表与档案派生字段均来自 companyDetailData，保证「派生口径 = 筛选口径」。
 */

export type CompanyFilterValue = Record<string, string[]>;
export type CompanyFilterRange = { min: string; max: string };
export type CompanyFilterRanges = Record<string, CompanyFilterRange>;
export const CUSTOM_OPTION = "自定义";
/** 科技类型「包含 / 不包含」开关在筛选值中的键 */
export const TECH_TYPE_MODE_KEY = "techTypeMode";

export type FilterFieldKind = "checkbox" | "radio" | "text";
export type FilterFieldGroup = { label: string; parent?: string; options: string[] };
export type FilterField = {
  key: string;
  label: string;
  kind: FilterFieldKind;
  options: string[];
  /** 复合选项组（规上企业 / 登记状态）：parent 为组外层主选项 */
  groups?: FilterFieldGroup[];
  /** 自定义数值区间 */
  custom?: { unit: string; min?: number; max?: number; integer?: boolean };
  /** 自定义日期区间（成立日期） */
  customDate?: boolean;
  /** 「包含 / 不包含」开关 */
  mode?: { key: string; options: string[] };
  /** 问号提示：解释档位口径 */
  hint?: string;
  placeholder?: string;
};
export type FilterGroup = { key: string; label: string; fields: FilterField[] };

/* ───────────── 固定选项（页面可用真实数据补充） ───────────── */
const regionOptions = ["上海市", ...districts];
const developmentZoneOptions = ["张江高科技园区", "临港新片区", "漕河泾开发区", "虹桥商务区", "金桥经济技术开发区", "外高桥保税区", "紫竹高新技术产业开发区", "松江经济技术开发区"];
const parkOptions = ["张江人工智能岛", "临港新片区东方芯港", "漕河泾科技绿洲", "松江G60科创云廊"];
const strategicIndustryOptions = ["新一代信息技术", "高端装备制造", "新材料", "生物产业", "新能源汽车", "新能源", "节能环保", "数字创意", "相关服务业"];
const supplyChainOptions = ["集成电路", "工业软件", "智能制造", "生命健康", "新能源", "生物医药", "人工智能", "高端装备", "新材料", "数字经济"];
const tagOptions = ["高新技术企业", "专精特新", "科技型中小企业", "创新型中小企业", "上市企业"];
const recruitMinorOptions = [...new Set(Object.values(recruitMajorMap).flat())];

const amountCustom = { unit: "万元", min: 0 } as const;
const countCustom = { unit: "个", min: 0, integer: true } as const;
const ipCustom = { unit: "个", min: 0, integer: true } as const;

/** 知识产权 7 个维度：I类 / II类 / 商标 / 专利 / 软件著作权 / 作品著作权 / 备案网站 */
const ipFields: FilterField[] = (Object.keys(ipKindLabels) as Array<keyof typeof ipKindLabels>).map((key) => ({
  key, label: ipKindLabels[key], kind: "checkbox", options: ipRangeOptions, custom: ipCustom,
}));

/** 高级筛选全部分组与维度（约 50 个维度，含原 17 项） */
export const companyFilterGroups: FilterGroup[] = [
  { key: "region", label: "所属区域", fields: [
    { key: "region", label: "所属地区", kind: "checkbox", options: regionOptions },
    { key: "developmentZone", label: "所属开发区", kind: "checkbox", options: developmentZoneOptions },
    { key: "park", label: "所属园区", kind: "checkbox", options: parkOptions },
    { key: "registeredAddress", label: "注册地址", kind: "text", options: [], placeholder: "输入道路、楼宇或园区" },
    { key: "businessAddress", label: "经营地址", kind: "text", options: [], placeholder: "输入经营地址关键词" },
  ] },
  { key: "product", label: "产品服务", fields: [
    { key: "industry", label: "国民行业", kind: "checkbox", options: industriesShort },
    { key: "strategicIndustry", label: "战新行业", kind: "checkbox", options: strategicIndustryOptions },
    { key: "supplyChain", label: "供应链", kind: "checkbox", options: supplyChainOptions },
  ] },
  { key: "clue", label: "项目线索", fields: [
    { key: "projectDemand", label: "项目需求", kind: "checkbox", options: projectDemandOptions },
    { key: "projectClue", label: "项目线索", kind: "checkbox", options: projectClueOptions },
  ] },
  { key: "research", label: "研发投入", fields: [
    { key: "rdRatio", label: "研发费用占比", kind: "checkbox", options: ["不足1%", "1-3%", "3-5%", "5-10%", "10-30%", "30-50%", "50%以上"], custom: { unit: "%", min: 0, max: 100 } },
    { key: "rdExpense", label: "研发费用", kind: "checkbox", options: rdExpenseLevelOptions, custom: amountCustom, hint: rdExpenseLevelHint },
    { key: "rdStaffRatio", label: "研发人员占比", kind: "checkbox", options: ["不足1%", "1-3%", "3-5%", "5-10%", "10-30%", "30-50%", "50%以上"], custom: { unit: "%", min: 0, max: 100 } },
    { key: "rdStaffCount", label: "研发人员数量", kind: "checkbox", options: rdStaffSizeOptions, custom: { unit: "人", min: 0, integer: true }, hint: rdStaffSizeHint },
  ] },
  { key: "business", label: "经营情况", fields: [
    { key: "turnover", label: "营业额等级", kind: "radio", options: amountGradeOptions, custom: amountCustom, hint: amountGradeHint },
    { key: "taxLevel", label: "纳税额等级", kind: "radio", options: taxGradeOptions, custom: amountCustom, hint: taxGradeHint },
    { key: "groupTurnover", label: "集团营业额等级", kind: "radio", options: amountGradeOptions, custom: amountCustom, hint: amountGradeHint },
    { key: "groupTax", label: "集团纳税额等级", kind: "radio", options: taxGradeOptions, custom: amountCustom, hint: taxGradeHint },
    { key: "netProfitLevel", label: "净利润等级", kind: "radio", options: amountGradeOptions, custom: amountCustom, hint: amountGradeHint },
    { key: "equityLevel", label: "所有者权益等级", kind: "radio", options: amountGradeOptions, custom: amountCustom, hint: amountGradeHint },
    { key: "revenueGrowth", label: "营业额增长率", kind: "radio", options: growthRateOptions, custom: { unit: "%", min: -100 } },
    { key: "taxGrowth", label: "纳税额增长率", kind: "radio", options: growthRateOptions, custom: { unit: "%", min: -100 } },
  ] },
  { key: "recruit", label: "招聘信息", fields: [
    { key: "recruitCount", label: "招聘数量", kind: "radio", options: countBandOptions, custom: { unit: "人", min: 0, integer: true } },
    { key: "recruitMajor", label: "招聘岗位类型", kind: "checkbox", options: recruitMajorOptions },
    { key: "recruitMinor", label: "招聘小类", kind: "checkbox", options: recruitMinorOptions },
    { key: "recruitRegion", label: "招聘地区", kind: "text", options: [], placeholder: "支持省市片段，如：西安、山东青岛" },
  ] },
  { key: "bidding", label: "招投标", fields: [
    { key: "tenderCount", label: "招标数量", kind: "radio", options: countBandOptions, custom: countCustom },
    { key: "bidCount", label: "投标数量", kind: "radio", options: countBandOptions, custom: countCustom },
    { key: "biddingRole", label: "招投标角色", kind: "checkbox", options: biddingRoleOptions },
  ] },
  { key: "scale", label: "企业规模", fields: [
    { key: "aboveScale", label: "规上企业", kind: "checkbox", options: [], groups: aboveScaleGroups },
    { key: "enterpriseScale", label: "企业划型", kind: "checkbox", options: enterpriseScaleOptions },
  ] },
  { key: "qualification", label: "资质认定", fields: [
    { key: "techType", label: "科技类型", kind: "checkbox", options: techTypeOptions, mode: { key: TECH_TYPE_MODE_KEY, options: techTypeModeOptions } },
    { key: "tags", label: "企业标签", kind: "checkbox", options: tagOptions },
    { key: "ranking", label: "上榜榜单", kind: "checkbox", options: rankingOptions },
  ] },
  { key: "finance", label: "融资上市", fields: [
    { key: "fundingRound", label: "融资轮次", kind: "checkbox", options: fundingRoundOptions },
    { key: "listingBoard", label: "上市板块", kind: "checkbox", options: listingBoardOptions },
  ] },
  { key: "ip", label: "知识产权", fields: ipFields },
  { key: "contact", label: "营销触达", fields: [
    { key: "phone", label: "联系电话", kind: "radio", options: phoneOptions },
  ] },
  { key: "basic", label: "基本信息", fields: [
    { key: "regCapital", label: "注册资本", kind: "checkbox", options: regCapitalOptions, custom: amountCustom },
    { key: "capitalType", label: "资本类型", kind: "radio", options: capitalTypeOptions },
    { key: "stateCapitalType", label: "国资类型", kind: "checkbox", options: stateCapitalOptions },
    { key: "registerStatus", label: "登记状态", kind: "checkbox", options: [], groups: registerStatusGroups },
    { key: "establishYears", label: "成立年限", kind: "checkbox", options: establishYearsOptions, customDate: true },
    { key: "socialSecurity", label: "参保人数", kind: "checkbox", options: peopleBandOptions, custom: { unit: "人", min: 0, integer: true } },
    { key: "employees", label: "从业人数", kind: "checkbox", options: peopleBandOptions, custom: { unit: "人", min: 0, integer: true } },
  ] },
];

/** 全部维度的平铺索引 */
export const companyFilterFieldMap: Record<string, FilterField> = Object.fromEntries(
  companyFilterGroups.flatMap((group) => group.fields.map((field) => [field.key, field] as const)),
);
/** 全部维度键（不含开关键） */
export const companyFilterKeys: string[] = companyFilterGroups.flatMap((group) => group.fields.map((field) => field.key));

/* ───────────── 匹配逻辑 ───────────── */
type Predicate = (row: CompanyRecord, profile: CompanyProfile, option: string) => boolean;
type Measure = (row: CompanyRecord, profile: CompanyProfile) => number;
type Definition = { match?: Predicate; measure?: Measure };

const profileCache = new WeakMap<CompanyRecord, CompanyProfile>();
/** 带缓存的画像读取：同一档案对象只派生一次。 */
export function filterProfile(row: CompanyRecord): CompanyProfile {
  let profile = profileCache.get(row);
  if (!profile) {
    profile = companyProfile(row);
    profileCache.set(row, profile);
  }
  return profile;
}

/** 左闭右开的档位区间 */
const ratioBands: Record<string, [number, number]> = {
  "不足1%": [-Infinity, 1], "1-3%": [1, 3], "3-5%": [3, 5], "5-10%": [5, 10], "10-30%": [10, 30], "30-50%": [30, 50], "50%以上": [50, Infinity],
};
const rdExpenseBands: Record<string, [number, number]> = { "低": [0, 20], "较低": [20, 60], "中等": [60, 150], "较高": [150, 300], "高": [300, Infinity] };
const rdStaffBands: Record<string, [number, number]> = { "微型": [0, 5], "小型": [5, 20], "中型": [20, 50], "大型": [50, 200], "超大型": [200, Infinity] };
const growthBands: Record<string, [number, number]> = {
  "亏损": [-Infinity, 0], "0-10%": [0, 10], "10-20%": [10, 20], "20-30%": [20, 30], "30-40%": [30, 40], "40-50%": [40, 50],
};
const countBands: Record<string, [number, number]> = { "0-9": [0, 10], "10-49": [10, 50], "50-99": [50, 100], "100以上": [100, Infinity] };
/** 1-3 个含两端，其后左开右闭 */
const ipBands: Record<string, [number, number]> = { "0个": [0, 1], "1-3个": [1, 4], "3-5个": [4, 6], "5-10个": [6, 11], "10-15个": [11, 16], "15个以上": [16, Infinity] };
const regCapitalBands: Record<string, [number, number]> = {
  "100万以内": [0, 100], "100-200万": [100, 200], "200-500万": [200, 500], "500-1000万": [500, 1000], "1000-5000万": [1000, 5000], "5000万以上": [5000, Infinity],
};
const peopleBands: Record<string, [number, number]> = {
  "0人": [0, 1], "1-49人": [1, 50], "50-99人": [50, 100], "100-499人": [100, 500], "500-999人": [500, 1000], "1000-4999人": [1000, 5000], "5000-9999人": [5000, 10000], "10000人以上": [10000, Infinity],
};
const yearsBands: Record<string, [number, number]> = { "1年内": [0, 1], "1-3年": [1, 3], "3-5年": [3, 5], "5-10年": [5, 10], "10-15年": [10, 15], "15年以上": [15, Infinity] };

const inBand = (value: number, band: [number, number]) => Number.isFinite(value) && value >= band[0] && value < band[1];
const bandMatcher = (measure: Measure, bands: Record<string, [number, number]>): Definition => ({
  measure,
  match: (_row, profile, option) => { const band = bands[option]; return band ? inBand(measure(_row, profile), band) : false; },
});
const exactMatcher = (read: (row: CompanyRecord, profile: CompanyProfile) => string | number | undefined): Predicate => (row, profile, option) => String(read(row, profile) ?? "") === option;
const includesMatcher = (read: (row: CompanyRecord, profile: CompanyProfile) => string[] | string | undefined): Predicate => (row, profile, option) => {
  const value = read(row, profile);
  return (Array.isArray(value) ? value : [value]).some((item) => String(item ?? "").includes(option));
};
const textMatcher = (read: (row: CompanyRecord, profile: CompanyProfile) => string): Predicate => (row, profile, option) => {
  const text = option.trim();
  return text === "" || read(row, profile).includes(text);
};

const ipMeasures: Record<string, Measure> = {
  ipClass1: (_row, profile) => profile.ipClass1Count,
  ipClass2: (_row, profile) => profile.ipClass2Count,
  trademark: (_row, profile) => profile.trademarkCount,
  patent: (_row, profile) => profile.patentCount,
  softwareCopyright: (_row, profile) => profile.softwareCopyrightCount,
  worksCopyright: (_row, profile) => profile.worksCopyrightCount,
  website: (_row, profile) => profile.websiteCount,
};

/** 每个维度的匹配定义：measure 同时用于「自定义」区间 */
export const companyFilterDefinitions: Record<string, Definition> = {
  region: { match: includesMatcher((row, profile) => [row.region, row.city, row.district, profile.address].map((item) => String(item ?? ""))) },
  developmentZone: { match: exactMatcher((_row, profile) => profile.developmentZone) },
  park: { match: (row, _profile, option) => String(row.park ?? "").includes(option) },
  registeredAddress: { match: textMatcher((_row, profile) => profile.address) },
  businessAddress: { match: textMatcher((_row, profile) => profile.businessAddress) },
  industry: { match: includesMatcher((row) => String(row.industry ?? "")) },
  strategicIndustry: { match: exactMatcher((_row, profile) => profile.strategicIndustry) },
  supplyChain: { match: includesMatcher((_row, profile) => profile.supplyChain) },
  projectDemand: { match: exactMatcher((_row, profile) => profile.projectDemand) },
  projectClue: { match: exactMatcher((_row, profile) => profile.projectClue) },
  rdRatio: bandMatcher((_row, profile) => profile.researchRatio, ratioBands),
  rdExpense: bandMatcher((_row, profile) => profile.researchExpense, rdExpenseBands),
  rdStaffRatio: bandMatcher((_row, profile) => profile.researchStaffRatio, ratioBands),
  rdStaffCount: bandMatcher((_row, profile) => profile.researchStaff, rdStaffBands),
  turnover: { measure: (_row, profile) => profile.revenue, match: exactMatcher((_row, profile) => profile.revenueGrade) },
  taxLevel: { measure: (_row, profile) => profile.tax, match: exactMatcher((_row, profile) => profile.taxGrade) },
  groupTurnover: { measure: (_row, profile) => profile.groupRevenue, match: exactMatcher((_row, profile) => profile.groupRevenueGrade) },
  groupTax: { measure: (_row, profile) => profile.groupTax, match: exactMatcher((_row, profile) => profile.groupTaxGrade) },
  netProfitLevel: { measure: (_row, profile) => profile.netProfit, match: exactMatcher((_row, profile) => profile.netProfitGrade) },
  equityLevel: { measure: (_row, profile) => profile.equity, match: exactMatcher((_row, profile) => profile.equityGrade) },
  revenueGrowth: bandMatcher((_row, profile) => profile.revenueGrowth, growthBands),
  taxGrowth: bandMatcher((_row, profile) => profile.taxGrowth, growthBands),
  recruitCount: bandMatcher((_row, profile) => profile.hiringCount, countBands),
  recruitMajor: { match: includesMatcher((_row, profile) => profile.recruitMajors) },
  recruitMinor: { match: includesMatcher((_row, profile) => profile.recruitMinors) },
  recruitRegion: { match: textMatcher((_row, profile) => profile.recruitRegions.join(" ")) },
  tenderCount: bandMatcher((_row, profile) => profile.tenderCount, countBands),
  bidCount: bandMatcher((_row, profile) => profile.bidCount, countBands),
  biddingRole: { match: includesMatcher((_row, profile) => profile.biddingRoles) },
  aboveScale: { match: includesMatcher((_row, profile) => profile.scaleTypes) },
  enterpriseScale: { match: exactMatcher((_row, profile) => profile.scaleType) },
  techType: { match: includesMatcher((_row, profile) => profile.techTypes) },
  tags: { match: (row, _profile, option) => companyTagList(row).some((tag) => tag.includes(option)) },
  ranking: { match: includesMatcher((_row, profile) => profile.rankings) },
  fundingRound: { match: exactMatcher((_row, profile) => profile.fundingRound) },
  listingBoard: { match: includesMatcher((_row, profile) => profile.listingBoards) },
  phone: { match: (_row, profile, option) => (option === "无" ? !profile.hasPhone : profile.hasPhone) },
  regCapital: bandMatcher((_row, profile) => profile.capital, regCapitalBands),
  capitalType: { match: exactMatcher((_row, profile) => profile.currency) },
  stateCapitalType: { match: includesMatcher((_row, profile) => profile.stateCapitalTypes) },
  registerStatus: { match: exactMatcher((_row, profile) => profile.registerStatus) },
  establishYears: {
    measure: (_row, profile) => profile.establishedYears,
    match: (_row, profile, option) => { const band = yearsBands[option]; return band ? inBand(profile.establishedYears, band) : false; },
  },
  socialSecurity: bandMatcher((_row, profile) => profile.insuredCount, peopleBands),
  employees: bandMatcher((_row, profile) => profile.employees, peopleBands),
  ...Object.fromEntries(Object.entries(ipMeasures).map(([key, measure]) => [key, bandMatcher(measure, ipBands)])),
};

function matchesNumberRange(value: number, range: CompanyFilterRange) {
  if (!Number.isFinite(value)) return false;
  const min = range.min === "" ? null : Number(range.min);
  const max = range.max === "" ? null : Number(range.max);
  if (min !== null && Number.isNaN(min)) return false;
  if (max !== null && Number.isNaN(max)) return false;
  return (min === null || value >= min) && (max === null || value <= max);
}

function matchesDateRange(date: string, range: CompanyFilterRange) {
  if (!date) return false;
  return (range.min === "" || date >= range.min) && (range.max === "" || date <= range.max);
}

/**
 * 单维度匹配：selected 为该维度已选选项（文本维度为输入内容）。
 * 维度内多选为「或」关系，自定义区间与档位并列参与；未选择任何选项即不约束。
 */
export function matchesCompanyFilter(row: CompanyRecord, key: string, value: CompanyFilterValue, ranges: CompanyFilterRanges = {}): boolean {
  const selected = value[key] ?? [];
  const field = companyFilterFieldMap[key];
  const definition = companyFilterDefinitions[key];
  if (!field || !definition) return true;
  const range = ranges[key];
  const hasBounds = Boolean(range && (range.min !== "" || range.max !== ""));
  // 自定义区间仅在勾选「自定义」后生效；日期区间（成立日期）填写即生效
  const customActive = Boolean(field.customDate) || selected.includes(CUSTOM_OPTION);
  if (!selected.length && !(hasBounds && customActive)) return true;
  const profile = filterProfile(row);
  const options = selected.filter((option) => option !== CUSTOM_OPTION);
  if (key === "techType") {
    const exclude = (value[TECH_TYPE_MODE_KEY]?.[0] ?? "包含") === "不包含";
    if (options.length && options.some((option) => profile.techTypes.includes(option)) === exclude) return false;
  } else if (options.length && !options.some((option) => definition.match?.(row, profile, option))) {
    return false;
  }
  if (hasBounds && customActive) {
    if (field.customDate) { if (!matchesDateRange(profile.registeredAt, range)) return false; }
    else if (definition.measure && !matchesNumberRange(definition.measure(row, profile), range)) return false;
  }
  return true;
}

/** 全部维度匹配：维度之间为「且」关系；只填了自定义区间的维度同样参与。 */
export function matchesCompanyFilters(row: CompanyRecord, value: CompanyFilterValue, ranges: CompanyFilterRanges = {}): boolean {
  return [...new Set([...Object.keys(value), ...Object.keys(ranges)])].every((key) => matchesCompanyFilter(row, key, value, ranges));
}

/* ───────────── 已选条件 chips ───────────── */
export type CompanyCondition = { key: string; option: string; text: string };

function formatRange(field: FilterField, range: CompanyFilterRange) {
  if (field.customDate) {
    if (range.min && range.max) return `${range.min} 至 ${range.max}`;
    return range.min ? `${range.min} 之后` : `${range.max} 之前`;
  }
  const unit = field.custom?.unit ?? "";
  if (range.min && range.max) return `${range.min}–${range.max}${unit}`;
  return range.min ? `${range.min}${unit}以上` : `${range.max}${unit}以内`;
}

/** 列出全部已选条件（抽屉顶部与结果区共用，按抽屉维度顺序）；仅勾选「自定义」但未填数值时不计。 */
export function listCompanyConditions(value: CompanyFilterValue, ranges: CompanyFilterRanges = {}): CompanyCondition[] {
  const conditions: CompanyCondition[] = [];
  for (const key of companyFilterKeys) {
    const field = companyFilterFieldMap[key];
    if (!field) continue;
    const selected = value[key] ?? [];
    const range = ranges[key];
    const hasBounds = Boolean(range && (range.min !== "" || range.max !== ""));
    if (!selected.length && !hasBounds) continue;
    const exclude = field.mode && value[field.mode.key]?.[0] === "不包含";
    const label = exclude ? `${field.label}（不包含）` : field.label;
    if (field.customDate && hasBounds) {
      conditions.push({ key, option: CUSTOM_OPTION, text: `${field.label}：${formatRange(field, range)}` });
    }
    for (const option of selected) {
      if (option === CUSTOM_OPTION) {
        if (field.custom && hasBounds) {
          conditions.push({ key, option, text: `${label}：${formatRange(field, range)}` });
        }
        continue;
      }
      if (field.kind === "text" && !option.trim()) continue;
      conditions.push({ key, option, text: `${label}：${option}` });
    }
  }
  return conditions;
}

/** 移除一个已选条件，返回新的筛选值与区间。 */
export function removeCompanyCondition({ value, ranges, key, option }: { value: CompanyFilterValue; ranges: CompanyFilterRanges; key: string; option: string }) {
  const nextValue: CompanyFilterValue = { ...value };
  const nextRanges: CompanyFilterRanges = { ...ranges };
  const selected = value[key] ?? [];
  if (option === CUSTOM_OPTION) {
    delete nextRanges[key];
    const rest = selected.filter((item) => item !== CUSTOM_OPTION);
    if (rest.length) nextValue[key] = rest; else delete nextValue[key];
    return { value: nextValue, ranges: nextRanges };
  }
  if (companyFilterFieldMap[key]?.kind === "text") {
    delete nextValue[key];
    return { value: nextValue, ranges: nextRanges };
  }
  const rest = selected.filter((item) => item !== option);
  if (rest.length) nextValue[key] = rest; else {
    delete nextValue[key];
    delete nextRanges[key];
  }
  return { value: nextValue, ranges: nextRanges };
}

/** 把真实数据中的取值并入固定选项（去重，固定选项在前）。 */
export function mergeFilterOptions(field: FilterField, optionSources: Record<string, string[]> = {}, extraOptions: Record<string, string[]> = {}) {
  return [...new Set([...field.options, ...(optionSources[field.key] ?? []), ...(extraOptions[field.key] ?? [])])];
}

/** 从企业档案中提取各维度的真实取值，供抽屉动态补充选项。 */
export function companyFilterOptionSources(rows: CompanyRecord[]): Record<string, string[]> {
  const unique = (read: (row: CompanyRecord, profile: CompanyProfile) => unknown) =>
    [...new Set(rows.map((row) => String(read(row, filterProfile(row)) ?? "").trim()).filter(Boolean))];
  return {
    region: unique((row) => row.district ?? row.region),
    developmentZone: unique((_row, profile) => profile.developmentZone),
    park: unique((row) => row.park),
    industry: unique((row) => row.industry),
    strategicIndustry: unique((_row, profile) => profile.strategicIndustry),
    supplyChain: unique((_row, profile) => profile.supplyChain),
  };
}
