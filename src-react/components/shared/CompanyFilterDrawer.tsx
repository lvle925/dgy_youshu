import { useId, useMemo, useState, type ReactNode } from "react";
import { CircleHelp, Plus, RotateCcw, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  CUSTOM_OPTION,
  companyFilterGroups,
  listCompanyConditions,
  mergeFilterOptions,
  removeCompanyCondition,
  type CompanyFilterRange,
  type CompanyFilterRanges,
  type CompanyFilterValue,
  type FilterField,
  type FilterGroup,
} from "@/lib/companyFilterOptions";

/**
 * 企业高级筛选抽屉（企业查询 / 商机地图共用）：右侧全高，顶部固定「已选择条件」chips 与查询 / 重置，
 * 分组标题带蓝色左侧竖线，选项为 checkbox 组或 radio 组，区间类维度带「自定义」最小 / 最大输入。
 * 抽屉内为草稿：点击「查询」才应用，直接关闭即丢弃。
 */
export function CompanyFilterDrawer({
  open,
  onOpenChange,
  value,
  ranges,
  onChange,
  onRangesChange,
  onQuery,
  title = "企业高级筛选",
  description = "组合区域、产业、研发、经营、资质、知识产权与工商信息查找目标企业",
  groups = companyFilterGroups,
  optionSources,
  extraOptions,
  onAddPark,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: CompanyFilterValue;
  ranges: CompanyFilterRanges;
  onChange: (value: CompanyFilterValue) => void;
  onRangesChange: (ranges: CompanyFilterRanges) => void;
  onQuery: () => void;
  title?: string;
  description?: string;
  groups?: FilterGroup[];
  /** 按真实数据补充的选项，键为维度 */
  optionSources?: Record<string, string[]>;
  /** 追加到固定选项之后的自定义选项（如新增园区） */
  extraOptions?: Record<string, string[]>;
  /** 提供后在「所属园区」旁显示「新增园区」按钮 */
  onAddPark?: (name: string) => void;
}) {
  // 打开时从已应用条件复制一份草稿；关闭后丢弃，下次打开重新复制
  const [draft, setDraft] = useState<CompanyFilterValue>(value);
  const [draftRanges, setDraftRanges] = useState<CompanyFilterRanges>(ranges);
  const [opened, setOpened] = useState(false);
  if (open && !opened) {
    setOpened(true);
    setDraft(value);
    setDraftRanges(ranges);
  }
  if (!open && opened) setOpened(false);

  const [parkOpen, setParkOpen] = useState(false);
  const [parkInput, setParkInput] = useState("");
  const radioPrefix = useId();
  const conditions = useMemo(() => listCompanyConditions(draft, draftRanges), [draft, draftRanges]);

  const clearRange = (key: string) => setDraftRanges((current) => {
    if (!(key in current)) return current;
    const next = { ...current };
    delete next[key];
    return next;
  });
  const toggle = (key: string, option: string) => {
    const removing = draft[key]?.includes(option);
    setDraft((current) => {
      const selected = current[key] ?? [];
      return { ...current, [key]: selected.includes(option) ? selected.filter((item) => item !== option) : [...selected, option] };
    });
    if (removing && option === CUSTOM_OPTION) clearRange(key);
  };
  // radio 组：再次点击已选项即取消；切换到非「自定义」选项时清空区间
  const selectOne = (key: string, option: string) => {
    if (option !== CUSTOM_OPTION) clearRange(key);
    setDraft((current) => ({ ...current, [key]: current[key]?.includes(option) ? [] : [option] }));
  };
  const setText = (key: string, text: string) => setDraft((current) => {
    const next = { ...current };
    if (text === "") delete next[key];
    else next[key] = [text];
    return next;
  });
  const setRange = (key: string, patch: Partial<CompanyFilterRange>) =>
    setDraftRanges((current) => ({ ...current, [key]: { min: current[key]?.min ?? "", max: current[key]?.max ?? "", ...patch } }));
  const remove = (key: string, option: string) => {
    const next = removeCompanyCondition({ value: draft, ranges: draftRanges, key, option });
    setDraft(next.value);
    setDraftRanges(next.ranges);
  };

  function submitPark() {
    const name = parkInput.trim();
    if (!name) return;
    onAddPark?.(name);
    setDraft((current) => ({ ...current, park: current.park?.includes(name) ? current.park : [...(current.park ?? []), name] }));
    setParkInput("");
    setParkOpen(false);
  }

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          showCloseButton={false}
          className="company-filter-drawer gap-0 overflow-hidden p-0 data-[side=right]:w-[min(1000px,94vw)] data-[side=right]:sm:max-w-none"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>{title}</SheetTitle>
            <SheetDescription>{description}</SheetDescription>
          </SheetHeader>
          <div className="flex shrink-0 items-start gap-3 border-b border-border px-5 py-3">
            <SheetClose render={<Button type="button" variant="ghost" size="icon-sm" aria-label="关闭高级筛选" />}>
              <X />
            </SheetClose>
            <div className="min-w-0 flex-1">
              <div className="mb-2 text-sm font-semibold text-foreground">已选择条件</div>
              <div className="flex max-h-24 flex-wrap content-start gap-1.5 overflow-y-auto">
                {conditions.length ? conditions.map((condition) => (
                  <button
                    type="button"
                    key={`${condition.key}-${condition.option}`}
                    className="chip-filter-selected-chip"
                    aria-label={`移除${condition.text}`}
                    onClick={() => remove(condition.key, condition.option)}
                  >
                    {condition.text}
                    <X aria-hidden="true" />
                  </button>
                )) : <span className="text-xs text-muted-foreground">暂无已选条件</span>}
              </div>
            </div>
            <div className="flex shrink-0 gap-2 self-center">
              <Button type="button" onClick={() => { onChange(draft); onRangesChange(draftRanges); onQuery(); }}>
                <Search data-icon="inline-start" />查询
              </Button>
              <Button type="button" variant="outline" onClick={() => { setDraft({}); setDraftRanges({}); }}>
                <RotateCcw data-icon="inline-start" />重置
              </Button>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-1">
            {groups.map((group) => (
              <section key={group.key} className="border-b border-border py-3 last:border-b-0">
                <h3 className="mb-2 border-l-[3px] border-primary pl-2.5 text-[15px] font-semibold leading-5 text-foreground">{group.label}</h3>
                <div className="flex flex-col gap-2">
                  {group.fields.map((field) => (
                    <FieldRow
                      key={field.key}
                      field={field}
                      draft={draft}
                      ranges={draftRanges}
                      radioName={`${radioPrefix}-${field.key}`}
                      options={mergeFilterOptions(field, optionSources, extraOptions)}
                      onToggle={toggle}
                      onSelectOne={selectOne}
                      onText={setText}
                      onRange={setRange}
                      onAddPark={onAddPark && field.key === "park" ? () => setParkOpen(true) : undefined}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </SheetContent>
      </Sheet>
      {onAddPark && (
        <Dialog open={parkOpen} onOpenChange={setParkOpen}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>新增园区</DialogTitle>
              <DialogDescription>新增园区将加入本次筛选条件。</DialogDescription>
            </DialogHeader>
            <Input
              value={parkInput}
              placeholder="输入园区名称"
              onChange={(event) => setParkInput(event.target.value)}
              onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); submitPark(); } }}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setParkOpen(false)}>取消</Button>
              <Button type="button" disabled={!parkInput.trim()} onClick={submitPark}>添加园区</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}

function Choice({ kind, name, label, checked, onChange }: { kind: "checkbox" | "radio"; name?: string; label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-[13px] text-foreground">
      <input type={kind} name={name} checked={checked} onChange={onChange} className="size-3.5 shrink-0 cursor-pointer accent-primary" />
      <span>{label}</span>
    </label>
  );
}

function FieldRow({ field, draft, ranges, radioName, options, onToggle, onSelectOne, onText, onRange, onAddPark }: {
  field: FilterField;
  draft: CompanyFilterValue;
  ranges: CompanyFilterRanges;
  radioName: string;
  options: string[];
  onToggle: (key: string, option: string) => void;
  onSelectOne: (key: string, option: string) => void;
  onText: (key: string, text: string) => void;
  onRange: (key: string, patch: Partial<CompanyFilterRange>) => void;
  onAddPark?: () => void;
}) {
  const selected = draft[field.key] ?? [];
  const range = ranges[field.key] ?? { min: "", max: "" };
  const isRadio = field.kind === "radio";
  const choiceList = [...options, ...(field.custom ? [CUSTOM_OPTION] : [])];
  const customActive = Boolean(field.customDate) || selected.includes(CUSTOM_OPTION);
  const modeKey = field.mode?.key ?? "";
  const mode = field.mode ? (draft[modeKey]?.[0] ?? field.mode.options[0]) : "";

  const choices = (items: string[]): ReactNode => items.map((option) => (
    <Choice
      key={option}
      kind={isRadio ? "radio" : "checkbox"}
      name={isRadio ? radioName : undefined}
      label={option}
      checked={selected.includes(option)}
      onChange={() => (isRadio ? onSelectOne(field.key, option) : onToggle(field.key, option))}
    />
  ));

  return (
    <div className="grid grid-cols-[112px_minmax(0,1fr)] items-start gap-x-3 gap-y-2 py-1.5">
      <div className="flex items-start gap-1 pt-[3px] text-[13px] text-foreground">
        <span>{field.label}：</span>
        {field.hint && (
          <span tabIndex={0} title={field.hint} aria-label={`${field.label}口径说明`} className="outline-none text-muted-foreground focus-visible:text-primary">
            <CircleHelp className="size-3.5" />
          </span>
        )}
      </div>
      <div className="min-w-0">
        {field.kind === "text" ? (
          <Input
            value={selected[0] ?? ""}
            placeholder={field.placeholder}
            aria-label={field.label}
            className="h-8 w-full max-w-xs"
            onChange={(event) => onText(field.key, event.target.value)}
          />
        ) : (
          <div className="flex flex-col gap-2">
            {field.groups ? (
              <>
                {field.groups.map((group) => {
                  const parent = group.parent;
                  return (
                    <div key={group.label} className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      {parent ? (
                        <Choice kind="checkbox" label={parent} checked={selected.includes(parent)} onChange={() => onToggle(field.key, parent)} />
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground">
                          <span className="size-3.5 rounded-[3px] border border-input bg-muted" aria-hidden="true" />
                          {group.label}
                        </span>
                      )}
                      <div className="flex flex-wrap gap-x-4 gap-y-1.5 rounded-md border border-border bg-muted/40 px-3 py-1.5">
                        {choices(group.options)}
                      </div>
                    </div>
                  );
                })}
              </>
            ) : (
              <div className="flex items-stretch gap-3">
                {field.mode && (
                  <>
                    <div className="flex flex-col justify-center gap-1">
                      {field.mode.options.map((option) => (
                        <Choice key={option} kind="radio" name={`${radioName}-mode`} label={option} checked={mode === option} onChange={() => onSelectOne(modeKey, option)} />
                      ))}
                    </div>
                    <span className="w-px bg-border" aria-hidden="true" />
                  </>
                )}
                <div className="flex min-w-0 flex-wrap content-center gap-x-4 gap-y-1.5">{choices(choiceList)}</div>
              </div>
            )}
            {field.custom && customActive && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Input
                  type="number"
                  inputMode="decimal"
                  min={field.custom.min}
                  max={field.custom.max}
                  step={field.custom.integer ? 1 : "any"}
                  aria-label={`${field.label}最小值`}
                  placeholder="最小值"
                  className="h-7 w-28 bg-muted/40"
                  value={range.min}
                  onChange={(event) => onRange(field.key, { min: event.target.value })}
                />
                <span>至</span>
                <Input
                  type="number"
                  inputMode="decimal"
                  min={field.custom.min}
                  max={field.custom.max}
                  step={field.custom.integer ? 1 : "any"}
                  aria-label={`${field.label}最大值`}
                  placeholder="最大值"
                  className="h-7 w-28 bg-muted/40"
                  value={range.max}
                  onChange={(event) => onRange(field.key, { max: event.target.value })}
                />
                <span>{field.custom.unit}</span>
              </div>
            )}
            {field.customDate && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Input type="date" aria-label={`${field.label}开始日期`} className="h-7 w-40 bg-muted/40 [&::-webkit-calendar-picker-indicator]:cursor-pointer" value={range.min} onChange={(event) => onRange(field.key, { min: event.target.value })} />
                <span>至</span>
                <Input type="date" aria-label={`${field.label}结束日期`} className="h-7 w-40 bg-muted/40 [&::-webkit-calendar-picker-indicator]:cursor-pointer" value={range.max} onChange={(event) => onRange(field.key, { max: event.target.value })} />
              </div>
            )}
            {onAddPark && (
              <div>
                <Button type="button" size="sm" onClick={onAddPark}><Plus data-icon="inline-start" />新增园区</Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
