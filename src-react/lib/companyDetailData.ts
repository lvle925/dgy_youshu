export type DetailSection = {
  key: string;
  label: string;
  count: number;
  children: Array<{ key: string; label: string; count: number }>;
};

/** 稳定哈希：同一组输入始终得到同一结果，用于生成可复现的按企业区分的演示数据。 */
export function stableHash(...parts: string[]) {
  let hash = Array.from(parts.join("|")).reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 0);
  // 末位雪崩：连续 ID（C10001…）只在最后一个字符不同，直接用多项式值会得到相邻的键，排序后分布失效。
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x7feb352d) >>> 0;
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 0x846ca68b) >>> 0;
  hash ^= hash >>> 16;
  return hash >>> 0;
}

/** 工商经营范围的标准兜底文案：按行业生成足够长的多项目文本，使“展开/收起”折叠真实生效。 */
export function defaultBusinessScope(industry: string) {
  const field = industry && industry !== "产业" ? industry : "产业技术";
  return `从事${field}领域内的技术开发、技术咨询、技术服务、技术转让；${field}相关产品的研发、生产、销售及售后服务；信息系统集成服务；数据处理服务；会议及展览服务；企业管理咨询；货物进出口；技术进出口；供应链管理服务。（依法须经批准的项目，经相关部门批准后方可开展经营活动）`;
}

export const companyDetailSections: DetailSection[] = [
  {
    key: "basic",
    label: "基本信息",
    count: 7,
    children: [
      { key: "business", label: "工商信息", count: 1 },
      { key: "changes", label: "工商变更", count: 5 },
      { key: "shareholders", label: "股东信息", count: 2 },
      { key: "investments", label: "对外投资", count: 0 },
      { key: "branches", label: "分支机构", count: 1 },
      { key: "team", label: "团队成员", count: 0 },
    ],
  },
  {
    key: "development",
    label: "发展情况",
    count: 28,
    children: [
      { key: "news", label: "新闻舆情", count: 3 },
      { key: "recruitment", label: "招聘动态", count: 0 },
      { key: "honors", label: "荣誉榜单", count: 0 },
      { key: "bidding", label: "招投标", count: 26 },
      { key: "equity", label: "股权图谱", count: 1 },
      { key: "funding", label: "融资信息", count: 0 },
      { key: "licenses", label: "行政许可", count: 2 },
    ],
  },
  {
    key: "supply",
    label: "供应链",
    count: 4,
    children: [{ key: "supply-chain", label: "供应链", count: 4 }],
  },
  {
    key: "policy",
    label: "政策补贴",
    count: 46,
    children: [
      { key: "received", label: "已获补贴", count: 8 },
      { key: "eligible", label: "可申请补贴", count: 46 },
      { key: "competitor", label: "竞品政策", count: 5 },
    ],
  },
  {
    key: "research",
    label: "研发能力",
    count: 14,
    children: [
      { key: "patents", label: "专利信息", count: 2 },
      { key: "trademarks", label: "商标信息", count: 1 },
      { key: "software-copyright", label: "软件著作权", count: 11 },
      { key: "works-copyright", label: "作品著作权", count: 0 },
      { key: "websites", label: "备案网站", count: 0 },
      { key: "certificates", label: "资质证书", count: 0 },
      { key: "standards", label: "标准信息", count: 0 },
    ],
  },
  {
    key: "risk",
    label: "经营风险",
    count: 0,
    children: [
      { key: "abnormal", label: "经营异常", count: 0 },
      { key: "penalties", label: "行政处罚", count: 0 },
      { key: "tax-arrears", label: "欠税信息", count: 0 },
      { key: "tax-status", label: "纳税非正常户", count: 0 },
      { key: "tax-violations", label: "税收违法", count: 0 },
      { key: "serious-violations", label: "严重违法", count: 0 },
      { key: "deregistration", label: "简易注销", count: 0 },
      { key: "liquidation", label: "清算信息", count: 0 },
      { key: "equity-pledge", label: "股权出质", count: 0 },
      { key: "mortgage", label: "动产抵押", count: 0 },
    ],
  },
  {
    key: "litigation",
    label: "司法诉讼",
    count: 0,
    children: [
      { key: "judgments", label: "裁判文书", count: 0 },
      { key: "court-notices", label: "法院公告", count: 0 },
      { key: "hearings", label: "开庭公告", count: 0 },
      { key: "filings", label: "立案信息", count: 0 },
      { key: "auctions", label: "司法拍卖", count: 0 },
      { key: "enforcement-closed", label: "终本案件", count: 0 },
      { key: "enforced", label: "被执行人", count: 0 },
      { key: "dishonest", label: "失信被执行人", count: 0 },
    ],
  },
  {
    key: "finance",
    label: "财务数据",
    count: 3,
    children: [{ key: "financial-data", label: "财务数据", count: 3 }],
  },
  {
    key: "outreach",
    label: "营销触达",
    count: 1,
    children: [
      { key: "contacts", label: "联系方式", count: 1 },
      { key: "related-links", label: "关联链路", count: 0 },
      { key: "reachable", label: "可触达资源", count: 0 },
    ],
  },
];

export const companyChanges = [
  { id: "chg-1", date: "2025-11-08", item: "注册资本变更", before: "800 万元", after: "1,200 万元", source: "企业登记信息" },
  { id: "chg-2", date: "2024-06-12", item: "经营范围变更", before: "技术开发、技术咨询", after: "技术服务、技术开发、成果转让", source: "企业登记信息" },
  { id: "chg-3", date: "2023-09-20", item: "法定代表人变更", before: "周明", after: "林知远", source: "企业登记信息" },
  { id: "chg-4", date: "2022-03-15", item: "住所变更", before: "上海市徐汇区宜山路 900 号", after: "上海市浦东新区张江路 665 号", source: "企业登记信息" },
  { id: "chg-5", date: "2021-01-19", item: "企业名称变更", before: "上海榕萌信息技术有限公司", after: "上海榕萌科技发展有限公司", source: "企业登记信息" },
];

export const shareholders = [
  { id: "sh-1", name: "林知远", type: "自然人股东", share: "68%", contribution: "816 万元" },
  { id: "sh-2", name: "上海澄远创业投资合伙企业（有限合伙）", type: "企业法人", share: "32%", contribution: "384 万元" },
];

