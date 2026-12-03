import { ActionButton } from "@/app/AccessContext";
import { useBusinessCollection } from "@/lib/useBusinessCollection";
import { api } from "../../../src/api.js";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField, PageHeading, PageSection, SectionTabs } from "@/pages/PagePrimitives";
import { BellRing, Building2, ImagePlus, KeyRound, Save, ShieldCheck } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import "./SettingPage.css";

type Settings = Record<string, any> & { id: string };
const emptySettings: Settings[] = [];
const imageKeys = ["platformLogo", "miniProgramQr", "officialAccountQr", "introductionImage"] as const;
type ImageKey = (typeof imageKeys)[number];
const imagesStorageKey = "youshu-tenant-images";
function readImages(): Partial<Record<ImageKey, string>> {
  try {
    const parsed = JSON.parse(localStorage.getItem(imagesStorageKey) || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch { return {}; }
}
const defaults: Record<string, any> = {
  governmentUnit: "区级招商服务中心",
  governmentLogo: "",
  platformName: "有数计划",
  brandName: "有数计划",
  platformLogo: "",
  miniProgramQr: "",
  officialAccountQr: "",
  contactPhone: "",
  companyName: "",
  introductionImage: "",
  disclaimer: "本工作台用于政府委办局及产业园区内部招商和企业服务工作，业务数据依职责授权使用。",
  dataUpdateCycleHours: 24,
  watermarkEnabled: true,
  passwordMinLength: 12,
  requirePasswordLetter: true,
  requirePasswordNumber: true,
  sessionTimeoutMinutes: 30,
  dailyCallWarning: 10000,
  monthlyCallWarning: 200000,
  notices: { migrationAlert: true, serviceOverdue: true, visitReminder: true, accountSecurity: true },
};

function ImageUploadField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  return <FormField label={label}>
    <div className="setting-image-field">
      {value ? <img className="setting-image-preview" src={value} alt={label + "预览"} /> : <span className="setting-image-placeholder"><ImagePlus aria-hidden="true" />未上传</span>}
      <div className="setting-image-actions">
        <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>上传图片</Button>
        {value && <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>移除</Button>}
      </div>
      <input ref={fileRef} type="file" accept="image/*" className="setting-image-input" onChange={event => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;
        if (!file.type.startsWith("image/")) { toast.warning("请选择图片文件"); return; }
        if (file.size > 2 * 1024 * 1024) { toast.warning("图片大小请控制在 2MB 以内"); return; }
        const reader = new FileReader();
        reader.onload = () => onChange(String(reader.result));
        reader.onerror = () => toast.error("图片读取失败，请重试");
        reader.readAsDataURL(file);
      }} />
    </div>
  </FormField>;
}

