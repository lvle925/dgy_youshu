import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentCity } from "@/app/CityContext";
import { allowsRoute, useAllowedAction, usePrincipal } from "@/app/AccessContext";
import { PageHeading, PageSection, FormField, InlineError } from "@/pages/PagePrimitives";
import { useBusinessCollection } from "@/lib/useBusinessCollection";
import { api } from "../../../src/api.js";

type Script = { id: string; city: string; opening: string; qa: string; ending: string };
const empty: Script[] = [];
const steps = [
  { field: "opening", title: "开场话术" },
  { field: "qa", title: "常见问题与回答" },
  { field: "ending", title: "结束话术" },
] as const;
const views = [
  ["外呼任务", "/business/aiOutbound/tasks"],
  ["通话记录", "/business/aiOutbound/records"],
  ["数据看板", "/business/aiOutbound/dashboard"],
];

export function OutboundSetup({ title, children }: { title: string; children: ReactNode }) {
  const { city } = useCurrentCity();
  const principal = usePrincipal();
  const location = useLocation();
  const data = useBusinessCollection({ key: "youshu-ai-scripts", seed: empty, apiCollection: "aiScripts" });
  const script = data.rows.find(row => row.city === city);
  const [editing, setEditing] = useState(false);
  const canCreate = useAllowedAction("新增");
  const canEdit = useAllowedAction("编辑");
  const blocked = !script || editing;
  return <div className="business-page">
    <PageHeading title={title} description={city + " · AI 外呼中心"} source={data.source}
      actions={script && !editing && canEdit ? <Button variant="outline" onClick={() => setEditing(true)}>编辑话术</Button> : undefined} />
    <nav aria-label="AI 外呼视图" className="outbound-view-switch os-glass-card">
      {views.filter(([, path]) => allowsRoute(principal, path)).map(([name, path]) =>
        <Button key={path} variant={location.pathname === path ? "default" : "ghost"} render={<Link to={path} />}>{name}</Button>)}
    </nav>
    {data.error ? <PageSection title="话术配置读取失败" error={data.error} onRetry={() => void data.refresh()} />
      : data.loading ? <PageSection title="正在读取话术配置"><div className="business-loading"><Skeleton className="h-5 w-1/4" /><Skeleton className="h-24 w-full" /></div></PageSection>
      : <>
        {blocked && <InlineError message={script ? "当前正在编辑话术，下方为既有任务与通话数据。" : "当前城市尚未配置外呼话术，任务与通话数据按现有记录展示。"} />}
        {script && !editing ? null : (script ? canEdit : canCreate) ? <ScriptStepper key={city} city={city} existing={script} onSave={async () => { await data.refresh(); setEditing(false); }} onCancel={script ? () => setEditing(false) : undefined} />
          : <PageSection title="等待配置话术" description="请联系具备话术配置权限的成员完成配置。" />}
        {children}
      </>}
  </div>;
}