const newsTopics = [
  "智能制造产线完成阶段性升级",
  "与高校联合实验室开展技术交流",
  "新一代核心产品进入试点应用",
  "入选市级重点产业发展名录",
  "完成年度研发投入加计扣除申报",
  "产业链上下游协作项目签约落地",
  "获评区级企业技术中心",
  "参与制定行业团体标准",
];
const newsChannels = ["产业观察", "园区动态", "企业资讯", "政务公开"];

/** 按企业生成 3 条新闻舆情：标题、来源与日期随企业变化，日期按时间倒序。 */
export function companyNewsRows(company: CompanyRecord) {
  const base = stableHash(String(company.id), "news");
  const shortName = String(company.shortName ?? company.name ?? "企业");
  const startMonth = 7 + (base % 6);
  return Array.from({ length: 3 }, (_, index) => ({
    id: `${company.id}-news-${index + 1}`,
    date: `2026-${String(startMonth - index * 3).padStart(2, "0")}-${String(2 + ((base + index * 7) % 26)).padStart(2, "0")}`,
    title: `${shortName}${newsTopics[(base + index) % newsTopics.length]}`,
    channel: newsChannels[(base + index) % newsChannels.length],
    sentiment: "正面",
  }));
}

export const biddingRows = [
  { id: "bid-1", date: "2026-10-21", name: "智能制造产线视觉检测系统采购项目", buyer: "上海临港产业发展有限公司", amount: "860 万元", status: "中标" },
  { id: "bid-2", date: "2026-09-12", name: "工业互联网平台升级服务项目", buyer: "上海市工业技术学校", amount: "420 万元", status: "中标" },
  { id: "bid-3", date: "2026-07-28", name: "园区数字化设备运行监测项目", buyer: "上海张江高科技园区开发股份有限公司", amount: "215 万元", status: "已完成" },
];

const procurementBuyers = [
  "上海临港产业发展有限公司",
  "上海市工业技术学校",
  "上海张江高科技园区开发股份有限公司",
  "上海市智能制造推进中心",
  "上海科创产业发展集团有限公司",
  "上海临港经济发展集团有限公司",
  "上海市大数据中心",
  "上海技术交易所",
];

const procurementScopes = [
  "技术服务", "设备采购", "研发平台建设", "系统升级改造",
  "运营维护服务", "检测能力建设", "数字化改造", "技术咨询服务",
];

const procurementStatuses = ["中标", "已完成", "公示中", "招标中"];

export function companyBiddingRecords(companyId: string | number, industry: string) {
  return Array.from({ length: 26 }, (_, index) => {
    const year = 2026 - Math.floor(index / 8);
    const month = 1 + (index * 5) % 12;
    const day = 3 + (index * 7) % 25;
    const date = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const amount = 86 + ((index * 137) % 920);
    return {
      id: `${companyId}-bid-${index + 1}`,
      date,
      name: `${industry}${procurementScopes[index % procurementScopes.length]}项目（${year}年第${String(index + 1).padStart(2, "0")}批）`,
      buyer: procurementBuyers[index % procurementBuyers.length],
      amount: `${amount} 万元`,
      status: procurementStatuses[index % procurementStatuses.length],
    };
  });
}

const industryLicenses: Record<string, [string, string]> = {
  生物医药: ["药品生产许可证", "上海市药品监督管理局"],
  生命健康: ["医疗器械经营许可证", "上海市药品监督管理局"],
  集成电路: ["集成电路设计企业认定证书", "上海市经济和信息化委员会"],
  人工智能: ["信息系统安全等级保护备案证明", "上海市公安局网络安全保卫总队"],
  软件信息: ["软件企业评估证书", "上海市经济和信息化委员会"],
  数字经济: ["数据安全管理能力认证证书", "上海市经济和信息化委员会"],
  高端装备: ["特种设备制造许可证", "上海市市场监督管理局"],
  智能制造: ["智能制造能力成熟度评估证书", "上海市经济和信息化委员会"],
  新能源: ["排污许可证", "上海市生态环境局"],
  新材料: ["安全生产许可证", "上海市应急管理局"],
};
const generalLicenses: Array<[string, string]> = [
  ["质量管理体系认证", "上海质量认证中心"],
  ["进出口货物收发货人备案", "上海海关"],
  ["检验检测机构资质认定", "上海市市场监督管理局"],
  ["信息安全管理体系认证", "上海质量认证中心"],
  ["环境管理体系认证", "上海质量认证中心"],
  ["职业健康安全管理体系认证", "上海质量认证中心"],
];

/** 按企业生成 2 条行政许可：首条与行业对应，第二条、证书编号与有效期随企业变化。 */
export function companyLicenseRows(company: CompanyRecord) {
  const base = stableHash(String(company.id), "license");
  const industry = String(company.industry ?? "产业");
  const [firstName, firstAuthority] = industryLicenses[industry] ?? ["经营场所备案证明", "上海市市场监督管理局"];
  const [secondName, secondAuthority] = generalLicenses[base % generalLicenses.length];
  return [firstName, secondName].map((name, index) => {
    const key = stableHash(String(company.id), name);
    const issuedYear = 2023 + (key % 3);
    const month = String(1 + (key % 9)).padStart(2, "0");
    const day = String(10 + (key % 18)).padStart(2, "0");
    const serial = String(100000 + (key % 899999));
    return {
      id: `${company.id}-lic-${index + 1}`,
      name,
      number: index === 0 ? `沪证字第${serial}号` : `3101${serial.slice(0, 4)}-${serial.slice(-4)}`,
      authority: index === 0 ? firstAuthority : secondAuthority,
      issued: `${issuedYear}-${month}-${day}`,
      validUntil: `${issuedYear + 5}-${month}-${day}`,
    };
  });
}

export const patentRows = [
  { id: "pat-1", name: "一种面向复杂工况的视觉识别方法及系统", type: "发明专利", number: "CN202410381926.2", status: "授权", date: "2025-08-19" },
  { id: "pat-2", name: "工业设备边缘协同诊断装置", type: "实用新型", number: "CN202420093615.8", status: "授权", date: "2024-11-06" },
];

export const trademarkRows = [
  { id: "tm-1", name: "榕萌智造", number: "第 78124015 号", category: "第 9 类", status: "注册公告", date: "2025-05-21" },
];

const softwareTopics = [
  "设备运行监测平台", "智能质检数据分析系统", "产业协同管理平台", "算法模型管理软件",
  "生产计划排程系统", "供应链协同管理软件", "服务工单管理系统", "能耗分析与优化平台",
  "数据可视化分析系统", "移动端巡检应用软件", "研发项目管理系统",
];

