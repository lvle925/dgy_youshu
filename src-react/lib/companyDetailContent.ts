import {
  companyBiddingRecords,
  companyChanges,
  companyContactRecords,
  parseCapitalAmount,
  productVocabulary,
  stableHash,
  type CompanyRecord,
  type CompanyProfile,
} from "./companyDetailData";

export type FactCell = { label: string; value: string };
export type FactRow = { id: string; cells: FactCell[]; wide?: boolean };
export type SupplyNode = { id: string; name: string; count: number };

const streetTowns = ["九江街道", "梧桐街道", "张江镇", "金桥镇", "川沙新镇", "莘庄镇", "南翔镇", "江湾镇", "五角场街道", "龙华街道"];
const areaCodes = ["21", "10", "25", "512", "571", "551"];
const changeItems = ["章程备案(含合伙协议)", "高级管理人员备案(董事、监事、经理等)", "市场主体类型变更", "投资人(股权)变更", "经营范围变更", "注册资本变更", "住所变更", "法定代表人变更", "企业名称变更", "经营期限变更"];
const recruitPositions = ["业务员", "cnc技术员", "ipqc检验员", "机加工产品主播", "工艺工程师", "设备维护工程师", "质量工程师", "生产计划员", "嵌入式软件工程师", "销售经理"];
const salaryBands = ["3-4K", "3-5K", "3-8K", "4-6K", "6-10K", "8-12K", "10-15K"];
const educations = ["学历不限", "高中", "大专", "本科", "硕士"];
const experiences = ["经验不限", "1-3年", "3-5年", "5-10年"];
const bidProvinces = ["上海市", "湖南省", "江苏省", "浙江省", "北京市", "广东省", "黑龙江省", "安徽省"];
const bidTypes = ["中标公告", "招标公告", "询价公告", "变更公告"];
const contactRegions = ["上海-上海", "北京-北京", "天津-天津", "广东-深圳", "重庆-重庆", "湖南-永州", "江苏-苏州", "浙江-杭州"];
const contactCarriers = ["中国电信", "中国移动", "中国联通"];
const contactChannels = ["顺企网", "随你带", "阿土伯", "钉钉企典", "生态环境公示网", "黄页88", "官方网站", "中国黄页网"];
const certificateNames = ["高新技术企业证书", "科技型中小企业入库登记", "专精特新中小企业认定", "质量管理体系认证证书", "知识产权管理体系认证证书", "绿色工厂评价证书"];
const certificateStatuses = ["有效", "即将到期", "已到期"];
const websiteNatures = ["企业", "事业单位", "社会团体"];
const trademarkCategories = ["第 9 类", "第 7 类", "第 35 类", "第 42 类"];

const supplyMaterials: Record<string, string[]> = {
  集成电路: ["晶圆", "电子气体", "光刻胶", "封装基板"],
  生物医药: ["原料药", "医用辅料", "培养基", "诊断酶"],
  生命健康: ["医用高分子", "传感元件", "精密结构件", "灭菌包装"],
  人工智能: ["算力模组", "图像传感器", "边缘计算盒", "标注数据集"],
  数字经济: ["云资源", "数据接口", "服务器整机", "安全组件"],
  高端装备: ["铸件", "精密轴承", "伺服电机", "数控系统"],
  智能制造: ["工业相机", "精密传感器", "控制器", "线缆组件"],
  新材料: ["基础树脂", "功能助剂", "金属粉体", "纤维原丝"],
  新能源: ["正极材料", "隔膜", "电解液", "结构壳体"],
  软件信息: ["基础软件", "云主机", "中间件", "开发工具链"],
};
const supplyApplications: Record<string, string[]> = {
  集成电路: ["消费电子", "汽车电子", "工业控制", "通信设备"],
  生物医药: ["医院制剂", "第三方检测", "医药流通", "科研服务"],
  生命健康: ["康复机构", "家用医疗", "体检中心", "养老服务"],
  人工智能: ["智慧园区", "工业质检", "城市治理", "智慧零售"],
  数字经济: ["政务平台", "产业大脑", "企业上云", "数据运营"],
  高端装备: ["轨道交通", "航空航天", "汽车制造", "能源装备"],
  智能制造: ["智能产线", "数字车间", "产线集成", "运维服务"],
  新材料: ["新能源部件", "电子封装", "建筑节能", "环保设备"],
  新能源: ["储能电站", "充电网络", "整车配套", "分布式光伏"],
  软件信息: ["行业信息化", "企业管理", "运维外包", "平台运营"],
};
const genericMaterials = ["金属结构件", "电子元器件", "工业软件", "包装材料"];
const genericApplications = ["整机装备", "行业解决方案", "运维服务", "渠道分销"];

