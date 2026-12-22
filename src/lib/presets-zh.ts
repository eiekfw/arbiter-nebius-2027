import { buildDispatchDrafts } from "./composio";
import type { Locale } from "./i18n";
import { buildDynamicDemoDossier, CASE_PRESETS, type CasePreset } from "./presets";
import type { DossierReport, EntityType } from "./types";

const ZH_SHORT_LABELS: Record<string, string> = {
  "hyperscale-fp4": "AI 新創基準稽核",
  "omniflow-oss": "開源供應鏈審計",
  "sovereign-gpu-rfp": "GPU 雲端 RFP 查核",
};

const ZH_CLAIMS_CONTEXT: Record<string, string> = {
  "hyperscale-fp4":
    "宣稱在 Llama-3.3-70B 上吞吐量比 TensorRT-LLM 快 10 倍且零精度損失、完全 Apache-2.0 開源，並已取得 SOC 2 Type II 認證。",
  "omniflow-oss":
    "宣稱所有不受信任工具皆於密閉微虛擬機隔離執行、預設零對外遙測回傳，且核心與所有官方插件皆採 MIT 授權。",
  "sovereign-gpu-rfp":
    "宣稱提供相容 OpenAI API 的 NVIDIA Nemotron 3 混合 MoE 無伺服器推論服務，並於歐洲與美國具備 InfiniBand GPU 叢集部署選項。",
};

const ZH_DOSSIER_OVERRIDES: Record<
  string,
  Partial<Pick<DossierReport, "target" | "executiveSummary" | "keyRedFlag" | "reasoningTrace">> & {
    claims: Array<{
      id: string;
      claim: string;
      prosecutorArgument: string;
      defenseArgument: string;
      rulingSummary: string;
      recommendedAction: string;
    }>;
  }