export function SettingPage() {
  const [tab, setTab] = useState("unit");
  const collection = useBusinessCollection<Settings>({ key: "youshu-tenant-settings", seed: emptySettings, apiCollection: "tenantSettings" });
  const [draft, setDraft] = useState<Settings | null>(null);
  const [images, setImages] = useState(readImages);
  const [saving, setSaving] = useState(false);
  const base: Settings = draft ?? collection.rows.find((row) => row.id === "workspace") ?? { id: "workspace", ...defaults } as Settings;
  const saved: Settings = { ...base, ...images };
  const dirty = Boolean(draft);
  const update = (field: string, value: unknown) => {
    if ((imageKeys as readonly string[]).includes(field)) {
      const next = { ...images, [field]: String(value) };
      setImages(next);
      localStorage.setItem(imagesStorageKey, JSON.stringify(next));
      return;
    }
    setDraft({ ...saved, [field]: value });
  };
  const numberOrBlank = (event: { target: { value: string } }) => (event.target.value === "" ? "" : Number(event.target.value));
  const checkbox = (field: string, label: string, description: string) => <label className="system-setting-toggle" key={field}><span><strong>{label}</strong><small>{description}</small></span><input type="checkbox" checked={Boolean(saved[field])} onChange={(event) => update(field, event.target.checked)} /></label>;

  async function save() {
    if (Number(saved.dailyCallWarning) > Number(saved.monthlyCallWarning)) {
      toast.warning("每日预警阈值不可大于每月预警阈值");
      return;
    }
    setSaving(true);
    try {
      // 图片以 dataURL 存本地，服务端 payload 为 TEXT 列，保留原有地址字段避免超长。
      const backendRow = collection.rows.find((row) => row.id === "workspace");
      const payload: Settings = { ...saved };
      for (const key of imageKeys) payload[key] = backendRow?.[key] ?? defaults[key] ?? "";
      await api.saveConfig("tenantSettings", "workspace", payload);
      await collection.refresh();
      setDraft(null);
      window.dispatchEvent(new Event("workspace-access-changed"));
      toast.success("系统配置已保存");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "设置保存失败");
    } finally { setSaving(false); }
  }

  return <div className="business-page">
    <PageHeading title="门店装修" description="维护平台品牌、联系方式及门户展示内容" source={collection.source} actions={<>{dirty && <Badge variant="secondary">有未保存修改</Badge>}{dirty && <Button variant="ghost" onClick={() => setDraft(null)}>放弃修改</Button>}<ActionButton action="编辑" disabled={saving || collection.loading || Boolean(collection.error)} onClick={() => void save()}><Save data-icon="inline-start" />保存配置</ActionButton></>} />
    <PageSection description={collection.error || undefined}>
      <SectionTabs items={[{ key: "unit", label: "品牌配置" }, { key: "portal", label: "政务门户" }, { key: "security", label: "账号与保密" }, { key: "notice", label: "运行提醒" }]} value={tab} onChange={setTab} />
      {tab === "unit" && <div className="settings-layout"><div className="settings-form">
        {([ ["platformName", "平台名称"], ["brandName", "品牌名称"], ["platformLogo", "平台 Logo"], ["miniProgramQr", "小程序二维码"], ["officialAccountQr", "公众号二维码"], ["contactPhone", "联系电话"], ["companyName", "平台公司名称"], ["introductionImage", "平台介绍图片"] ] as const).map(([key, label]) => (imageKeys as readonly string[]).includes(key)
          ? <ImageUploadField key={key} label={label} value={String(saved[key] ?? "")} onChange={(value) => update(key, value)} />
          : <FormField key={key} label={label}><Input value={String(saved[key] ?? defaults[key] ?? "")} onChange={(event) => update(key, event.target.value)} placeholder={`请输入${label}`} /></FormField>)}
        <FormField label="政府单位名称"><Input value={saved.governmentUnit} onChange={(event) => update("governmentUnit", event.target.value)} /></FormField>
        <FormField label="单位徽标地址"><Input value={saved.governmentLogo} onChange={(event) => update("governmentLogo", event.target.value)} placeholder="可填写内部可访问的图片地址" /></FormField>
        <FormField label="数据更新周期说明"><Input type="number" min={1} max={720} value={saved.dataUpdateCycleHours} onChange={(event) => update("dataUpdateCycleHours", numberOrBlank(event))} /></FormField>
      </div><div className="tenant-preview"><span><Building2 /> 内部工作台单位标识</span>{saved.governmentLogo ? <img className="tenant-preview-logo" src={String(saved.governmentLogo)} alt="单位徽标预览" onError={(event) => { event.currentTarget.style.display = "none"; }} /> : <Building2 className="tenant-preview-mark" />}<strong>{saved.governmentUnit}</strong><p>数据更新周期约 {saved.dataUpdateCycleHours} 小时</p></div></div>}
      {tab === "portal" && <div className="settings-form settings-form--wide">
        <FormField label="政务免责声明"><Textarea rows={5} value={saved.disclaimer} onChange={(event) => update("disclaimer", event.target.value)} /></FormField>
        <p className="text-muted-foreground">免责声明将展示于内部门户的说明区域，并随运行简报保留数据范围说明。</p>
      </div>}
      {tab === "security" && <div className="system-security-grid">
        <section className="system-security-card"><span className="settings-icon"><ShieldCheck /></span><div><strong>密码复杂度</strong><p>首次登录、管理员重置和账号初始化均使用当前规则。</p></div><FormField label="最少字符数"><Input type="number" min={12} max={64} value={saved.passwordMinLength} onChange={(event) => update("passwordMinLength", Number(event.target.value))} /></FormField>{checkbox("requirePasswordLetter", "必须包含英文字母", "新密码校验规则")}{checkbox("requirePasswordNumber", "必须包含数字", "新密码校验规则")}</section>
        <section className="system-security-card"><span className="settings-icon"><KeyRound /></span><div><strong>会话与防泄密</strong><p>超时后服务端会话过期，强制下线会立即撤销该成员所有会话。</p></div><FormField label="无操作自动登出（分钟）"><Input type="number" min={5} max={240} value={saved.sessionTimeoutMinutes} onChange={(event) => update("sessionTimeoutMinutes", Number(event.target.value))} /></FormField>{checkbox("watermarkEnabled", "启用全站防泄密水印", "显示姓名、所属部门和当前时间，适用于业务页与运行简报")}</section>
      </div>}
      {tab === "notice" && <div className="settings-layout"><div className="settings-form settings-form--wide">
        <FormField label="每日接口调用预警阈值"><Input type="number" min={1} value={saved.dailyCallWarning} onChange={(event) => update("dailyCallWarning", numberOrBlank(event))} /></FormField>
        <FormField label="每月接口调用预警阈值"><Input type="number" min={1} value={saved.monthlyCallWarning} onChange={(event) => update("monthlyCallWarning", numberOrBlank(event))} /></FormField>
        <div className="settings-notice-list">{Object.entries({ migrationAlert: "迁移风险预警", serviceOverdue: "企业诉求超期督办", visitReminder: "走访工单提醒", accountSecurity: "账号安全事件" }).map(([key, label]) => checkbox(key, label, "显示在内部通知中心"))}</div>
      </div><div className="tenant-preview"><span><BellRing /> 运行提醒</span><strong>业务预警与服务运行阈值</strong><p>运行指标按系统访问审计记录汇总。</p></div></div>}
    </PageSection>
  </div>;
}