function pick<T>(pool: T[], seed: number) {
  return pool[seed % pool.length];
}

function shortCity(company: CompanyRecord) {
  return String(company.city ?? "上海市").replace(/市$/, "");
}

/** 乡镇/街道：档案缺该字段时按企业稳定补充，供基础信息双列展示。 */
export function companyStreetTown(company: CompanyRecord) {
  return String(company.streetTown ?? pick(streetTowns, stableHash(String(company.id), "street")));
}

/** 工商电话：登记电话按掩码展示，明文不在前端合成。 */
export function companyBusinessPhone(company: CompanyRecord) {
  if (company.businessPhone) return String(company.businessPhone);
  const seed = stableHash(String(company.id), "phone");
  return `0${pick(areaCodes, seed)}-****-${String(1000 + (seed % 8999))}`;
}

/** 工商信息三列键值表：与原版登记事项口径一致，经营范围独占整行。 */
export function companyRegistrationFacts(company: CompanyRecord, profile: CompanyProfile): FactRow[] {
  const capital = parseCapitalAmount(company.regCapital);
  const registerDate = String(company.registerDate ?? "待补充");
  const code = String(company.code ?? "待补充");
  return [
    { id: "reg-code", cells: [{ label: "统一社会信用代码", value: code }] },
    { id: "reg-type", cells: [{ label: "企业类型名称", value: String(company.companyType ?? `${company.scale ?? "有限责任"}企业`) }] },
    {
      id: "reg-person",
      cells: [
        { label: "法人代表", value: profile.legalRepresentative },
        { label: "经营状态", value: String(company.businessStatus ?? "在营（开业）") },
        { label: "成立时间", value: registerDate },
      ],
    },
    {
      id: "reg-capital",
      cells: [
        { label: "注册资本", value: String(company.regCapital ?? "待补充") },
        { label: "核准日期", value: String(company.approvalDate ?? "2026-10-25") },
        { label: "国标行业", value: String(company.industry ?? "产业服务") },
      ],
    },
    {
      id: "reg-org",
      cells: [
        { label: "组织机构类型", value: "企业" },
        { label: "组织机构代码", value: code.length >= 17 ? code.slice(8, 17) : code },
        { label: "战略新兴行业", value: profile.strategicIndustry },
      ],
    },
    {
      id: "reg-staff",
      cells: [
        { label: "参保人数", value: String(Number(company.socialSecurity ?? 0)) },
        { label: "经营期限", value: `${registerDate}至无固定期限` },
        { label: "登记机关", value: String(company.registrationAuthority ?? `${company.district ?? "上海市"}市场监督管理局`) },
      ],
    },
    { id: "reg-scope", wide: true, cells: [{ label: "经营范围", value: String(company.businessScope ?? "") || "经营范围待补充" }] },
    { id: "reg-paid", cells: [{ label: "实缴资本", value: `${Math.round(capital * 0.82)} 万元` }, { label: "所属园区", value: String(company.park ?? "未登记园区") }, { label: "乡镇/街道", value: companyStreetTown(company) }] },
  ];
}