> = {
  "hyperscale-fp4": {
    target: "VeloCore 推論引擎 v2（FP4 執行期）",
    executiveSummary:
      "VeloCore 所宣稱的 10 倍吞吐量增速，實為將高併發（batch 256）FP4 數據與未批次化的 PyTorch FP16 基準比較所致。獨立評測顯示 FP4 量化在 GSM8K/GPQA 推理任務上出現 3.1 至 4.4 個百分點的準確度下滑，且其核心 CUDA 算子庫實際採用 BSL-1.1 條款而非純 Apache-2.0。",
    keyRedFlag:
      "核心 FP4 量化算子實際受限於 BSL-1.1 商業託管條款（至 2030 年才轉開源），與行銷宣稱的純 Apache-2.0 開源直接矛盾。",
    reasoningTrace:
      "階段 2（Nemotron 3 Nano 30B-A3B）於 410ms 內拆解出 4 條可證偽主張。階段 3（Nemotron 3 Super 120B MoE）逐一比對 GitHub LICENSE.md（S-03）、Trust Center 合規公告（S-04）與 arXiv 獨立量化研究（S-02）。因授權誤導（嚴重度：極高）與基準線不對等（嚴重度：高），綜合可信度評分為 44/100（高風險警示）。",
    claims: [
      {
        id: "C-01",
        claim: "在 Llama-3.3-70B 上吞吐量超越 TensorRT-LLM 達 10 倍。",
        prosecutorArgument:
          "廠商自己的附錄（S-01）揭露對照組其實是 batch=1 的原生 PyTorch FP16，並非 TensorRT-LLM。NVIDIA 官方同條件 FP4 基準（S-05）顯示兩者差距僅約 6%。",
        defenseArgument:
          "VeloCore 透過自研融合 GEMM 算子，在 H200 大批次場景下確實能達到極高的原始 tokens/sec。",
        rulingSummary:
          "10 倍加速屬於不對等基準的誤導性比較；與調優後的 TensorRT-LLM 相比僅具微幅優勢。",
        recommendedAction:
          "採購前要求廠商於目標 p95 TTFT 條件下，提供與 TensorRT-LLM NVFP4 同條件的延遲-吞吐量柏拉圖曲線。",
      },
      {
        id: "C-02",
        claim: "激進 FP4 量化下維持零準確度損失。",
        prosecutorArgument:
          "獨立預印本評測（S-02）證實未經 QAT 的後訓練 FP4 在多步驟數學（GSM8K-Hard）下滑 3.6 分、程式碼修復下滑 4.1 分。",
        defenseArgument:
          "一般知識選擇題 MMLU 確實在 FP16 誤差 0.9% 以內，業界常以「近無損」描述。",
        rulingSummary:
          "「近無損」僅適用於知識選擇題；複雜多步驟推理與程式碼生成存在顯著精度衰退。",
        recommendedAction:
          "以內部黃金測試集（特別是結構化 JSON 工具呼叫與程式碼測試）實測 FP8 與 FP4 輸出差異。",
      },
      {
        id: "C-03",
        claim: "全專案採 Apache-2.0 開源授權，可無限制商用。",
        prosecutorArgument:
          "LICENSE.md 的 commit 9f4c2a1（S-03）明載 /csrc/fp4_gemm 核心算子受 BSL-1.1 限制至 2030 年，僅外層 Python 封裝採 Apache-2.0。",
        defenseArgument:
          "原始碼公開於 GitHub，供非競爭性質的內部研究與評估免費使用。",
        rulingSummary:
          "行銷文宣將混合商業授權誤述為純 Apache-2.0，直接導入正式環境將衍生重大法務風險。",
        recommendedAction:
          "暫緩正式導入，交由法務審閱 BSL-1.1 附加使用條款或要求廠商出具書面商業算子授權。",
      },
      {
        id: "C-04",
        claim: "已取得企業級雲端推論所需的 SOC 2 Type II 認證。",
        prosecutorArgument:
          "廠商 Trust Center（S-04）顯示目前僅完成 SOC 2 Type I，Type II 仍在 6 個月觀察期內，預計 2027 年 Q2 才取得。",
        defenseArgument:
          "完成 Type I 代表控制設計已通過初期審查，且已有稽核機構進行持續追蹤。",
        rulingSummary:
          "屬於提前宣告的合規主張；Type I 僅驗證單一時點設計，不足以代表 Type II 持續運作合規。",
        recommendedAction:
          "索取 SOC 2 Type I 過渡證明書，並於合約 SLA 明訂 2027 Q2 前交付 Type II 報告之條款。",
      },
    ],
  },
  "omniflow-oss": {
    target: "OmniFlow-Agent v4.2（GitHub 自主執行框架）",
    executiveSummary:
      "OmniFlow-Agent v4.2 確實維持乾淨的 MIT 授權且核心團隊修補漏洞迅速，具備工程導入潛力。然而其預設本地執行器在偵測不到 Docker/Firecracker 時會靜默降級回宿主子程序執行，且匿名使用遙測屬於預設開啟（opt-out），部署前需強制加上硬化參數。",
    keyRedFlag:
      "缺少 STRICT_ISOLATION=1 時，執行器會靜默降級為宿主機子程序並繼承環境變數，存在憑證外洩風險。",
    reasoningTrace:
      "階段 2（Nemotron 3 Nano）自專案資訊拆解出 3 條資安與授權主張。階段 3（Nemotron 3 Super 120B）透過 deps.dev（S-04）確認 MIT 授權無污染，但於 sandbox.ts（S-01）發現 fail-open 沙盒降級行為，並於 Issue #1842（S-03）確認啟動遙測封包。綜合評分 67/100（審慎評估）。",
    claims: [
      {
        id: "C-01",
        claim: "對所有不受信任的代理工具呼叫強制套用密閉微虛擬機隔離。",
        prosecutorArgument:
          "檢視 sandbox.ts（S-01）可見：當 FIRECRACKER_BIN 未設定且無法連線 DOCKER_HOST 時，系統僅印出警告並降級為 child_process.spawn。",
        defenseArgument:
          "Firecracker 與 Docker 隔離驅動皆真實實作，且近期符號連結逃逸漏洞（S-02）於 18 小時內即修補完成。",
        rulingSummary:
          "經明確組態硬化後具備良好隔離能力，但預設行為屬於「失效開放（fail-open）」而非「失效關閉」，極易誤設。",
        recommendedAction:
          "於 CI/CD 部署清單強制鎖定 STRICT_ISOLATION=1，並以清除敏感環境變數的臨時 Firecracker 沙盒執行。",
      },
      {
        id: "C-02",
        claim: "預設零對外遙測回傳，可直接支援隔離網路環境。",
        prosecutorArgument:
          "GitHub Issue #1842（S-03）證實 CLI 啟動時預設會向 metrics.omniflow.dev 傳送雜湊主機 ID 與已載入插件清單，需手動設定 OMNIFLOW_NO_TELEMETRY=1 關閉。",
        defenseArgument:
          "遙測內容不含提示詞或客戶資料，且關閉開關運作正常。",
        rulingSummary:
          "預設開啟（opt-out）與「預設零遙測」宣稱不符，可能觸發企業出口防火牆告警。",
        recommendedAction:
          "於基礎容器映像預設寫入 OMNIFLOW_NO_TELEMETRY=1，並在網路策略層封鎖 metrics.omniflow.dev。",
      },
      {
        id: "C-03",
        claim: "核心執行器與官方插件皆採純 MIT 開源授權。",
        prosecutorArgument:
          "官方命名空間以外的社群第三方插件未納入維護團隊的授權掃描範圍。",
        defenseArgument:
          "SPDX 依賴審計報告（S-04）驗證根套件、14 個官方轉接器與 68 個間接依賴均無 GPL/AGPL 傳染性授權。",
        rulingSummary:
          "官方發行版本的授權宣稱完全屬實，符合企業法務導入門檻。",
        recommendedAction:
          "核可核心與官方轉接器進入內部私有套件庫；另行建立第三方社群插件授權審查流程。",
      },
    ],
  },
  "sovereign-gpu-rfp": {
    target: "Nebius AI Cloud + NVIDIA Nemotron 3 Token Factory 架構",
    executiveSummary:
      "官方技術文件與架構規格交叉確認：Nebius Token Factory 提供相容 OpenAI 標準的推論端點，直接託管 NVIDIA Nemotron 3 Nano（30B-A3B）與 Nemotron 3 Super（120B-A12B）混合 MoE 模型，底層由部署於歐美多區的 Nebius AI Cloud InfiniBand GPU 叢集支撐。",
    keyRedFlag:
      "未發現重大風險紅旗；高併發正式上線前建議確認區域端點配額上限與各模型速率限制。",
    reasoningTrace:
      "階段 2（Nemotron 3 Nano）拆解出 3 條基礎設施與相容性主張。階段 3（Nemotron 3 Super 120B）依據 Nebius Token Factory 文件（S-01）、NVIDIA Nemotron 架構規格（S-02）與雲端區域資料（S-03）全部佐證通過。最終可信度指數 91/100（核可通過）。",
    claims: [
      {
        id: "C-01",
        claim: "提供相容 OpenAI 標準的無伺服器 API，直接呼叫 NVIDIA Nemotron 3 Nano 與 Super。",
        prosecutorArgument:
          "不同第三方路由器對模型 ID 大小寫略有差異，工程團隊需鎖定 Nebius 官方目錄確切識別碼。",
        defenseArgument:
          "Nebius Token Factory 文件（S-01）與 NVIDIA 規格（S-02）證實支援標準 /v1/chat/completions、SSE 串流與結構化 JSON 輸出。",
        rulingSummary:
          "完全證實相容性，可無痛導入雙層模型路由架構且無供應商鎖定風險。",
        recommendedAction:
          "將高速主張萃取導流至 Nemotron 3 Nano，深度對抗審計導流至 Nemotron 3 Super，並持續記錄遙測指標。",
      },
      {
        id: "C-02",
        claim: "混合 MoE 架構每次生成僅啟用少量參數，實現低延遲推理經濟性。",
        prosecutorArgument:
          "若改採自架 120B Super 權重，總 VRAM 占用仍需多卡 GPU 記憶體容量。",
        defenseArgument:
          "NVIDIA 架構文件（S-02）確認 Nano 僅啟用 3B/30B、Super 僅啟用 12B/120B 參數，大幅降低 Token Factory 推論算力開銷。",
        rulingSummary:
          "稀疏混合專家路由在架構上完全吻合，特別適合無伺服器分層推論場景。",
        recommendedAction:
          "透過 ARBITER 遙測條監控 Nano 與 Super 的實際 tok/s 與 TTFT，微調分流門檻。",
      },
      {
        id: "C-03",
        claim: "於歐洲與美國多區支援 InfiniBand 互連之 GPU 雲端部署。",
        prosecutorArgument:
          "特定頂級 GPU SKU 在尖峰訓練期仍可能因可用區出現供需波動。",
        defenseArgument:
          "雲端基礎設施規格（S-03）確認芬蘭、法國與美中機房皆運作 3.2 Tbps Quantum-2 InfiniBand 叢集。",
        rulingSummary:
          "歐美雙區佈局屬實，可滿足主權資料落地與北美低延遲雙重需求。",
        recommendedAction:
          "依資料落地合規政策，於 API 設定視窗指定對應之區域端點。",
      },
    ],
  },
};

