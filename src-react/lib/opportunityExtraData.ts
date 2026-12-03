import { stableHash } from "./companyDetailData";
import { industryNationalAliases, nationalIndustryOptions } from "./policyExtraData";

export const strategicIndustryOptions = [
  "新一代信息技术产业", "新材料产业", "新能源汽车产业", "节能环保产业", "数字创意产业",
  "生物产业", "高端装备制造产业", "航空航天产业", "海洋装备产业", "相关服务业",
];

export const shortToStrategic: Record<string, string> = {
  生物医药: "生物产业",
  集成电路: "新一代信息技术产业",
  人工智能: "新一代信息技术产业",
  数字经济: "数字创意产业",
  高端装备: "高端装备制造产业",
  新材料: "新材料产业",
  新能源: "新能源汽车产业",
  生命健康: "生物产业",
  智能制造: "高端装备制造产业",
  软件信息: "新一代信息技术产业",
};

export const chainFocus: Record<string, { upstream: string; downstream: string }> = {
  生物医药: { upstream: "原料药与试剂", downstream: "医院与流通企业" },
  集成电路: { upstream: "晶圆与封测材料", downstream: "整机与模组厂商" },
  人工智能: { upstream: "算力与数据服务", downstream: "行业场景集成商" },
  数字经济: { upstream: "云资源与基础软件", downstream: "政企数字化客户" },
  高端装备: { upstream: "精密零部件", downstream: "总装与运维服务" },
  新材料: { upstream: "基础化工原料", downstream: "器件与结构件厂商" },
  新能源: { upstream: "电芯与材料", downstream: "电站与运营方" },
  生命健康: { upstream: "检测试剂与耗材", downstream: "体检与医疗机构" },
  智能制造: { upstream: "控制器与传感器", downstream: "工厂改造项目" },
  软件信息: { upstream: "开发工具与中间件", downstream: "企业信息化客户" },
};

export const supplyChainOptions = ["上游材料", "中游制造", "下游应用", "生产服务"];
export const expansionScaleBands = ["1000万以内", "1000-5000万", "5000万-1亿", "1-5亿", "5亿以上"];

export function scaleBandOf(valueWan: number) {
  if (valueWan < 1000) return expansionScaleBands[0];
  if (valueWan < 5000) return expansionScaleBands[1];
  if (valueWan < 10000) return expansionScaleBands[2];
  if (valueWan < 50000) return expansionScaleBands[3];
  return expansionScaleBands[4];
}

function pick(pool: string[], ...parts: string[]) {
  return pool[stableHash(...parts) % pool.length];
}

export type ExpansionExtra = {
  province: string;
  city: string;
  nationalIndustry: string;
  strategicIndustry: string;
  supplyChain: string;
  lastDays: number;
  frequency: string;
  investmentBand: string;
  outputBand: string;
};

export function expansionExtra(row: { id: string; target: string; investment: number; output: number }): ExpansionExtra {
  const hash = stableHash("expansion", row.id);
  const matched = row.target.match(/^(北京市|天津市|上海市|重庆市|[^省]+省|[^自治区]+自治区)(.*)$/);
  return {
    province: matched?.[1] ?? row.target,
    city: matched?.[2] || matched?.[1] || row.target,
    nationalIndustry: pick(nationalIndustryOptions, row.id, "national"),
    strategicIndustry: pick(strategicIndustryOptions, row.id, "strategic"),
    supplyChain: pick(supplyChainOptions, row.id, "chain"),
    lastDays: 300 + (hash % 2200),
    frequency: `${1 + (hash % 4)} 次 / ${3 + (hash % 3)} 年`,
    investmentBand: scaleBandOf(row.investment),
    outputBand: scaleBandOf(row.output),
  };
}

export type CompanyIconStats = {
  business: number;
  recruiting: number;
  patents: number;
  websites: number;
  entities: number;
  innovation: number;
  financing: number;
};

export function companyIconStats(id: string): CompanyIconStats {
  const hash = stableHash("hall-icons", id);
  return {
    business: 1 + (hash % 6),
    recruiting: hash % 3 === 0 ? 0 : 1 + (hash % 40),
    patents: hash % 4 === 0 ? 0 : hash % 12,
    websites: hash % 5 === 0 ? 0 : 1 + (hash % 3),
    entities: 1 + (hash % 4),
    innovation: hash % 3 === 0 ? 0 : 1 + (hash % 8),
    financing: hash % 4 === 0 ? 0 : 1 + (hash % 3),
  };
}

export function companyFinanceRows(id: string, name: string) {
  const stats = companyIconStats(id);
  const rounds = ["天使轮", "A轮", "B轮", "C轮", "战略投资"];
  const investors = ["毅达资本", "深创投", "张江科投", "上海科创投", "国投创业", "元禾控股"];
  return Array.from({ length: stats.financing }, (_, index) => {
    const hash = stableHash("hall-finance", id, String(index));
    const date = new Date(Date.now() - (100 + (hash % 900)) * 86400000).toISOString().slice(0, 10);
    return {
      id: `${id}-F${index}`,
      name,
      round: pick(rounds, id, String(index), "round"),
      amount: 500 + (hash % 20000),
      date,
      investors: pick(investors, id, String(index), "investor"),
    };
  });
}

const taskCityPool = ["苏州市", "深圳市", "北京市", "杭州市", "南京市", "广州市", "上海市", "武汉市", "成都市", "天津市"];

export function taskRegion(company: string) {
  return taskCityPool.find((city) => company.startsWith(city.replace("市", ""))) ?? "其他";
}

export function taskNational(industry: string, id: string) {
  return industryNationalAliases[industry] ?? pick(nationalIndustryOptions, id, "national");
}

export function taskStrategic(industry: string, id: string) {
  return shortToStrategic[industry] ?? pick(strategicIndustryOptions, id, "strategic");
}