/** 工商变更：前 5 条沿用登记信息口径，其余按企业稳定补充，条数与一级角标一致。 */
export function companyChangeRows(company: CompanyRecord, profile: CompanyProfile) {
  const seed = stableHash(String(company.id), "changes");
  const capital = parseCapitalAmount(company.regCapital) || 800;
  const streets = ["祖冲之路 1500 号", "金科路 2966 号", "桂平路 333 号", "哈雷路 866 号", "宜山路 900 号", "莘建东路 201 号"];
  const shiftMonths = (date: string, months: number) => {
    const [year, month, day] = date.split("-").map(Number);
    const total = year * 12 + (month - 1) - months;
    return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  };
  const base = companyChanges.map((row, index) => {
    const before = index === 0 ? `${Math.max(50, Math.round(capital * 0.67 / 10) * 10)} 万元`
      : index === 2 ? pick(["周明", "陈建国", "王志强", "刘建华"], seed)
      : index === 3 ? `${company.city ?? "上海市"}${company.district ?? "浦东新区"}${pick(streets, seed + index)}`
      : index === 4 ? `${company.shortName ?? "企业"}信息技术有限公司`
      : row.before;
    const after = index === 0 ? String(company.regCapital ?? "待补充")
      : index === 2 ? profile.legalRepresentative
      : index === 3 ? String(company.address ?? "待补充")
      : index === 4 ? String(company.name ?? "待补充")
      : row.after;
    return { id: `${company.id}-change-${index + 1}`, date: shiftMonths(row.date, seed % 24), item: row.item, before, after };
  });
  const extra = Array.from({ length: 3 + (seed % 10) }, (_, index) => {
    const key = stableHash(String(company.id), "change-extra", String(index));
    const item = pick(changeItems, key);
    const date = shiftMonths("2026-05-15", 6 + (key % 60));
    const person = () => pick(["周明", "陈建国", "王志强", "刘建华", "周敏", "陈静"], key);
    const address = () => `${company.city ?? "上海市"}${company.district ?? "浦东新区"}${pick(streets, key)}`;
    const pair = (): [string, string] => {
      if (item.includes("资本")) return [`${Math.max(50, Math.round(capital * 0.5))} 万元`, String(company.regCapital ?? "待补充")];
      if (item.includes("名称")) return [`${company.shortName ?? "企业"}信息技术有限公司`, String(company.name ?? "待补充")];
      if (item.includes("住所")) return [address(), String(company.address ?? "待补充")];
      if (item.includes("法定代表人") || item.includes("高级管理人员")) return [person(), profile.legalRepresentative];
      if (item.includes("经营范围")) return ["技术开发、技术咨询", String(company.businessScope ?? "技术服务、技术开发、成果转让").slice(0, 60)];
      if (item.includes("市场主体类型")) return ["有限责任公司(自然人投资或控股)", String(company.companyType ?? "有限责任公司(自然人独资)")];
      if (item.includes("投资人")) return [`${company.shortName ?? "企业"}投资合伙企业（有限合伙）`, profile.legalRepresentative];
      if (item.includes("经营期限")) return [`${company.registerDate ?? "2010-01-01"}至2030-12-31`, `${company.registerDate ?? "2010-01-01"}至无固定期限`];
      return ["无", `${date}启用公司新章程`];
    };
    const [before, after] = pair();
    return { id: `${company.id}-change-x${index + 1}`, date, item, before, after };
  });
  return [...base, ...extra].sort((a, b) => b.date.localeCompare(a.date)).map((row, index) => ({ ...row, index: index + 1 }));
}

/** 股东信息：持股比例、认缴 / 实缴与认缴出资日期，供股东表与股权树共用。 */
export function companyShareholderRows(company: CompanyRecord, profile: CompanyProfile) {
  const capital = parseCapitalAmount(company.regCapital);
  const seed = stableHash(String(company.id), "shareholder");
  return [
    { id: `${company.id}-sh-1`, name: profile.legalRepresentative, type: "自然人股东", share: "68.00%", subscribed: `${Math.round(capital * 0.68)}.00万元`, paid: `${Math.round(capital * 0.68 * 0.8)}.00万元`, subscribeDate: `2029-${String(1 + (seed % 12)).padStart(2, "0")}-05` },
    { id: `${company.id}-sh-2`, name: `${company.shortName ?? "企业"}投资合伙企业（有限合伙）`, type: "企业法人", share: "32.00%", subscribed: `${Math.round(capital * 0.32)}.00万元`, paid: "", subscribeDate: `2029-${String(1 + ((seed + 5) % 12)).padStart(2, "0")}-05` },
  ];
}