/** 按企业生成 11 条软件著作权：名称带行业前缀且按企业错位取题，避免所有企业完全一致。 */
export function companySoftwareCopyrightRows(company: CompanyRecord) {
  const base = stableHash(String(company.id), "software");
  const industry = String(company.industry ?? "产业");
  return Array.from({ length: 11 }, (_, index) => ({
    id: `${company.id}-soft-${index + 1}`,
    name: `${industry}${softwareTopics[(base + index) % softwareTopics.length]} V${Math.floor(index / 4) + 1}.0`,
    number: `2026SR${String(118204 + ((base * 173 + index * 137) % 880000)).padStart(6, "0")}`,
    date: `202${5 - Math.floor(index / 4)}-${String((index % 9) + 1).padStart(2, "0")}-18`,
  }));
}

export const financialRows = [
  { id: "fin-2023", year: "2023 年", revenue: "286 万元", tax: "8.6 万元", research: "24 万元", staff: "18 人" },
  { id: "fin-2024", year: "2024 年", revenue: "362 万元", tax: "12.4 万元", research: "39 万元", staff: "26 人" },
  { id: "fin-2025", year: "2025 年", revenue: "486 万元", tax: "21.8 万元", research: "62 万元", staff: "34 人" },
];

export const financialTrend = [
  { year: "2023", revenue: 286, tax: 8.6, research: 24 },
  { year: "2024", revenue: 362, tax: 12.4, research: 39 },
  { year: "2025", revenue: 486, tax: 21.8, research: 62 },
];

export const contactRows = [
  { id: "contact-1", name: "林知远", position: "总经理", phone: "138****2086", channel: "企业公开信息", updated: "2026-10-16" },
  { id: "contact-2", name: "周敏", position: "招商主管", phone: "021-****-6912", channel: "园区服务记录", updated: "2026-09-08" },
];

export const supplyNodes = [
  { id: "node-center", name: "榕萌科技", role: "企业主体", region: "浦东新区", product: "工业视觉检测设备", direction: "主体" },
  { id: "node-up-1", name: "上海衡准传感技术有限公司", role: "上游供应商", region: "闵行区", product: "精密传感器", direction: "上游" },
  { id: "node-up-2", name: "苏州朗澈光电有限公司", role: "上游供应商", region: "苏州市", product: "工业镜头模组", direction: "上游" },
  { id: "node-down-1", name: "上海临港智能装备有限公司", role: "下游客户", region: "临港新片区", product: "智能装备集成", direction: "下游" },
  { id: "node-down-2", name: "杭州启元制造科技有限公司", role: "下游客户", region: "杭州市", product: "产线视觉检测", direction: "下游" },
];

export const contactCities = ["上海市", "北京市", "江苏省", "浙江省", "安徽省"];


export type CompanyRecord = Record<string, any> & { id: string | number };

export function companyContactRecords(company: CompanyRecord) {
  const companyId = String(company.id);
  const companyName = String(company.name ?? "");
  return [
    {
      ...contactRows[0],
      id: `${companyId}-contact-1`,
      name: String(company.contact ?? company.legalRepresentative ?? contactRows[0].name),
      position: "企业联系人",
      phone: String(company.phone ?? contactRows[0].phone),
      channel: "企业档案",
    },
    {
      ...contactRows[1],
      id: `${companyId}-contact-2`,
      name: company.shortName ? `${company.shortName}服务专员` : `${companyName.slice(0, 2)}服务专员`,
    },
  ];
}

/* ═══════════════ 高级筛选共用词表 ═══════════════
 * 企业画像派生（companyProfile）与高级筛选（companyFilterOptions）必须使用同一套选项，
 * 词表与档位分界统一在此导出，避免派生口径与筛选口径不一致。 */

