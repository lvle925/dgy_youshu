import { useState } from "react";
import { MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SpatialMap, type GeoPosition } from "@/components/SpatialMap";
import { companyProfile } from "@/lib/companyDetailData";
import { api } from "../../../src/api.js";

type CompanyRow = Record<string, unknown> & { id: string | number };

export function CompanySummary({ row }: { row: CompanyRow }) {
  const [locationOpen, setLocationOpen] = useState(false);
  const [position, setPosition] = useState<GeoPosition | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const companyName = String(row.name ?? "");
  const profile = companyProfile(row);
  const address = profile.address || "地址待补充";
  const businessAddress = profile.businessAddress || "地址待补充";
  const tags = Array.isArray(row.tags) ? row.tags.map(String) : [];
  const facts = [
    ["法人代表", profile.legalRepresentative],
    ["注册资本", String(row.regCapital ?? "待补充")],
    ["成立日期", String(row.registerDate ?? "待补充")],
    ["统一社会信用代码", String(row.code ?? "待补充")],
    ["注册地址", address],
    ["经营地址", businessAddress],
    ["主营产品", profile.product],
    ["经营范围", String(row.businessScope ?? `从事${row.industry ?? "产业"}领域内的技术开发、技术咨询、技术服务与技术转让，相关产品的研发、销售及维护。`)],
  ] as const;
  const [productsOpen, setProductsOpen] = useState(false);
  const [scopeOpen, setScopeOpen] = useState(false);

  async function openLocation() {
    setLocationOpen(true);
    setPosition(null);
    const lng = Number(row.officeLng ?? row.lng);
    const lat = Number(row.officeLat ?? row.lat);
    if (Number.isFinite(lng) && Number.isFinite(lat) && lng !== 0 && lat !== 0) {
      setPosition([lng, lat]);
      return;
    }
    if (!profile.businessAddress) return;
    setLocationLoading(true);
    try {
      const result = await api.geoGeocode(profile.businessAddress, String(row.city ?? "上海市"));
      if (result?.found && Number.isFinite(result.lng) && Number.isFinite(result.lat)) setPosition([result.lng, result.lat]);
    } catch {
      setPosition(null);
    } finally {
      setLocationLoading(false);
    }
  }

  return (
    <>
      <section className="company-profile-card" aria-label="企业工商档案">
        <div className="company-profile-heading">
          <div className="business-company-mark">{companyName.slice(0, 1)}</div>
          <div className="company-profile-title">
            <div className="company-profile-name-row">
              <h2>{companyName}</h2>
              <Badge variant="secondary">{String(row.businessStatus ?? "在营（开业）")}</Badge>
            </div>
            <p>{String(row.industry ?? "产业服务")} · {String(row.district ?? "地区待补充")} · 统一社会信用代码 {String(row.code ?? "待补充")}</p>
            <div className="company-profile-tags">
              <Badge variant="outline">{String(row.scale ?? "微型")}企业</Badge>
              <Badge variant="outline">主营收入增长率超 20%</Badge>
              <Badge variant="outline">II 类知识产权 1 件</Badge>
              {tags.slice(0, 2).map((tag) => <Badge key={tag} variant="outline">{tag}</Badge>)}
            </div>
          </div>
        </div>
        <dl className="company-profile-facts">
          {facts.map(([label, value]) => {
            const expandable = label === "主营产品" || label === "经营范围";
            const expanded = label === "主营产品" ? productsOpen : scopeOpen;
            const setExpanded = label === "主营产品" ? setProductsOpen : setScopeOpen;
            const showLocation = label === "经营地址";
            return (
              <div className="company-profile-fact" key={label}>
                <dt>{label}</dt>
                <dd data-expanded={expanded || undefined}>
                  {showLocation && <MapPin aria-hidden="true" />}
                  <span className={expandable && !expanded ? "company-fact-clamp" : undefined}>{value}</span>
                  {showLocation && <Button variant="link" size="sm" onClick={() => void openLocation()}>地图定位</Button>}
                  {expandable && <Button variant="link" size="sm" onClick={() => setExpanded(!expanded)}>{expanded ? "收起" : "展开"}</Button>}
                </dd>
              </div>
            );
          })}
        </dl>
      </section>
      <Dialog open={locationOpen} onOpenChange={setLocationOpen}>
        <DialogContent className="company-location-dialog">
          <DialogHeader>
            <DialogTitle>经营地址</DialogTitle>
            <DialogDescription>{businessAddress}</DialogDescription>
          </DialogHeader>
          {position ? <SpatialMap compact useRealBaseMap mapCenter={position} focusPosition={position} parks={[{ id: String(row.id), name: companyName, district: String(row.district ?? ""), industry: String(row.industry ?? ""), enterprises: 1, position }]} onSelect={() => undefined} /> : <div className="business-empty-hint">{locationLoading ? "正在定位地址" : "该地址暂无可用坐标"}</div>}
        </DialogContent>
      </Dialog>
    </>
  );
}