/** 招聘动态：状态筛选（不限 / 有效 / 已失效）+ 8 列。 */
export function companyRecruitmentRows(company: CompanyRecord) {
  const seed = stableHash(String(company.id), "recruit");
  const city = shortCity(company);
  return Array.from({ length: 6 + (seed % 20) }, (_, index) => {
    const key = stableHash(String(company.id), "recruit-row", String(index));
    const month = 1 + ((seed + index * 3) % 10);
    return {
      id: `${company.id}-job-${index + 1}`,
      index: index + 1,
      date: `2026-${String(month).padStart(2, "0")}-${String(1 + ((key + index) % 27)).padStart(2, "0")}`,
      position: pick(recruitPositions, key + index),
      salary: pick(salaryBands, key),
      education: pick(educations, key + 1),
      experience: pick(experiences, key + 2),
      location: city,
      status: index % 4 === 3 ? "已失效" : "有效",
    };
  });
}

/** 招投标：在既有采购记录上补省份地区 / 信息类型 / 中标方，供三组筛选与列结构使用。 */
export function companyBidRows(company: CompanyRecord) {
  const seed = stableHash(String(company.id), "bid");
  return companyBiddingRecords(company.id, String(company.industry ?? "产业")).map((row, index) => {
    const key = stableHash(String(company.id), "bid-row", String(index));
    return {
      ...row,
      index: index + 1,
      province: pick(bidProvinces, key + seed),
      type: pick(bidTypes, key),
      winner: String(company.name ?? ""),
      related: row.buyer,
    };
  });
}

/** 联系方式：联系方式 / 联系人 / 关键人 / 地区 / 运营商 / 职位 / 来源，号码保持掩码。 */
export function companyContactDetailRows(company: CompanyRecord) {
  const seed = stableHash(String(company.id), "contact");
  const base = companyContactRecords(company).map((row, index) => ({
    id: row.id,
    phone: String(row.phone),
    name: index === 0 ? `${String(row.name).slice(0, 1)}*` : String(row.name),
    keyPerson: index === 0 ? "关键人" : "",
    region: pick(contactRegions, seed),
    carrier: pick(contactCarriers, seed),
    position: index === 0 ? "高管" : String(row.position),
    channel: String(row.channel),
  }));
  const extra = Array.from({ length: 4 + (seed % 4) }, (_, index) => {
    const key = stableHash(String(company.id), "contact-row", String(index));
    const mobile = index % 3 !== 2;
    return {
      id: `${company.id}-contact-x${index + 1}`,
      phone: mobile ? `1${pick(["35", "38", "50", "80", "33"], key)}****${String(1000 + (key % 8999))}` : `0${pick(areaCodes, key)}-${String(1000 + (key % 8999))}${String(100 + (key % 899))}`,
      name: index % 2 === 0 ? `${String(company.contact ?? company.legalRepresentative ?? "企").slice(0, 1)}*` : "",
      keyPerson: "",
      region: pick(contactRegions, key + 1),
      carrier: mobile ? pick(contactCarriers, key + 2) : "",
      position: "",
      channel: pick(contactChannels, key + 3),
    };
  });
  return [...base, ...extra];
}

/** 备案网站：登记时间区间筛选 + 网站名称 / 网址 / 性质 / 备案号。 */
export function companyWebsiteRows(company: CompanyRecord) {
  const seed = stableHash(String(company.id), "website");
  const slug = String(company.shortName ?? company.name ?? "enterprise").replace(/[^A-Za-z0-9]/g, "").toLowerCase() || "enterprise";
  return Array.from({ length: 1 + (seed % 2) }, (_, index) => ({
    id: `${company.id}-web-${index + 1}`,
    name: index === 0 ? String(company.name ?? "企业官网") : `${company.shortName ?? "企业"}服务平台`,
    url: `www.${slug}${index ? "-service" : ""}.com`,
    nature: pick(websiteNatures, seed + index),
    number: `沪ICP备${String(10000000 + (seed % 89999999))}号-${index + 1}`,
    date: `202${3 + ((seed + index) % 3)}-${String(1 + ((seed + index) % 12)).padStart(2, "0")}-12`,
  }));
}