/** 项目需求 / 项目线索 */
export const projectDemandOptions = ["购地需求", "厂房租赁", "楼宇租赁", "人力成本", "人才资源", "政策补贴", "产业匹配", "资源补贴"];
export const projectClueOptions = ["资本扩张", "战略动态", "团队扩张", "业务增长", "研发投入"];
/** 研发费用占比 / 研发人员占比 7 档 */
export const ratioBandOptions = ["不足1%", "1-3%", "3-5%", "5-10%", "10-30%", "30-50%", "50%以上"];
/** 研发费用 / 研发人员数量档位及其分界（万元 / 人） */
export const rdExpenseLevelOptions = ["低", "较低", "中等", "较高", "高"];
export const rdExpenseSteps = [0, 20, 60, 150, 300];
export const rdExpenseLevelHint = "按年度研发费用总额划分：低 20 万元以下，较低 20–60 万元，中等 60–150 万元，较高 150–300 万元，高 300 万元以上";
export const rdStaffSizeOptions = ["微型", "小型", "中型", "大型", "超大型"];
export const rdStaffSteps = [0, 5, 20, 50, 200];
export const rdStaffSizeHint = "按研发人员数量划分：微型 5 人以下，小型 5–20 人，中型 20–50 人，大型 50–200 人，超大型 200 人以上";
/** 营业额 / 集团营业额 / 净利润 / 所有者权益等级 0–12 及分界（万元） */
export const amountGradeOptions = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
export const amountGradeSteps = [0, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 500000];
export const amountGradeHint = "按年度金额划分 13 档：0 级 50 万元以下，1 级 50–100 万元，2 级 100–200 万元，3 级 200–500 万元，4 级 500–1000 万元，5 级 1000–2000 万元，6 级 2000–5000 万元，7 级 5000 万–1 亿元，8 级 1–2 亿元，9 级 2–5 亿元，10 级 5–10 亿元，11 级 10–50 亿元，12 级 50 亿元以上";
/** 纳税额 / 集团纳税额等级 G–S 及分界（万元） */
export const taxGradeOptions = ["G", "F", "E", "D", "C", "B", "A", "S"];
export const taxGradeSteps = [0, 5, 20, 50, 100, 300, 1000, 5000];
export const taxGradeHint = "按年度纳税总额划分 8 档：G 级 5 万元以下，F 级 5–20 万元，E 级 20–50 万元，D 级 50–100 万元，C 级 100–300 万元，B 级 300–1000 万元，A 级 1000–5000 万元，S 级 5000 万元以上";
/** 营业额 / 纳税额增长率 */
export const growthRateOptions = ["亏损", "0-10%", "10-20%", "20-30%", "30-40%", "40-50%"];
/** 招聘 / 招标 / 投标数量 */
export const countBandOptions = ["0-9", "10-49", "50-99", "100以上"];
export const biddingRoleOptions = ["招标方", "投标方", "中标方"];
/** 规上企业 12 项：前 7 项为已达标，后 5 项为潜在 */
export const aboveScaleOptions = [
  "规上企业", "规模以上工业", "规模以上服务业", "限额以上批发和零售业", "限额以上住宿和餐饮业", "有资质的建筑业", "房地产开发经营业",
  "潜在规上", "潜在规模以上工业", "潜在规模以上服务业", "潜在限额以上批发和零售业", "潜在限额以上住宿和餐饮业",
];
export const aboveScaleGroups: Array<{ label: string; parent: string; options: string[] }> = [
  { label: "规上企业", parent: "规上企业", options: aboveScaleOptions.slice(1, 7) },
  { label: "潜在规上", parent: "潜在规上", options: aboveScaleOptions.slice(8) },
];
/** 企业划型 / 科技类型 */
export const enterpriseScaleOptions = ["大", "中", "小", "微"];
export const techTypeModeOptions = ["包含", "不包含"];
export const techTypeOptions = ["国家高新技术企业", "科技型中小企业", "省级专精特新企业", "市级专精特新企业", "区级专精特新企业", "瞪羚企业", "创新型中小企业", "科技小巨人企业", "独角兽", "科技企业孵化器", "技术创新示范企业", "技术先进型服务企业"];
/** 上榜榜单 */
export const rankingOptions = ["中国民营企业500强", "上海企业100强", "上海制造业企业100强", "上海服务业企业100强", "高新技术企业名录", "专精特新中小企业名录", "瞪羚企业榜单", "科技小巨人培育名单"];
/** 融资轮次 / 上市板块 */
export const fundingRoundOptions = ["融资", "种子轮", "天使轮", "Pre-A轮", "A轮", "A+轮", "Pre-B轮", "B轮", "B+轮", "C轮", "C+轮", "D轮", "D+轮", "E轮", "F轮", "G轮", "H轮", "股权融资", "战略融资", "定向增发", "Pre-IPO", "基石轮", "已上市", "IPO", "新三板", "已退市/私有化", "并购/合并", "其他", "未融资"];
export const listingBoardOptions = ["上市", "主板", "中小企业板", "三板", "其他", "大宗交易系统", "创业板", "科创板", "北交所股票", "已退市"];
/** 知识产权数量区间（1-3 个含两端，其余为左开右闭：3-5 个即 4–5 个，以此类推） */
export const ipRangeOptions = ["0个", "1-3个", "3-5个", "5-10个", "10-15个", "15个以上"];
export const ipKindLabels = {
  ipClass1: "I类知识产权", ipClass2: "II类知识产权", trademark: "商标信息", patent: "专利信息",
  softwareCopyright: "软件著作权", worksCopyright: "作品著作权", website: "备案网站",
} as const;
/** 联系电话 / 注册资本 / 资本类型 / 国资类型 */
export const phoneOptions = ["有", "无"];
export const regCapitalOptions = ["100万以内", "100-200万", "200-500万", "500-1000万", "1000-5000万", "5000万以上"];
export const capitalTypeOptions = ["人民币", "外币"];
export const stateCapitalOptions = ["央企", "国有独资", "国有全资", "国有控股"];
/** 登记状态（正常 / 异常 / 其他三组） */
export const registerStatusGroups: Array<{ label: string; options: string[] }> = [
  { label: "正常状态", options: ["在营（开业）", "迁出"] },
  { label: "异常状态", options: ["注销", "吊销"] },
  { label: "其他状态", options: ["清算", "撤销", "停业"] },
];
const registerStatusRules: Array<[RegExp, string]> = [
  [/迁出/, "迁出"], [/注销|消失|消亡|停业注销/, "注销"], [/吊销/, "吊销"], [/清算/, "清算"], [/撤销/, "撤销"], [/停业/, "停业"],
];
/** 成立年限 / 参保人数 / 从业人数 */
export const establishYearsOptions = ["1年内", "1-3年", "3-5年", "5-10年", "10-15年", "15年以上"];
export const peopleBandOptions = ["0人", "1-49人", "50-99人", "100-499人", "500-999人", "1000-4999人", "5000-9999人", "10000人以上"];
/** 招聘大类（岗位类型）与小类词表 */
export const recruitMajorMap: Record<string, string[]> = {
  技术研发类: ["软件工程师", "算法工程师", "硬件工程师", "测试工程师", "数据分析师"],
  生产制造类: ["工艺工程师", "设备工程师", "质检员", "操作工", "安全员"],
  市场销售类: ["销售经理", "市场专员", "渠道经理", "客户经理", "商务拓展"],
  产品运营类: ["产品经理", "运营专员", "内容运营", "用户运营", "客服专员"],
  职能管理类: ["财务会计", "人力资源", "行政专员", "法务专员", "采购专员"],
};
export const recruitMajorOptions = Object.keys(recruitMajorMap);
export const recruitCityOptions = ["上海市", "苏州市", "杭州市", "南京市", "北京市", "深圳市", "成都市", "武汉市"];
/** 主营产品词表：按行业取 3 项，再补充通用产品与服务 */
export const productVocabulary: Record<string, string[]> = {
  生物医药: ["生物试剂", "诊断试剂盒", "实验室耗材", "发酵罐体", "纯化设备", "培养基", "制药专用设备", "医用敷料"],
  集成电路: ["芯片设计服务", "模组", "晶圆封测", "EDA 工具", "传感器芯片", "功率器件", "测试设备"],
  人工智能: ["视觉识别系统", "算法模型", "智能巡检机器人", "语音交互模块", "数据标注平台", "边缘计算盒"],
  数字经济: ["数据治理平台", "行业数据服务", "数字孪生系统", "数据可视化分析", "企业上云服务", "数据交易平台"],
  高端装备: ["数控机床", "智能装备集成", "精密减速器", "工业机器人", "轨道交通装备", "检测仪器"],
  新材料: ["高性能纤维", "电子浆料", "特种涂料", "复合材料", "功能膜材料", "高温合金"],
  新能源: ["储能系统", "动力电池模组", "充电桩", "光伏逆变器", "氢燃料电堆", "电池管理系统"],
  生命健康: ["康复辅具", "体外诊断设备", "医用耗材", "健康管理平台", "家用医疗器械", "护理用品"],
  智能制造: ["工业软件", "智能产线", "视觉检测设备", "数字孪生产线", "工业互联网平台", "自动化控制系统"],
  软件信息: ["企业管理软件", "数据中台", "信息系统集成", "运维服务", "信息安全产品", "低代码平台"],
};
const genericProducts = ["技术咨询", "系统集成", "运维保障", "方案设计", "培训服务"];