export function getPresetShortLabel(preset: CasePreset, locale: Locale): string {
  if (locale === "zh-TW") {
    return ZH_SHORT_LABELS[preset.id] || preset.shortLabel;
  }
  return preset.shortLabel;
}

export function getPresetClaimsContext(preset: CasePreset, locale: Locale): string {
  if (locale === "zh-TW") {
    return ZH_CLAIMS_CONTEXT[preset.id] || preset.claimsContext;
  }
  return preset.claimsContext;
}

export function getLocalizedPresetDossier(presetId: string, locale: Locale): DossierReport {
  const preset = CASE_PRESETS.find((p) => p.id === presetId) || CASE_PRESETS[0];
  if (locale !== "zh-TW") {
    return preset.demoDossier;
  }
  const ov = ZH_DOSSIER_OVERRIDES[preset.id];
  if (!ov) return preset.demoDossier;

  const claims = preset.demoDossier.claims.map((orig) => {
    const localized = ov.claims.find((c) => c.id === orig.id);
    if (!localized) return orig;
    return {
      ...orig,
      claim: localized.claim,
      prosecutorArgument: localized.prosecutorArgument,
      defenseArgument: localized.defenseArgument,
      rulingSummary: localized.rulingSummary,
      recommendedAction: localized.recommendedAction,
    };
  });

  const mergedBase = {
    ...preset.demoDossier,
    target: ov.target || preset.demoDossier.target,
    executiveSummary: ov.executiveSummary || preset.demoDossier.executiveSummary,
    keyRedFlag: ov.keyRedFlag || preset.demoDossier.keyRedFlag,
    reasoningTrace: ov.reasoningTrace || preset.demoDossier.reasoningTrace,
    stages: {
      tavily: {
        ...preset.demoDossier.stages.tavily,
        note: `已索引 ${preset.demoDossier.sources.length} 筆一手技術文件、授權條款與獨立評測來源`,
      },
      nemotron_nano: {
        ...preset.demoDossier.stages.nemotron_nano,
        note: `高速拆解出 ${claims.length} 條可證偽主張與交叉查證查詢詞`,
      },
      nemotron_super: {
        ...preset.demoDossier.stages.nemotron_super,
        note: `完成 ${claims.length} 條主張紅藍對抗交叉質詢與可信度評分`,
      },
      composio: {
        ...preset.demoDossier.stages.composio,
        note: "已編譯 GitHub、Notion 與 Slack 三種結構化派發酬載",
      },
    },
    claims,
  };

  return {
    ...mergedBase,
    dispatchDrafts: buildDispatchDrafts(mergedBase),
  };
}

