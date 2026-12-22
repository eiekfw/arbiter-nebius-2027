"use client";

import { useEffect, useRef } from "react";
import { KeyRound, ShieldCheck, X } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";

export interface RuntimeKeyConfig {
  nebiusApiKey: string;
  nebiusBaseUrl: string;
  nanoModel: string;
  superModel: string;
  tavilyApiKey: string;
  composioApiKey: string;
  forceDemo: boolean;
}

interface ApiSettingsDialogProps {
  open: boolean;
  onClose: () => void;
  config: RuntimeKeyConfig;
  onChange: (next: RuntimeKeyConfig) => void;
  dict: Dictionary;
  serverEnv: {
    nebiusConfigured: boolean;
    tavilyConfigured: boolean;
    composioConfigured: boolean;
  };
}

export function ApiSettingsDialog({
  open,
  onClose,
  config,
  onChange,
  dict,
  serverEnv,
}: ApiSettingsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Progressive enhancement light-dismiss fallback where closedby="any" is unavailable
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if ("closedBy" in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    const onDown = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) dialog.close();
    };
    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="api-settings-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = "";
        onClose();
      }}
      {...({ closedby: "any" } as Record<string, string>)}
    >
      <div className="flex items-center justify-between border-b border-[var(--rule-hairline)] bg-[var(--sheet-subtle)] px-5 py-3.5">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-[var(--signal-cobalt)]" aria-hidden="true" />
          <h1 id="api-settings-title" className="text-base font-semibold text-[var(--ink-primary)]">
            {dict.settingsTitle}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label={dict.settingsCloseAria}
          className="cursor-pointer rounded-[4px] p-1 text-[var(--ink-secondary)] hover:bg-[#dfe8f2] hover:text-[var(--ink-primary)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <form
        method="dialog"
        className="space-y-4 overflow-y-auto p-5"
        onSubmit={() => {
          onClose();
        }}
      >
        <div className="flex items-start gap-2.5 rounded-[4px] border border-[#c2d5ee] bg-[#eef4fc] p-3 text-xs text-[var(--ink-primary)]">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--signal-cobalt)]"
            aria-hidden="true"
          />
          <p className="leading-relaxed">{dict.settingsSecurityNote}</p>
        </div>

        {/* Execution Mode Override */}
        <label className="flex cursor-pointer items-center justify-between rounded-[4px] border border-[var(--rule-hairline)] bg-[var(--sheet-subtle)] px-3.5 py-2.5">
          <div>
            <div className="text-xs font-semibold text-[var(--ink-primary)]">
              {dict.settingsSimToggle}
            </div>
            <div className="text-[11px] text-[var(--ink-secondary)]">{dict.settingsSimDesc}</div>
          </div>
          <input
            type="checkbox"
            checked={config.forceDemo}
            onChange={(e) => onChange({ ...config, forceDemo: e.target.checked })}
            className="h-4 w-4 accent-[var(--signal-cobalt)]"
          />
        </label>

        {/* Nebius Token Factory */}
        <div className="space-y-3 rounded-[4px] border border-[var(--rule-hairline)] p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--ink-primary)]">
              {dict.settingsNebiusSection}
            </span>
            <span className="text-[11px] text-[var(--ink-tertiary)]">
              {serverEnv.nebiusConfigured
                ? dict.settingsServerEnvActive
                : dict.settingsBrowserKeyOptional}
            </span>
          </div>

          <div>
            <label htmlFor="nebius-key" className="block text-xs text-[var(--ink-secondary)]">
              NEBIUS_API_KEY
            </label>
            <input
              id="nebius-key"
              type="password"
              autoFocus
              value={config.nebiusApiKey}
              onChange={(e) => onChange({ ...config, nebiusApiKey: e.target.value })}
              placeholder={
                serverEnv.nebiusConfigured ? dict.settingsServerEnvActive : "v1.CmMK..."
              }
              className="mt-1 w-full rounded-[4px] border border-[var(--rule-hairline)] px-3 py-1.5 font-mono text-xs"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="nano-model" className="block text-xs text-[var(--ink-secondary)]">
                {dict.settingsNanoModel}
              </label>
              <input
                id="nano-model"
                type="text"
                value={config.nanoModel}
                onChange={(e) => onChange({ ...config, nanoModel: e.target.value })}
                className="mt-1 w-full rounded-[4px] border border-[var(--rule-hairline)] px-2.5 py-1.5 font-mono text-[11px]"
              />
            </div>

            <div>
              <label htmlFor="super-model" className="block text-xs text-[var(--ink-secondary)]">
                {dict.settingsSuperModel}
              </label>
              <input
                id="super-model"
                type="text"
                value={config.superModel}
                onChange={(e) => onChange({ ...config, superModel: e.target.value })}
                className="mt-1 w-full rounded-[4px] border border-[var(--rule-hairline)] px-2.5 py-1.5 font-mono text-[11px]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="nebius-url" className="block text-xs text-[var(--ink-secondary)]">
              {dict.settingsBaseUrl}
            </label>
            <input
              id="nebius-url"
              type="url"
              value={config.nebiusBaseUrl}
              onChange={(e) => onChange({ ...config, nebiusBaseUrl: e.target.value })}
              className="mt-1 w-full rounded-[4px] border border-[var(--rule-hairline)] px-2.5 py-1.5 font-mono text-[11px]"
            />
          </div>
        </div>

        {/* Tavily & Composio */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-[4px] border border-[var(--rule-hairline)] p-3.5">
            <label htmlFor="tavily-key" className="block text-xs font-semibold text-[var(--ink-primary)]">
              {dict.settingsTavilyLabel}
            </label>
            <input
              id="tavily-key"
              type="password"
              value={config.tavilyApiKey}
              onChange={(e) => onChange({ ...config, tavilyApiKey: e.target.value })}
              placeholder={serverEnv.tavilyConfigured ? dict.settingsServerEnvActive : "tvly-..."}
              className="mt-1.5 w-full rounded-[4px] border border-[var(--rule-hairline)] px-2.5 py-1.5 font-mono text-xs"
            />
          </div>

          <div className="rounded-[4px] border border-[var(--rule-hairline)] p-3.5">
            <label
              htmlFor="composio-key"
              className="block text-xs font-semibold text-[var(--ink-primary)]"
            >
              {dict.settingsComposioLabel}
            </label>
            <input
              id="composio-key"
              type="password"
              value={config.composioApiKey}
              onChange={(e) => onChange({ ...config, composioApiKey: e.target.value })}
              placeholder={serverEnv.composioConfigured ? dict.settingsServerEnvActive : "cmp_..."}
              className="mt-1.5 w-full rounded-[4px] border border-[var(--rule-hairline)] px-2.5 py-1.5 font-mono text-xs"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[var(--rule-hairline)] pt-3.5">
          <button
            type="submit"
            value="save"
            className="cursor-pointer rounded-[4px] bg-[var(--signal-cobalt)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--signal-cobalt-hover)]"
          >
            {dict.settingsSaveBtn}
          </button>
        </div>
      </form>
    </dialog>
  );
}
