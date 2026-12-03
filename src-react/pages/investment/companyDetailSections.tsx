import type { ReactNode } from "react";
import { Building2, Network } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import type { FactRow, SupplyNode } from "@/lib/companyDetailContent";

export function SectionTitle({ label, count, actions }: { label: string; count?: number; actions?: ReactNode }) {
  return (
    <div className="cd-section-head">
      <h3>{label}{count !== undefined && <Badge variant={count === 0 ? "outline" : "secondary"}>{count}</Badge>}</h3>
      {actions && <div className="cd-section-actions">{actions}</div>}
    </div>
  );
}

export function EmptySection({ label }: { label: string }) {
  return (
    <div className="business-empty-hint">
      <Building2 aria-hidden="true" />
      <strong>{label}暂无可展示记录</strong>
      <span>该企业当前没有相关记录。</span>
    </div>
  );
}

export function DateRange({
  from,
  to,
  onFrom,
  onTo,
  fromPlaceholder = "开始日期",
  toPlaceholder = "结束日期",
}: {
  from: string;
  to: string;
  onFrom: (value: string) => void;
  onTo: (value: string) => void;
  fromPlaceholder?: string;
  toPlaceholder?: string;
}) {
  return (
    <div className="cd-date-range">
      <Input type="date" value={from} aria-label={fromPlaceholder} onChange={(event) => onFrom(event.target.value)} />
      <span aria-hidden="true">→</span>
      <Input type="date" value={to} aria-label={toPlaceholder} onChange={(event) => onTo(event.target.value)} />
    </div>
  );
}

/** 工商信息三列键值表：每行 1–3 组「登记事项 / 登记信息」，经营范围独占整行。 */
export function KeyValues({ rows }: { rows: FactRow[] }) {
  return (
    <div className="cd-keyvalues">
      {rows.map((row) => (
        <div className="cd-keyvalues-row" data-wide={row.wide ? "true" : undefined} key={row.id}>
          {row.cells.map((cell) => (
            <div className="cd-keyvalues-cell" key={cell.label}>
              <span>{cell.label}</span>
              <strong>{cell.value}</strong>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** 股权树状图：股东 → 持股比例 → 企业主体。 */
export function EquityTree({
  companyName,
  shareholders,
}: {
  companyName: string;
  shareholders: Array<{ id: string; name: string; type: string; share: string }>;
}) {
  return (
    <div className="cd-equity">
      <div className="cd-equity-holders">
        {shareholders.map((holder) => (
          <article key={holder.id}>
            <Network aria-hidden="true" />
            <strong>{holder.name}</strong>
            <small>{holder.type}</small>
          </article>
        ))}
      </div>
      <div className="cd-equity-links" aria-hidden="true">
        {shareholders.map((holder) => (
          <span key={holder.id}><i /><em>{holder.share}</em></span>
        ))}
      </div>
      <div className="cd-equity-target">
        <Building2 aria-hidden="true" />
        <strong>{companyName}</strong>
        <small>企业主体</small>
      </div>
      <p>股权穿透展示至直接股东层级，关联关系按登记信息汇总。</p>
    </div>
  );
}

function NodeColumn({ nodes, tone }: { nodes: SupplyNode[]; tone: "up" | "down" }) {
  return (
    <div className="cd-chain-nodes" data-tone={tone}>
      {nodes.map((node) => (
        <article key={node.id}>
          <strong>{node.name}</strong>
          <span>{node.count} 家企业</span>
        </article>
      ))}
    </div>
  );
}

function ChainConnector({ label, reverse }: { label: string; reverse?: boolean }) {
  return (
    <div className="cd-chain-connector" data-reverse={reverse ? "true" : undefined}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {[16, 50, 84].map((y) => (
          <path key={y} d={reverse ? `M0 50 C 45 50, 55 ${y}, 100 ${y}` : `M0 ${y} C 45 ${y}, 55 50, 100 50`} />
        ))}
      </svg>
      <span>{label}</span>
    </div>
  );
}

/** 供应链链路图：上游原料节点 → 生产原料 → 上游 → 主体产品 → 下游 → 产品应用 → 下游节点。 */
export function SupplyChainGraph({
  product,
  companyLabel,
  upstream,
  downstream,
}: {
  product: string;
  companyLabel: string;
  upstream: SupplyNode[];
  downstream: SupplyNode[];
}) {
  return (
    <div className="cd-chain">
      <NodeColumn nodes={upstream} tone="up" />
      <ChainConnector label="生产原料" />
      <span className="cd-chain-stage" data-tone="up">上游</span>
      <div className="cd-chain-main">
        <strong>{product}</strong>
        <span>{companyLabel}</span>
      </div>
      <span className="cd-chain-stage" data-tone="down">下游</span>
      <ChainConnector label="产品应用" reverse />
      <NodeColumn nodes={downstream} tone="down" />
    </div>
  );
}