import { stableHash } from "./companyDetailData";

export const subsidyTypeOptions = [
  "创业服务", "知识产权", "研发投入", "场地投入", "荣誉资质", "品牌展会", "服务投入", "商贸投入",
  "税收优惠", "融资贷款", "管理提升", "信息化", "质量标准", "体系认证", "人才投入", "稳岗就业",
  "其他补贴", "设备投入", "营收达标", "消费促进", "招商引资", "高新企业", "物料投入",
];

export const nationalIndustryOptions = [
  "农、林、牧、渔业", "采矿业", "制造业", "电力、热力、燃气及水生产和供应业", "建筑业",
  "批发和零售业", "交通运输、仓储和邮政业", "住宿和餐饮业", "信息传输、软件和信息技术服务业",
  "金融业", "房地产业", "租赁和商务服务业", "科学研究和技术服务业", "水利、环境和公共设施管理业",
  "居民服务、修理和其他服务业", "教育", "卫生和社会工作", "文化、体育和娱乐业",
  "公共管理、社会保障和社会组织", "国际组织",
];

export const subsidyAmountBands = ["0-1万", "1-10万", "10-100万", "100-1000万", "1000万以上"];
export const approvalYearBands = ["近一年", "近三年", "近五年"];

export const policyRegionOptions = ["浦东新区", "徐汇区", "静安区", "黄浦区", "闵行区", "宝山区", "嘉定区", "松江区", "杨浦区", "普陀区"];
const levelPool = ["国家级", "省级", "市级", "区级"];

export const industryNationalAliases: Record<string, string> = {
  生物医药: "制造业",
  集成电路: "制造业",
  人工智能: "信息传输、软件和信息技术服务业",
  数字经济: "信息传输、软件和信息技术服务业",
  高端装备: "制造业",
  新材料: "制造业",
  新能源: "电力、热力、燃气及水生产和供应业",
  生命健康: "卫生和社会工作",
  智能制造: "制造业",
  软件信息: "信息传输、软件和信息技术服务业",
};

function pick(pool: string[], ...parts: string[]) {
  return pool[stableHash(...parts) % pool.length];
}

function shiftDate(base: string, days: number) {
  return new Date(new Date(`${base}T00:00:00`).getTime() + days * 86400000).toISOString().slice(0, 10);
}

export type NoticeExtra = {
  region: string;
  level: string;
  subsidyType: string;
  nationalIndustry: string;
  companies: number;
  amount: number | null;
  deadline: string;
  remainingDays: number;
};

export function noticeExtra(row: { id: string }): NoticeExtra {
  const hash = stableHash("policy-notice", row.id);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const remainingDays = (hash % 66) - 20;
  const deadline = shiftDate(today.toISOString().slice(0, 10), remainingDays);
  return {
    region: pick(policyRegionOptions, row.id, "region"),
    level: pick(levelPool, row.id, "level"),
    subsidyType: pick(subsidyTypeOptions, row.id, "type"),
    nationalIndustry: pick(nationalIndustryOptions, row.id, "national"),
    companies: 20 + (hash % 480),
    amount: hash % 4 === 0 ? null : Math.round((50 + (hash % 6950)) * 100) / 100,
    deadline,
    remainingDays,
  };
}

export function remainingLabel(days: number) {
  if (days <= 0) return { text: "已截止", tone: "danger" as const };
  if (days > 30) return { text: "剩余30+天", tone: "info" as const };
  return { text: `剩余${days}天`, tone: "info" as const };
}

export type PublicExtra = {
  region: string;
  level: string;
  subsidyType: string;
  amountTotal: number;
  maxCompanyAmount: number;
};

export function publicExtra(row: { id: string; count: number }): PublicExtra {
  const hash = stableHash("policy-public", row.id);
  const amountTotal = Math.round(row.count * (8 + (hash % 40)) * 100) / 100;
  return {
    region: pick(policyRegionOptions, row.id, "region"),
    level: pick(levelPool, row.id, "level"),
    subsidyType: pick(subsidyTypeOptions, row.id, "type"),
    amountTotal,
    maxCompanyAmount: Math.round(amountTotal * (20 + (hash % 50)) / 100 * 100) / 100,
  };
}

export type TopicExtra = {
  region: string;
  level: string;
  subsidyType: string;
  companies: number;
  year: number;
  publicList: string;
  budgetWan: number;
};

export function topicExtra(row: { id: string; budget: string }): TopicExtra {
  const hash = stableHash("policy-topic", row.id);
  const year = 2024 + (hash % 3);
  const region = pick(policyRegionOptions, row.id, "region");
  return {
    region,
    level: pick(levelPool, row.id, "level"),
    subsidyType: pick(subsidyTypeOptions, row.id, "type"),
    companies: 1 + (hash % 6),
    year,
    publicList: `${region}${year}年第${1 + (hash % 3)}批科技计划拟立项公示`,
    budgetWan: Number.parseFloat(row.budget) || 0,
  };
}

export function matchesAmountBand(valueWan: number, band: string) {
  if (band === "1000万以上") return valueWan >= 1000;
  const [low, high] = band.replace("万", "").split("-").map(Number);
  return valueWan >= low && valueWan < high;
}

export function matchesYearBand(year: number, band: string) {
  const current = new Date().getFullYear();
  if (band === "近一年") return year >= current;
  if (band === "近三年") return year >= current - 2;
  if (band === "近五年") return year >= current - 4;
  return true;
}

export function topModes(values: string[], limit: number) {
  const counts = new Map<string, number>();
  values.forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));
  return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, limit).map(([value]) => value);
}