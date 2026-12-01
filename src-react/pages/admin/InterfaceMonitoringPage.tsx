import { useState } from "react";
import { Activity, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DataTable } from "@/../src/components/shared/DataTable";
import { MetricCard } from "@/../src/components/shared/MetricCard";
import { NativeSelect, PageHeading, PageSection, SearchField, SectionTabs } from "@/pages/PagePrimitives";

type ApiKey = { id: string; name: string; key: string; created: string; status: string };
type InterfaceRecord = { id: string; name: string; category: string; price: string; status: string };
type CallRecord = { id: string; name: string; key: string; time: string; count: number; amount: string; status: string };

const initialKeys: ApiKey[] = [
  { id: "key-1", name: "招商服务", key: "ys_****_8a26", created: "2026-09-12", status: "已启用" },
  { id: "key-2", name: "企业画像", key: "ys_****_b457", created: "2026-10-08", status: "已启用" },
];

const interfaces: InterfaceRecord[] = [
  { id: "api-1", name: "企业工商信息查询", category: "企业数据", price: "0.20 元/次", status: "已开通" },
  { id: "api-2", name: "政策匹配查询", category: "政策服务", price: "0.12 元/次", status: "已开通" },
  { id: "api-3", name: "产业链关联查询", category: "产业数据", price: "0.30 元/次", status: "已开通" },
];

const priceByInterface = [0.2, 0.12, 0.3];
const today = new Date();
const calls: CallRecord[] = Array.from({ length: 18 }, (_, index) => {
  const callDate = new Date(today);
  callDate.setDate(today.getDate() - Math.floor(index / 3));
  const date = callDate.toLocaleDateString("sv-SE");
  const interfaceIndex = index % interfaces.length;
  const count = [38, 24, 31][index % 3];
  const amount = (count * priceByInterface[interfaceIndex]).toFixed(2);
  return {
    id: `call-${index + 1}`,
    name: interfaces[interfaceIndex].name,
    key: initialKeys[Math.floor(index / 3) % initialKeys.length].name,
    time: `${date} ${String(9 + index % 8).padStart(2, "0")}:${index % 2 ? "40" : "20"}`,
    count,
    amount: `${amount} 元`,
    status: index % 11 === 10 ? "部分失败" : "成功",
  };
});

function readKeys(): ApiKey[] {
  try {
    const saved = JSON.parse(localStorage.getItem("interface-keys") || "null");
    return Array.isArray(saved) ? saved : initialKeys;
  } catch {
    return initialKeys;
  }
}

export function InterfaceMonitoringPage() {
  const [tab, setTab] = useState("calls");
  const [keyword, setKeyword] = useState("");
  const [keyFilter, setKeyFilter] = useState("");
  const [keys, setKeys] = useState(readKeys);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [createdKey, setCreatedKey] = useState("");
  const todayKey = today.toLocaleDateString("sv-SE");
  const monthKey = todayKey.slice(0, 7);
  const todayCalls = calls.filter((row) => row.time.startsWith(todayKey)).reduce((sum, row) => sum + row.count, 0);
  const monthCalls = calls.filter((row) => row.time.startsWith(monthKey)).reduce((sum, row) => sum + row.count, 0);
  const totalCalls = 158_642 + monthCalls;

  function addKey() {
    if (!name.trim()) return toast.warning("请填写密钥名称");
    const random = Array.from(crypto.getRandomValues(new Uint8Array(12)), (value) => value.toString(16).padStart(2, "0")).join("");
    const fullKey = `ys_${random}`;
    const next = [...keys, { id: crypto.randomUUID(), name: name.trim(), key: `ys_****_${random.slice(-4)}`, created: new Date().toLocaleDateString("sv-SE"), status: "已启用" }];
    localStorage.setItem("interface-keys", JSON.stringify(next));
    setKeys(next);
    setCreatedKey(fullKey);
    setName("");
  }

  const shownCalls = calls.filter((row) => (!keyword || row.name.includes(keyword)) && (!keyFilter || row.key === keyFilter));

  return <div className="business-page">
    <PageHeading title="接口计费" description="查看接口调用记录、已开通服务与接口密钥" actions={<Button onClick={() => { setCreatedKey(""); setOpen(true); }}><Plus data-icon="inline-start" />新增密钥</Button>} />
    <div className="business-metric-grid">
      <MetricCard title="今日调用" value={todayCalls.toLocaleString()} description="当日接口调用次数" icon={<Activity />} emphasis="primary" />
      <MetricCard title="本月调用" value={monthCalls.toLocaleString()} description="本月接口调用次数" />
      <MetricCard title="累计调用" value={totalCalls.toLocaleString()} description="接口累计调用次数" />
      <MetricCard title="本月计费金额" value={`${calls.filter((row) => row.time.startsWith(monthKey)).reduce((sum, row) => sum + Number.parseFloat(row.amount), 0).toFixed(2)} 元`} description="按接口调用量与单价汇总" />
    </div>
    <PageSection title="接口服务">
      <SectionTabs value={tab} onChange={setTab} items={[{ key: "calls", label: "调用记录", count: calls.length }, { key: "interfaces", label: "已开通接口", count: interfaces.length }, { key: "keys", label: "接口密钥", count: keys.length }]} />
      {tab === "calls" && <>
        <div className="business-toolbar"><SearchField value={keyword} onChange={setKeyword} placeholder="搜索接口名称" /><NativeSelect label="密钥" value={keyFilter} onChange={setKeyFilter} options={keys.map((item) => item.name)} /></div>
        <DataTable data={shownCalls} openRowDetails={false} columns={[{ key: "name", header: "接口名称" }, { key: "key", header: "接口密钥" }, { key: "time", header: "调用时间", sortable: true }, { key: "count", header: "调用次数", sortable: true }, { key: "amount", header: "计费金额" }, { key: "status", header: "调用状态" }]} />
      </>}
      {tab === "interfaces" && <DataTable data={interfaces} openRowDetails={false} columns={[{ key: "name", header: "接口名称" }, { key: "category", header: "服务类型" }, { key: "price", header: "计费单价" }, { key: "status", header: "状态" }]} />}
      {tab === "keys" && <DataTable data={keys} openRowDetails={false} columns={[{ key: "name", header: "密钥名称" }, { key: "key", header: "接口密钥" }, { key: "created", header: "创建日期", sortable: true }, { key: "status", header: "状态" }]} />}
    </PageSection>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader><DialogTitle>新增接口密钥</DialogTitle><DialogDescription>{createdKey ? "请保存本次显示的密钥。" : "填写密钥名称以创建接口调用凭证。"}</DialogDescription></DialogHeader>
        {createdKey ? <Input readOnly value={createdKey} aria-label="新建密钥" /> : <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="密钥名称" />}
        <DialogFooter>{createdKey ? <Button onClick={() => setOpen(false)}>完成</Button> : <><Button variant="outline" onClick={() => setOpen(false)}>取消</Button><Button onClick={addKey}>创建</Button></>}</DialogFooter>
      </DialogContent>
    </Dialog>
  </div>;
}