export function getLocalizedDynamicDemoDossier(
  target: string,
  entityType: EntityType,
  claimsContext: string | undefined,
  locale: Locale
): DossierReport {
  const base = buildDynamicDemoDossier(target, entityType, claimsContext);
  if (locale !== "zh-TW") return base;

  const cleanTarget = target.trim() || "調查對象";
  const merged = {
    ...base,
    executiveSummary: `已針對「${cleanTarget}」完成引導模擬審查。於右上角 API 設定填入 Nebius Token Factory 與 Tavily API 金鑰後，即可直接驅動 NVIDIA Nemotron 3 Nano + Super 120B 針對最新即時網路證據進行真實對抗式查核。`,
    keyRedFlag:
      "目前為引導模擬模式——尚未對此自訂對象執行即時 Tavily 搜證與 Nebius Token Factory 線上推論。",
    claims: base.claims.map((c, idx) =>
      idx === 0
        ? {
            ...c,
            claim: claimsContext?.trim()
              ? `提交檢驗之核心宣稱：「${claimsContext.trim().slice(0, 120)}」`
              : `${cleanTarget} 在宣稱負載下具備穩定正式環境效能表現。`,
            prosecutorArgument:
              "目前模擬階段尚未取得獨立第三方可重現基準腳本；供應商簡報常略過高併發尾端延遲與硬體條件。",
            defenseArgument:
              "所述架構與當前業界實作方向相符，於常規批次負載下具合理性。",
            rulingSummary:
              "需連接 Nebius API 與 Tavily API 執行即時搜證與 Nemotron 3 Super 120B 審計以取得真實裁決。",
            recommendedAction:
              "點擊右上角「API 設定」填入 NEBIUS_API_KEY 與 TAVILY_API_KEY 後重新啟動即時調查。",
          }
        : idx === 1
          ? {
              ...c,
              claim: `${cleanTarget} 具備透明的企業級資安隔離與合規態勢。`,
              prosecutorArgument:
                "公開資料中尚未見近期第三方滲透測試摘要或明確的執行隔離邊界文件（S-02、S-03）。",
              defenseArgument:
                "廠商提供 NDA 保護下的標準合規與架構文件供企業採購審閱。",
              rulingSummary:
                "公開來源證據不足，建議由資安團隊直接索取完整 SOC 2 與隔離架構規格書。",
              recommendedAction:
                "透過右側 Composio 派發功能建立 GitHub Issue 或 Slack 警示追蹤資安審查文件。",
            }
          : {
              ...c,
              claim: `${cleanTarget} 的商用授權條款與相依套件無隱藏合規限制。`,
              prosecutorArgument:
                "子模組或進階外掛常暗藏雙重授權或商業託管限制條款，仍需逐層掃描。",
              defenseArgument:
                "初步檢索顯示主專案授權友善，未見立即性 Copyleft 傳染風險。",
              rulingSummary:
                "暫時核可，待正式導入前補跑完整 SPDX 授權掃描與 LICENSE.md 比對。",
              recommendedAction:
                "確認根目錄與所有子模組 LICENSE 檔案後再合併至正式環境。",
            }
    ),
  };

  return {
    ...merged,
    dispatchDrafts: buildDispatchDrafts(merged),
  };
}