/** 营业额 / 纳税额展示区间（万元），用于推荐卡片与结果列表 */
const revenueBandSteps: Array<[number, string]> = [[100, "0-100万元"], [500, "100-500万元"], [1000, "500-1000万元"], [2000, "1000-2000万元"], [5000, "2000-5000万元"], [10000, "5000万-1亿元"], [100000, "1-10亿元"]];
const taxBandSteps: Array<[number, string]> = [[30, "0-30万元"], [100, "30-100万元"], [300, "100-300万元"], [1000, "300-1000万元"]];
const DAY_MS = 24 * 60 * 60 * 1000;
const YEAR_MS = 365.25 * DAY_MS;

/** 企业标签统一解析：兼容数组与「|、,，」分隔字符串。 */
export function companyTagList(company: CompanyRecord): string[] {
  const raw = company.tags;
  if (Array.isArray(raw)) return raw.map(String).map((tag) => tag.trim()).filter(Boolean);
  if (typeof raw === "string") return raw.split(/[|、,，]/).map((tag) => tag.trim()).filter(Boolean);
  return [];
}

/** 0–1 的稳定随机数：同一企业同一用途始终相同。 */
function stableUnit(id: string, salt: string) {
  return stableHash(id, salt) / 4294967296;
}

/** 按权重稳定抽取一个选项。 */
function stableWeighted(id: string, salt: string, table: Array<[string, number]>) {
  const total = table.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = Math.floor(stableUnit(id, salt) * total);
  for (const [option, weight] of table) {
    if (roll < weight) return option;
    roll -= weight;
  }
  return table[table.length - 1][0];
}

/** 解析注册资本文本为万元：「500 万元」「1000万」「3000000」均按万元口径返回。 */
export function parseCapitalAmount(value: unknown) {
  if (typeof value === "number") return Number.isFinite(value) && value > 0 ? value : 0;
  const text = String(value ?? "");
  const match = text.match(/\d+(?:\.\d+)?/);
  if (!match) return 0;
  const amount = Number.parseFloat(match[0]);
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  if (/亿/.test(text)) return amount * 10000;
  if (/万/.test(text)) return amount;
  return amount >= 100000 ? amount / 10000 : amount;
}

/** 解析「2010-01-01」「2015-1-10」「2015年1月10日」等日期文本。 */
function parseDateValue(value: unknown) {
  const match = String(value ?? "").match(/(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})/);
  if (!match) return null;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return Number.isNaN(date.getTime()) ? null : date;
}

/** 等级：返回不大于 value 的最后一档下标。 */
function gradeOf(value: number, steps: number[]) {
  let grade = 0;
  while (grade + 1 < steps.length && value >= steps[grade + 1]) grade += 1;
  return grade;
}

function bandLabel(value: number, steps: Array<[number, string]>, fallback: string) {
  return steps.find(([upper]) => value < upper)?.[1] ?? fallback;
}

/** 行业类别：决定规上企业达标口径（年营业额门槛，万元）。 */
type IndustryKind = "industry" | "service" | "trade" | "catering" | "construction" | "realestate";
const industryKindMap: Record<string, IndustryKind> = {
  高端装备: "industry", 智能制造: "industry", 新材料: "industry", 新能源: "industry", 集成电路: "industry", 生物医药: "industry",
  人工智能: "service", 软件信息: "service", 数字经济: "service", 生命健康: "service",
};
const nationalIndustryKinds: Array<[RegExp, IndustryKind]> = [
  [/制造|采矿|电力|燃气|水生产/, "industry"], [/建筑/, "construction"], [/房地产/, "realestate"], [/批发|零售/, "trade"], [/住宿|餐饮/, "catering"],
];
const scaleThresholds: Record<IndustryKind, number> = { industry: 2000, service: 1000, trade: 2000, catering: 200, construction: 2000, realestate: 0 };
const actualScaleTypes: Record<IndustryKind, string> = {
  industry: "规模以上工业", service: "规模以上服务业", trade: "限额以上批发和零售业", catering: "限额以上住宿和餐饮业", construction: "有资质的建筑业", realestate: "房地产开发经营业",
};
const potentialScaleTypes: Partial<Record<IndustryKind, string>> = {
  industry: "潜在规模以上工业", service: "潜在规模以上服务业", trade: "潜在限额以上批发和零售业", catering: "潜在限额以上住宿和餐饮业",
};
const fundingWeights: Record<string, number> = {
  "未融资": 40, "融资": 6, "种子轮": 3, "天使轮": 5, "A轮": 6, "A+轮": 3, "B轮": 5, "B+轮": 2, "C轮": 2, "股权融资": 7, "战略融资": 6, "定向增发": 3, "新三板": 3, "其他": 3,
};
const lateFundingRounds = ["D轮", "D+轮", "E轮", "F轮", "G轮", "H轮", "Pre-IPO"];
const softwareIndustries = ["软件信息", "数字经济", "人工智能"];

