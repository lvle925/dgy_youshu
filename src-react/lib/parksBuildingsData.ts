export type ParkCategory = "开发区" | "街镇" | "产业园区" | "产业载体";

type ParkRecord = Record<string, unknown> & { id: string | number };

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
