import { useBusinessCollection } from "@/lib/useBusinessCollection";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { MetricCard } from "@/../src/components/shared/MetricCard";
import { industriesShort, parks } from "../../../src/data/mock.js";
import { streetTownRecords } from "@/lib/parksBuildingsData";
import { PageHeading, PageSection } from "@/pages/PagePrimitives";

type Row = Record<string, any> & { id: string | number };

export function ParkDetailPage() {
  const { rows, loading, source } = useBusinessCollection<Row>({ key: "youshu-parks-buildings", seed: parks, apiCollection: "parksBuildings" });
  const { id = "" } = useParams();
  // 街镇记录目前由前端补充（后端园区集合尚无街镇类别），详情页需同样能命中，否则跳转后必落「未找到园区」。
  const park = rows.find((item) => String(item.id) === id) ?? streetTownRecords.find((item) => String(item.id) === id) as Row | undefined;
  const navigate = useNavigate();
  if (!park) return <div className="business-page"><PageHeading title="园区详情" source={source} /><PageSection title={loading ? "正在加载园区" : "未找到园区"}><Button onClick={() => navigate("/parksBuildings/index")}>返回园区楼宇</Button></PageSection></div>;
  return <div className="business-page"><PageHeading title="园区详情" description="空间载体、运营概况与企业服务信息" source={source} actions={<Button variant="outline" onClick={() => navigate("/parksBuildings/index")}>返回园区楼宇</Button>} /><div className="business-metric-grid"><MetricCard title="建筑面积" value={park.area} description="园区空间规模" /><MetricCard title="楼宇数量" value={park.buildings} description="园区在管楼宇载体" /><MetricCard title="入驻企业" value={park.enterprises} description="园区经营主体" /><MetricCard title="入驻率" value={`${park.occupancy}%`} description="当前空间利用率" /></div><PageSection title={park.name} description={`${park.district} · ${park.address}`}><p>{park.intro}</p><div className="business-contact-grid"><div><span>运营负责人</span><strong>{park.manager}</strong></div><div><span>服务电话</span><strong>{park.phone}</strong></div><div><span>园区类型</span><strong>{park.type}</strong></div><div><span>产业方向</span><strong>{industriesShort.slice(0, 3).join("、")}</strong></div></div></PageSection><PageSection title="园区运营" description="可从运营台账、企业档案与走访记录继续跟进"><div className="park-operation-grid"><div><strong>园区管理台账</strong><span>维护楼宇概况、入驻率与运营负责人。</span><Button variant="outline" size="sm" onClick={() => navigate("/myCampus/campusAdmin/index")}>打开园区管理</Button></div><div><strong>企业档案</strong><span>查看入驻企业的工商、标签与服务记录。</span><Button variant="outline" size="sm" onClick={() => navigate("/myCampus/corporateArchives/index")}>打开企业档案</Button></div><div><strong>走访管理</strong><span>登记走访工单并跟踪园区诉求闭环。</span><Button variant="outline" size="sm" onClick={() => navigate("/myCampus/visitManage/index")}>打开走访管理</Button></div></div></PageSection></div>;
}