/** 高级筛选与推荐卡片所需的派生画像：全部按企业 ID 稳定派生，档案已有字段优先。 */
function companyMetrics(company: CompanyRecord, base: { revenue: number; tax: number; researchExpense: number; researchStaff: number; staff: number; industry: string }) {
  const id = String(company.id);
  const name = String(company.name ?? "");
  const industry = base.industry;
  const tags = companyTagList(company);
  const holds = (...keywords: string[]) => tags.some((tag) => keywords.some((keyword) => tag.includes(keyword)));

  // 人员规模：参保人数取档案社保人数，从业人数在其基础上按企业稳定派生
  const insuredCount = base.staff;
  const employees = insuredCount > 0
    ? insuredCount + Math.round(insuredCount * 0.55 * stableUnit(id, "employees"))
    : Math.round(4 * stableUnit(id, "employees"));

  // 注册资本（万元）与资本类型
  const parsedCapital = parseCapitalAmount(company.regCapital ?? company.registerCapital);
  const capital = parsedCapital || [100, 300, 500, 1000, 3000][stableHash(id, "capital") % 5];
  const currency = stableHash(id, "capital-type") % 10 === 0 ? "外币" : "人民币";

  // 国资类型：按企业名称中的主体特征判定，民营企业的清单为空
  const stateCapitalTypes = /中车|中铁|中建|中核|中石油|中石化|国家电网|^中国/.test(name) ? ["央企"]
    : /(开发|发展|投资|总公司|创业中心|创业园|加工区|保税区|经济技术开发区|高新技术产业开发区|建设集团)/.test(name)
      ? [/股份/.test(name) ? "国有控股" : (["国有独资", "国有全资"] as const)[stableHash(id, "state-capital") % 2]]
      : [];

  // 登记状态：取档案经营状态
  const archiveStatus = String(company.archiveStatus ?? "");
  const registerStatus = registerStatusRules.find(([pattern]) => pattern.test(archiveStatus))?.[1] ?? "在营（开业）";

  // 成立年限：取档案登记日期，缺失时按企业稳定补足
  const registerDate = parseDateValue(company.registerDate);
  const establishedYears = registerDate
    ? Math.max(0, (Date.now() - registerDate.getTime()) / YEAR_MS)
    : 1 + stableUnit(id, "years") * 19;
  const registeredAt = registerDate
    ? `${registerDate.getUTCFullYear()}-${String(registerDate.getUTCMonth() + 1).padStart(2, "0")}-${String(registerDate.getUTCDate()).padStart(2, "0")}`
    : new Date(Date.now() - establishedYears * YEAR_MS).toISOString().slice(0, 10);

  // 经营情况：增长率、净利润、所有者权益、集团口径与各等级
  const revenueGrowth = Math.round((-15 + 95 * stableUnit(id, "revenue-growth")) * 10) / 10;
  const taxGrowth = Math.round((revenueGrowth - 20 + 40 * stableUnit(id, "tax-growth")) * 10) / 10;
  const netProfit = Math.round(base.revenue * (-0.12 + 0.4 * stableUnit(id, "net-profit")) * 10) / 10;
  const equity = capital > 0
    ? Math.round(capital * (0.5 + 2 * stableUnit(id, "equity")) * 10) / 10
    : Math.round(base.revenue * 0.5 * stableUnit(id, "equity"));
  const groupFactor = stableUnit(id, "group") < 0.35 ? 1 : 2 + Math.round(stableUnit(id, "group-size") * 28);
  const groupRevenue = Math.round(base.revenue * groupFactor);
  const groupTax = Math.round(base.tax * groupFactor * 10) / 10;
  const revenueGrade = gradeOf(base.revenue, amountGradeSteps);
  const taxGrade = taxGradeOptions[gradeOf(base.tax, taxGradeSteps)];
  const groupRevenueGrade = gradeOf(groupRevenue, amountGradeSteps);
  const groupTaxGrade = taxGradeOptions[gradeOf(groupTax, taxGradeSteps)];
  const netProfitGrade = gradeOf(netProfit, amountGradeSteps);
  const equityGrade = gradeOf(equity, amountGradeSteps);
  const rdExpenseLevel = rdExpenseLevelOptions[gradeOf(base.researchExpense, rdExpenseSteps)];
  const rdStaffSize = rdStaffSizeOptions[gradeOf(base.researchStaff, rdStaffSteps)];

  // 招聘：数量参考档案招聘趋势，岗位与地区按企业稳定派生
  const recruitment = String(company.recruitment ?? "");
  const hiringCount = /增长|上升|增加/.test(recruitment) ? 10 + stableHash(id, "hiring") % 110
    : /下降|减少/.test(recruitment) ? stableHash(id, "hiring") % 6
      : recruitment ? stableHash(id, "hiring") % 25 : stableHash(id, "hiring") % 100;
  const recruitMajors = [[...recruitMajorOptions][stableHash(id, "recruit-major") % recruitMajorOptions.length]];
  if (stableUnit(id, "recruit-major-more") < 0.5) {
    const second = recruitMajorOptions[stableHash(id, "recruit-major-2") % recruitMajorOptions.length];
    if (!recruitMajors.includes(second)) recruitMajors.push(second);
  }
  const recruitMinors = [...new Set(recruitMajors.flatMap((major) => {
    const minors = recruitMajorMap[major] ?? [];
    return [minors[stableHash(id, `recruit-minor-${major}`) % minors.length]];
  }))];
  const recruitRegions = [...new Set([String(company.city ?? "上海市"), recruitCityOptions[stableHash(id, "recruit-city") % recruitCityOptions.length]])];

  // 招投标
  const bidCount = stableUnit(id, "bid-active") < 0.7 ? 10 + stableHash(id, "bid") % 140 : stableHash(id, "bid") % 10;
  const tenderCount = stableUnit(id, "tender-active") < 0.25 ? 3 + stableHash(id, "tender") % 40 : stableHash(id, "tender") % 3;
  const biddingRoles = [
    ...(tenderCount > 0 ? ["招标方"] : []),
    ...(bidCount > 0 ? ["投标方"] : []),
    ...(bidCount > 0 && stableUnit(id, "bid-win") < 0.6 ? ["中标方"] : []),
  ];

  // 规上企业：按行业年营业额门槛判定，达到门槛一半的计入潜在
  const kind = industryKindMap[industry] ?? nationalIndustryKinds.find(([pattern]) => pattern.test(industry))?.[1] ?? "service";
  const threshold = scaleThresholds[kind];
  const isAboveScale = base.revenue >= threshold;
  const isPotentialAboveScale = !isAboveScale && base.revenue >= threshold / 2 && base.staff >= 10;
  const scaleTypes = isAboveScale
    ? ["规上企业", actualScaleTypes[kind]]
    : isPotentialAboveScale ? ["潜在规上", ...(potentialScaleTypes[kind] ? [potentialScaleTypes[kind]] : [])] : [];

  // 企业划型：取档案企业规模
  const scaleText = String(company.scale ?? "");
  const scaleType = enterpriseScaleOptions.find((option) => scaleText.startsWith(option))
    ?? (base.staff >= 1000 ? "大" : base.staff >= 300 ? "中" : base.staff >= 50 ? "小" : "微");

  // 融资轮次与上市板块：标签标注上市的直接计为已上市
  const listed = holds("上市");
  const fundingRound = listed ? "已上市" : stableWeighted(id, "funding", fundingRoundOptions.map((option) => [option, fundingWeights[option] ?? 1] as [string, number]));
  const listingBoards = fundingRound === "已上市" || fundingRound === "IPO"
    ? ["上市", (["主板", "中小企业板", "创业板", "科创板", "北交所股票"] as const)[stableHash(id, "listing-board") % 5]]
    : fundingRound === "新三板" ? ["三板"] : fundingRound === "已退市/私有化" ? ["已退市"] : [];

  // 科技类型：标签对应的资质照实计入，其余资质仅在具备相应基础时按企业稳定补充
  const techTypes: string[] = [];
  if (holds("高新技术")) techTypes.push("国家高新技术企业");
  if (holds("科技型中小企业")) techTypes.push("科技型中小企业");
  if (holds("省级专精特新")) techTypes.push("省级专精特新企业");
  if (holds("市级专精特新")) techTypes.push("市级专精特新企业");
  if (holds("区级专精特新")) techTypes.push("区级专精特新企业");
  if (tags.some((tag) => tag.includes("专精特新") && !/省级|市级|区级/.test(tag))) techTypes.push("市级专精特新企业");
  if (holds("创新型中小企业")) techTypes.push("创新型中小企业");
  const highTech = holds("高新技术");
  const specialized = holds("专精特新");
  if (highTech && revenueGrowth >= 30) techTypes.push("瞪羚企业");
  if (specialized && stableUnit(id, "tech-small-giant") < 0.3) techTypes.push("科技小巨人企业");
  if (highTech && stableUnit(id, "tech-innovation") < 0.2) techTypes.push("技术创新示范企业");
  if (softwareIndustries.includes(industry) && stableUnit(id, "tech-advanced") < 0.35) techTypes.push("技术先进型服务企业");
  if (lateFundingRounds.includes(fundingRound) && scaleType === "大") techTypes.push("独角兽");
  if (stableUnit(id, "tech-incubator") < 0.04) techTypes.push("科技企业孵化器");

  // 上榜榜单
  const rankings: string[] = [];
  if (holds("高新技术")) rankings.push("高新技术企业名录");
  if (specialized) rankings.push("专精特新中小企业名录");
  if (techTypes.includes("科技小巨人企业")) rankings.push("科技小巨人培育名单");
  if (techTypes.includes("瞪羚企业")) rankings.push("瞪羚企业榜单");
  if (base.revenue >= 2000) rankings.push(kind === "industry" ? "上海制造业企业100强" : "上海服务业企业100强");
  if (base.revenue >= 3000 && stableUnit(id, "ranking-top") < 0.3) rankings.push("上海企业100强");

  // 知识产权：专利总量取档案专利数，其余按企业稳定拆分、派生
  const hasPatentField = company.patents !== undefined && company.patents !== null && company.patents !== "";
  const patentCount = hasPatentField ? Math.max(0, Number(company.patents) || 0)
    : stableUnit(id, "patent-fallback") < 0.35 ? 2 + stableHash(id, "patents") % 30 : 0;
  const layoutDesignCount = industry === "集成电路" ? stableHash(id, "layout-design") % 3 : 0;
  const inventionCount = Math.round(patentCount * (0.2 + 0.3 * stableUnit(id, "invention")));
  const designCount = stableUnit(id, "design") < 0.4 ? 1 + stableHash(id, "design") % 4 : 0;
  // I类：发明专利与集成电路布图设计；II类：实用新型与外观设计
  const ipClass1Count = inventionCount + layoutDesignCount;
  const ipClass2Count = patentCount - inventionCount + designCount;
  const trademarkCount = patentCount > 0
    ? Math.round(patentCount * (0.2 + 0.8 * stableUnit(id, "trademark")))
    : stableHash(id, "trademark") % 4;
  const softwareCopyrightCount = softwareIndustries.includes(industry) ? 4 + stableHash(id, "software") % 30 : stableHash(id, "software") % 5;
  const worksCopyrightCount = stableUnit(id, "works") < 0.6 ? 0 : 1 + stableHash(id, "works") % 12;
  const websiteCount = stableUnit(id, "website") < 0.08 ? 0 : 1 + stableHash(id, "website") % 5;

  // 主营产品：行业词表错位取 3 项，再补 2 项通用产品与服务
  const pool = productVocabulary[industry] ?? genericProducts;
  const products = [...new Set([
    ...Array.from({ length: 3 }, (_, index) => pool[(stableHash(id, "products") + index * 2) % pool.length]),
    genericProducts[stableHash(id, "products") % genericProducts.length],
    genericProducts[(stableHash(id, "products") + 2) % genericProducts.length],
  ])];

  // 卡片标签
  const growthLabel = revenueGrowth >= 50 ? "主营收入增长率超50%"
    : revenueGrowth >= 40 ? "主营收入增长率超40%"
      : revenueGrowth >= 30 ? "主营收入增长率超30%"
        : revenueGrowth >= 20 ? "主营收入增长率超20%" : "";
  const ipClass1Label = ipClass1Count > 0 ? `I类知识产权${ipClass1Count}件` : "";
  const revenueBand = bandLabel(base.revenue, revenueBandSteps, "10亿元以上");
  const taxBand = bandLabel(base.tax, taxBandSteps, "1000万元以上");
  const capitalText = `${capital}万${currency === "外币" ? "美元" : "人民币"}`;
  const hasPhone = Boolean(String(company.phone ?? "").trim() || String(company.contactPhone ?? "").trim());

  return {
    insuredCount, employees, capital, currency, capitalText, stateCapitalTypes, registerStatus, establishedYears, registeredAt,
    revenueGrowth, taxGrowth, netProfit, equity, groupFactor, groupRevenue, groupTax,
    revenueGrade, taxGrade, groupRevenueGrade, groupTaxGrade, netProfitGrade, equityGrade, rdExpenseLevel, rdStaffSize,
    hiringCount, recruitMajors, recruitMinors, recruitRegions, tenderCount, bidCount, biddingRoles,
    scaleTypes, scaleType, fundingRound, listingBoards, techTypes, rankings,
    patentCount, ipClass1Count, ipClass2Count, trademarkCount, softwareCopyrightCount, worksCopyrightCount, websiteCount,
    products, growthLabel, ipClass1Label, revenueBand, taxBand, hasPhone,
  };
}