function ScriptStepper({ city, existing, onSave, onCancel }: {
  city: string;
  existing?: Script;
  onSave: () => Promise<void>;
  onCancel?: () => void;
}) {
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [script, setScript] = useState(existing ?? {
    city,
    opening: "",
    qa: "我们可以为您匹配" + city + "的政策、园区载体和产业链合作资源。",
    ending: "感谢您的时间，稍后将由专员与您联系。",
  });
  const [openings, setOpenings] = useState<string[]>(() => {
    try {
      const parsed = JSON.parse(existing?.opening || "[]");
      if (Array.isArray(parsed) && parsed.length) return parsed;
    } catch { /* 旧版单条开场话术按纯文本读取 */ }
    return [existing?.opening || ""];
  });
  const [qaItems, setQaItems] = useState<Array<{ question: string; answer: string }>>(() => {
    try {
      const parsed = JSON.parse(existing?.qa || "[]");
      return Array.isArray(parsed) && parsed.length ? parsed : [{ question: "可以提供哪些服务？", answer: existing?.qa || "我们可以匹配政策、园区载体和产业合作资源。" }];
    } catch { return [{ question: "可以提供哪些服务？", answer: existing?.qa || "" }]; }
  });
  const current = steps[step];
  return <PageSection title="配置 AI 外呼话术" description="确认三个环节后，开放当前地区的任务、通话记录与数据看板。">
    <ol className="outbound-steps">{steps.map(({ field, title }, index) => <li aria-current={index === step ? "step" : undefined} key={field}>
      <button type="button" onClick={() => { setStep(index); setError(""); }}>{index + 1} · {title}</button>
    </li>)}</ol>
    <form className="grid gap-4" onSubmit={async event => {
      event.preventDefault();
      if (saving) return;
      const emptyStep = current.field === "qa" ? qaItems.some(item => !item.question.trim() || !item.answer.trim())
        : current.field === "opening" ? openings.some(item => !item.trim())
        : !script[current.field].trim();
      if (emptyStep) {
        setError(`${current.title}不能为空，请补充后再继续。`);
        return;
      }
      setError("");
      if (step < steps.length - 1) { setStep(step + 1); return; }
      setSaving(true);
      try {
        await api.saveConfig("aiScripts", city, { ...script, opening: JSON.stringify(openings), qa: JSON.stringify(qaItems) });
        await onSave();
        toast.success("外呼话术已保存");
      } catch (cause) { toast.error(cause instanceof Error ? cause.message : "保存失败"); }
      finally { setSaving(false); }
    }}>
      {current.field === "qa" ? <div className="outbound-qa-list">{qaItems.map((item, index) => <div key={index} className="outbound-qa-item"><FormField label={`问题 ${index + 1}`} required><Input value={item.question} maxLength={100} onChange={event => setQaItems(currentItems => currentItems.map((entry, i) => i === index ? { ...entry, question: event.target.value } : entry))} /><small>{item.question.length}/100</small></FormField><FormField label="回答" required><Textarea rows={3} maxLength={200} value={item.answer} onChange={event => setQaItems(currentItems => currentItems.map((entry, i) => i === index ? { ...entry, answer: event.target.value } : entry))} /><small>{item.answer.length}/200</small></FormField><Button type="button" variant="outline" disabled={qaItems.length === 1} onClick={() => setQaItems(currentItems => currentItems.filter((_, i) => i !== index))}>删除</Button></div>)}<Button type="button" variant="outline" onClick={() => setQaItems(currentItems => [...currentItems, { question: "", answer: "" }])}>添加常见 QA</Button></div>
        : current.field === "opening" ? <div className="outbound-qa-list">{openings.map((item, index) => <div key={index} className="outbound-qa-item"><FormField label={`开场话术 ${index + 1}`} required><Textarea rows={3} maxLength={100} value={item} onChange={event => setOpenings(currentItems => currentItems.map((entry, i) => i === index ? event.target.value : entry))} /><small>{item.length}/100</small></FormField><Button type="button" variant="outline" disabled={openings.length === 1} onClick={() => setOpenings(currentItems => currentItems.filter((_, i) => i !== index))}>删除</Button></div>)}<Button type="button" variant="outline" onClick={() => setOpenings(currentItems => [...currentItems, ""])}>新增话术</Button></div>
        : <FormField label={current.title} required><Textarea key={current.field} value={script[current.field]} onChange={event => setScript({ ...script, [current.field]: event.target.value })} required rows={5} maxLength={4000} /></FormField>}
      <InlineError message={error} />
      <div className="outbound-preview">
        <strong>话术预览</strong>
        {steps.map(({ field, title }) => <div key={field}><span>{title}</span><p>{field === "qa" ? qaItems.map(item => `${item.question} ${item.answer}`).join("；") : field === "opening" ? openings.filter(Boolean).join("；") || "（未填写）" : script[field] || "（未填写）"}</p></div>)}
      </div>
      <div className="business-toolbar">
        {step > 0 && <Button type="button" variant="outline" onClick={() => setStep(step - 1)}>上一步</Button>}
        {onCancel && <Button type="button" variant="ghost" onClick={onCancel}>取消</Button>}
        <Button type="submit" disabled={saving}>{step < steps.length - 1 ? "下一步" : saving ? "保存中…" : "保存并开放外呼中心"}</Button>
      </div>
    </form>
  </PageSection>;
}