/** 资质证书：证书状态 + 发布区间筛选。 */
export function companyCertificateRows(company: CompanyRecord) {
  const seed = stableHash(String(company.id), "certificate");
  return Array.from({ length: 3 + (seed % 3) }, (_, index) => {
    const key = stableHash(String(company.id), "certificate-row", String(index));
    const year = 2022 + ((key + index) % 4);
    return {
      id: `${company.id}-cert-${index + 1}`,
      name: pick(certificateNames, key + index),
      number: `GR${year}${String(100000 + (key % 899999))}`,
      status: pick(certificateStatuses, key),
      issued: `${year}-${String(1 + (key % 12)).padStart(2, "0")}-18`,
      authority: String(company.registrationAuthority ?? `${company.district ?? "上海市"}科学技术委员会`),
    };
  });
}

/** 商标信息：国际分类筛选 + 商标名称 / 状态 / 申请注册号 / 申请日期 / 国际分类。 */
export function companyTrademarkDetailRows(company: CompanyRecord) {
  const seed = stableHash(String(company.id), "trademark");
  return Array.from({ length: 1 + (seed % 3) }, (_, index) => ({
    id: `${company.id}-tm-${index + 1}`,
    name: `${company.shortName ?? company.name ?? "企业"}${index ? "智造" : "品牌"}`,
    status: index % 2 ? "注册公告" : "等待实质审查",
    number: `第 ${70000000 + ((seed * 137 + index * 911) % 9999999)} 号`,
    date: `202${4 + ((seed + index) % 2)}-${String(1 + ((seed + index) % 12)).padStart(2, "0")}-21`,
    category: pick(trademarkCategories, seed + index),
  }));
}

/** 供应链节点 / 产品 chips 用短产品名，避免整句经营范围文案进入标签与链路图。 */
export function companyShortProduct(company: CompanyRecord) {
  const pool = productVocabulary[String(company.industry ?? "")] ?? [];
  if (!pool.length) return String(company.industry ?? "产业服务");
  return pool[stableHash(String(company.id), "chip") % pool.length];
}

/** 供应链链路图：上游原料节点 → 主体产品 → 下游应用节点，节点带企业数。 */
export function companySupplyGraph(company: CompanyRecord) {
  const industry = String(company.industry ?? "产业");
  const seed = stableHash(String(company.id), "supply");
  const products = productVocabulary[industry] ?? [];
  const product = products[seed % Math.max(1, products.length)] ?? String(company.products ?? "主营产品").split("，")[0];
  const materials = supplyMaterials[industry] ?? genericMaterials;
  const applications = supplyApplications[industry] ?? genericApplications;
  const nodes = (pool: string[], salt: string): SupplyNode[] => pool.slice(0, 3).map((name, index) => ({
    id: `${company.id}-${salt}-${index + 1}`,
    name,
    count: 3 + (stableHash(String(company.id), salt, name) % 88),
  }));
  const upstream = nodes(materials, "up");
  const downstream = nodes(applications, "down");
  return {
    product,
    upstream,
    downstream,
    upstreamTotal: upstream.reduce((sum, node) => sum + node.count, 0),
    downstreamTotal: downstream.reduce((sum, node) => sum + node.count, 0),
  };
}

export const recruitmentStatusOptions = ["有效", "已失效"];
export const bidProvinceOptions = bidProvinces;
export const bidTypeOptions = bidTypes;
export const shareholderTypeOptions = ["自然人股东", "企业法人"];
export const contactRegionOptions = contactRegions;
export const contactCarrierOptions = contactCarriers;
export const certificateStatusOptions = certificateStatuses;
export const trademarkCategoryOptions = trademarkCategories;