/** 按企业档案生成稳定的补充画像，并优先采用档案中已有的字段。 */
export function companyProfile(company: CompanyRecord) {
  const index = Array.from(String(company.id)).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const staff = Math.max(0, Number(company.socialSecurity) || 0);
  const revenue = Number(company.revenue ?? Math.max(60, staff * 16));
  const researchRatio = Number(company.researchRatio ?? [3.5, 5.2, 7.8, 10.5][index % 4]);
  const researchExpense = Number(company.researchExpense ?? Math.round(revenue * researchRatio / 100));
  const researchStaff = Number(company.researchStaff ?? Math.max(1, Math.round(staff * [0.12, 0.2, 0.3][index % 3])));
  const industry = String(company.industry ?? "产业服务");
  const strategicIndustry = String(company.strategicIndustry ?? ({ "软件信息": "新一代信息技术", "数字经济": "新一代信息技术", "人工智能": "新一代信息技术", "集成电路": "新一代信息技术", "高端装备": "高端装备制造", "智能制造": "高端装备制造", "生物医药": "生物产业", "生命健康": "生物产业", "新能源": "新能源汽车", "新材料": "新材料" } as Record<string, string>)[industry] ?? "节能环保");
  const park = String(company.park ?? "");
  const developmentZone = String(company.developmentZone ?? (park.includes("张江") ? "张江高科技园区" : park.includes("临港") ? "临港新片区" : park.includes("漕河泾") ? "漕河泾开发区" : park.includes("虹桥") ? "虹桥商务区" : park.includes("金桥") ? "金桥经济技术开发区" : park.includes("外高桥") ? "外高桥保税区" : park.includes("紫竹") ? "紫竹高新技术产业开发区" : park.includes("G60") || park.includes("松江") ? "松江经济技术开发区" : ""));
  const projectDemand = String(company.projectDemand ?? projectDemandOptions[index % projectDemandOptions.length]);
  const projectClue = String(company.projectClue ?? projectClueOptions[index % projectClueOptions.length]);
  const legalRepresentative = String(company.legalRepresentative ?? company.contact ?? ["林知远", "周敏", "陈静", "李明"][index % 4]);
  const product = String(company.products ?? `${industry}相关产品与技术服务，涵盖${["系统集成", "软件平台", "运维保障", "技术咨询"][index % 4]}、${["方案设计", "设备供应", "数据服务", "培训支持"][index % 4]}及配套解决方案`);
  const tax = Number(company.taxAmount ?? Math.round(revenue * 0.045 * 10) / 10);
  return {
    revenue, researchRatio, researchExpense, researchStaff, researchStaffRatio: staff ? researchStaff / staff * 100 : 0, strategicIndustry, developmentZone, projectDemand, projectClue, legalRepresentative, product, tax, supplyChain: String(company.supplyChain ?? industry), address: String(company.address ?? ""), businessAddress: String(company.businessAddress ?? company.address ?? ""),
    ...companyMetrics(company, { revenue, tax, researchExpense, researchStaff, staff, industry }),
  };
}

export type CompanyProfile = ReturnType<typeof companyProfile>;

export function companyFinancialTrend(company: CompanyRecord) {
  const profile = companyProfile(company);
  return [0.6, 0.8, 1].map((factor, index) => ({ year: String(2023 + index), revenue: Math.round(profile.revenue * factor), tax: Math.round(profile.tax * factor * 10) / 10, research: Math.round(profile.researchExpense * factor), staff: Math.max(1, Math.round(profile.researchStaff * factor)) }));
}

export type CultivationKind = "high-tech" | "tech-sme" | "innovative-sme" | "specialized" | "above-scale";

/**
 * 企业培育候选判定（12-01 裁定 D3）：已持有对应资质的企业不在列，
 * 按规模、研发投入、知识产权与成长信号等培育特征筛选候选企业。
 */
export function cultivationSignals(row: CompanyRecord): Record<CultivationKind, boolean> {
  const tags = Array.isArray(row.tags) ? row.tags.map(String) : typeof row.tags === "string" ? row.tags.split(/[|、,，]/).map((tag) => tag.trim()).filter(Boolean) : [];
  const holds = (...names: string[]) => tags.some((tag) => names.some((name) => tag.includes(name)));
  const scale = String(row.scale ?? "");
  const smallOrMedium = ["微型", "小型", "中型"].includes(scale);
  const microOrSmall = ["微型", "小型"].includes(scale);
  const profile = companyProfile(row);
  const patents = Number(row.patents ?? 0);
  const hasIpSignal = patents > 0 || profile.researchStaffRatio >= 10;
  const hasRdSignal = profile.researchRatio >= 3;
  const growing = String(row.growth ?? "").includes("新增");
  return {
    "high-tech": !holds("高新技术企业") && hasRdSignal && hasIpSignal && profile.researchExpense >= 20,
    "tech-sme": !holds("科技型中小企业") && microOrSmall && (patents > 0 || hasRdSignal),
    "innovative-sme": !holds("创新型") && smallOrMedium && (hasIpSignal || hasRdSignal || growing),
    "specialized": !holds("专精特新") && smallOrMedium && Number(row.score ?? 0) >= 80 && (hasIpSignal || hasRdSignal),
    "above-scale": !holds("规上") && profile.revenue >= 500 && profile.revenue < 2000 && Number(row.socialSecurity ?? 0) >= 20,
  };
}


/** 按政策与企业联合哈希稳定抽取获批企业：数量与金额都随「政策 × 企业」变化，避免所有企业得到同一组结果。 */
export function policyApprovals(policy: CompanyRecord, companies: CompanyRecord[]) {
  const count = Math.max(0, Number(policy.companies) || 0);
  if (!count || !companies.length) return [];
  const policyId = String(policy.id);
  const cap = Math.min(count, companies.length);
  const size = Math.min(cap, 4 + (stableHash(policyId, "size") % Math.min(12, Math.max(1, cap - 3))));
  return companies
    .map((company) => ({ company, key: stableHash(policyId, String(company.id)) }))
    .sort((left, right) => left.key - right.key)
    .slice(0, size)
    .map(({ company, key }) => ({
      id: `${policy.id}-${company.id}`,
      companyId: company.id,
      name: String(company.name),
      district: String(company.district ?? ""),
      amount: [12, 18, 25, 32, 45, 60][key % 6],
      date: `${2023 + (key % 4)}-${String(1 + (key % 12)).padStart(2, "0")}-${String(1 + (key % 28)).padStart(2, "0")}`,
    }))
    .sort((left, right) => String(left.companyId).localeCompare(String(right.companyId)));
}
