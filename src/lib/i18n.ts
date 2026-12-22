import type { ClaimCategory, EntityType, OverallVerdict, VerdictStatus } from "./types";

export type Locale = "en" | "zh-TW";

export interface Dictionary {
  appSubtitle: string;
  hackathonBadge: string;
  liveApiBadge: string;
  demoModeBadge: string;
  exportDossier: string;
  printBrief: string;
  apiKeysBtn: string;
  archiveBtn: string;
  compareBtn: string;
  backToDesk: string;

  intakeTitle: string;
  sampleBriefs: string;
  targetLabel: string;
  targetPlaceholder: string;
  profileLabel: string;
  claimsLabel: string;
  claimsPlaceholder: string;
  runAudit: string;
  auditing: string;
  checkApiSettings: string;
  emptyTargetError: string;

  conduitTitle: string;
  conduitBadge: string;
  endToEndLatency: string;
  nanoSpeedup: string;
  moeSavingsLabel: string;
  activeParamsNote: string;
  statusLive: string;
  statusSimulated: string;
  statusRunning: string;
  statusError: string;
  statusStandby: string;

  tabLedger: string;
  tabMatrix: string;
  tabCompare: string;

  modeLive: string;
  modeHybrid: string;
  modeDemo: string;
  sourcesIndexed: string;
  integrityIndex: string;
  keyRedFlagLabel: string;
  clearanceNoteLabel: string;
  dimTechnical: string;
  dimSecurity: string;
  dimLicensing: string;
  dimTransparency: string;

  claimLedgerTitle: string;
  claimLedgerHint: string;
  filterAll: string;
  noMatchingClaims: string;
  confidenceShort: string;
  reasoningTraceSummary: string;

  crossExamTitle: string;
  claimUnderAudit: string;
  prosecutorLabel: string;
  defenseLabel: string;
  rulingTitle: string;
  nextStepLabel: string;
  citedEvidenceTitle: string;
  contradictsTag: string;
  openSource: string;

  followUpTitle: string;
  followUpPlaceholder: string;
  followUpAsk: string;
  followUpThinking: string;
  followUpSuggestions: [string, string, string];

  dispatchTitle: string;
  channelGithub: string;
  channelNotion: string;
  channelSlack: string;
  targetDestination: string;
  dispatchLiveBtn: string;
  dispatchSimBtn: string;
  dispatchingBtn: string;
  copyBtn: string;
  copiedBtn: string;
  dispatchLiveSuccess: string;
  dispatchSimSuccess: string;

  matrixTitle: string;
  matrixSubtitle: string;
  matrixSupports: string;
  matrixContradicts: string;
  matrixMixed: string;
  matrixNeutral: string;
  matrixClaimCol: string;
  matrixVerdictCol: string;
  matrixSourceCatalog: string;
  matrixClickHint: string;

  compareTitle: string;
  compareSubtitle: string;
  compareCaseA: string;
  compareCaseB: string;
  compareShortA: string;
  compareShortB: string;
  compareMetricCol: string;
  compareTotalLatency: string;
  compareSourcesCount: string;
  compareNeedTwo: string;
  compareScoreDelta: string;
  compareVerdictDist: string;
  compareDimensionDelta: string;
  compareTelemetryTitle: string;
  compareRedFlagsTitle: string;
  compareExportBtn: string;
  compareLoadCase: string;
  compareArchiveTitle: string;
  compareDeleteCase: string;
  compareClearHistory: string;

  settingsTitle: string;
  settingsSecurityNote: string;
  settingsSimToggle: string;
  settingsSimDesc: string;
  settingsNebiusSection: string;
  settingsServerEnvActive: string;
  settingsBrowserKeyOptional: string;
  settingsNanoModel: string;
  settingsSuperModel: string;
  settingsBaseUrl: string;
  settingsTavilyLabel: string;
  settingsComposioLabel: string;
  settingsSaveBtn: string;
  settingsCloseAria: string;

  entityTypes: Record<EntityType, string>;
  verdicts: Record<VerdictStatus, string>;
  overallVerdicts: Record<OverallVerdict, string>;
  categories: Record<ClaimCategory, string>;
  stageLabels: {
    tavily: string;
    nemotron_nano: string;
    nemotron_super: string;
    composio: string;
  };
}

export const DICTIONARIES: Record<Locale, Dictionary> = {
  en: {
    appSubtitle: "Adversarial technical due-diligence desk powered by NVIDIA Nemotron 3",
    hackathonBadge: "Nebius AI Builder 2027",
    liveApiBadge: "Live Nebius API",
    demoModeBadge: "Guided Demo Mode",
    exportDossier: "Export MD",
    printBrief: "Print PDF",
    apiKeysBtn: "API Keys",
    archiveBtn: "Archive",
    compareBtn: "Compare",
    backToDesk: "Return to desk",

    intakeTitle: "Open investigation brief",
    sampleBriefs: "Sample briefs:",
    targetLabel: "Target entity, repository, or product",
    targetPlaceholder: "e.g. VeloCore FP4 Runtime, github.com/org/repo, or vendor RFP",
    profileLabel: "Audit profile",
    claimsLabel: "Specific claims to stress-test",
    claimsPlaceholder: "Paste benchmark, security, or license claims...",
    runAudit: "Run audit",
    auditing: "Auditing...",
    checkApiSettings: "Check API settings",
    emptyTargetError: "Enter a startup, repository, vendor, or claim to investigate.",

    conduitTitle: "Nebius Token Factory dual-tier inference conduit",
    conduitBadge: "NVIDIA Nemotron 3 MoE Routing",
    endToEndLatency: "End-to-end latency:",
    nanoSpeedup: "Nano triage speedup:",
    moeSavingsLabel: "Dual-tier MoE latency saved:",
    activeParamsNote: "Active MoE routing: 3B/30B Nano triage -> 12B/120B Super audit",
    statusLive: "Live API",
    statusSimulated: "Simulated",
    statusRunning: "Running",
    statusError: "Error",
    statusStandby: "Standby",

    tabLedger: "Dossier & claim ledger",
    tabMatrix: "Evidence matrix",
    tabCompare: "Case comparison",

    modeLive: "Live Nebius + Tavily audit",
    modeHybrid: "Hybrid live audit",
    modeDemo: "Guided simulation dossier",
    sourcesIndexed: "sources indexed",
    integrityIndex: "Integrity index",
    keyRedFlagLabel: "Key red flag:",
    clearanceNoteLabel: "Primary clearance note:",
    dimTechnical: "Technical rigor",
    dimSecurity: "Security posture",
    dimLicensing: "License hygiene",
    dimTransparency: "Transparency",

    claimLedgerTitle: "Verified claim ledger",
    claimLedgerHint: "Select a claim to inspect cross-examination",
    filterAll: "All",
    noMatchingClaims: "No claims match the selected verdict filter.",
    confidenceShort: "conf.",
    reasoningTraceSummary: "Inspect NVIDIA Nemotron multi-tier reasoning log",

    crossExamTitle: "Adversarial cross-examination",
    claimUnderAudit: "Claim under audit",
    prosecutorLabel: "Red-team prosecutor (Nemotron 120B)",
    defenseLabel: "Corroboration counsel",
    rulingTitle: "Arbiter ruling & required action",
    nextStepLabel: "Next step:",
    citedEvidenceTitle: "Cited evidence",
    contradictsTag: "Contradicts",
    openSource: "Open source",

    followUpTitle: "Follow-up interrogation (Nemotron 3 Nano)",
    followUpPlaceholder: "Ask a pointed follow-up on this claim or contract risk...",
    followUpAsk: "Interrogate",
    followUpThinking: "Querying...",
    followUpSuggestions: [
      "Draft an RFP diligence question for the vendor",
      "What technical benchmark test catches this?",
      "Suggest a contractual mitigation clause",
    ],

    dispatchTitle: "Composio action dispatch",
    channelGithub: "GitHub Issue",
    channelNotion: "Notion Dossier",
    channelSlack: "Slack Alert",
    targetDestination: "Target destination",
    dispatchLiveBtn: "Execute live Composio action",
    dispatchSimBtn: "Dispatch brief (Simulated)",
    dispatchingBtn: "Dispatching via Composio...",
    copyBtn: "Copy",
    copiedBtn: "Copied",
    dispatchLiveSuccess: "Composio live execution succeeded",
    dispatchSimSuccess: "Composio payload verified (Simulation)",

    matrixTitle: "Claim-to-source provenance matrix",
    matrixSubtitle: "Cross-check how every Tavily source supports or contradicts each Nemotron ruling",
    matrixSupports: "Corroborates",
    matrixContradicts: "Contradicts",
    matrixMixed: "Mixed",
    matrixNeutral: "No direct link",
    matrixClaimCol: "Claim",
    matrixVerdictCol: "Verdict",
    matrixSourceCatalog: "Grounded Tavily source catalog",
    matrixClickHint: "Click any claim row to open its full cross-examination",

    compareTitle: "Historical dossier comparison",
    compareSubtitle: "Compare integrity scores, risk dimensions, red flags, and Nemotron telemetry across investigations",
    compareCaseA: "Baseline dossier (Case A)",
    compareCaseB: "Comparison dossier (Case B)",
    compareShortA: "Case A",
    compareShortB: "Case B",
    compareMetricCol: "Metric",
    compareTotalLatency: "Total latency",
    compareSourcesCount: "Sources indexed",
    compareNeedTwo: "Run or load at least two investigations to compare them side by side.",
    compareScoreDelta: "Integrity delta (B vs A)",
    compareVerdictDist: "Claim verdict distribution",
    compareDimensionDelta: "4-axis risk dimension comparison",
    compareTelemetryTitle: "Nebius Token Factory telemetry benchmark",
    compareRedFlagsTitle: "Key red flags & executive rulings",
    compareExportBtn: "Export comparison MD",
    compareLoadCase: "Open in desk",
    compareArchiveTitle: "Saved investigation archive",
    compareDeleteCase: "Remove",
    compareClearHistory: "Reset to presets",

    settingsTitle: "Nebius Token Factory & partner API settings",
    settingsSecurityNote:
      "Keys entered here stay in browser session memory and are forwarded per request to our Next.js API route. You can also configure them permanently in .env.local.",
    settingsSimToggle: "Guided simulation mode",
    settingsSimDesc: "Force offline demo dossiers even when API keys are set",
    settingsNebiusSection: "1. Nebius Token Factory (NVIDIA Nemotron 3)",
    settingsServerEnvActive: "Server .env active",
    settingsBrowserKeyOptional: "Optional browser key",
    settingsNanoModel: "Stage 2 fast triage model",
    settingsSuperModel: "Stage 3 adversarial model",
    settingsBaseUrl: "Token Factory base URL",
    settingsTavilyLabel: "2. Tavily Search API Key",
    settingsComposioLabel: "3. Composio API Key",
    settingsSaveBtn: "Save configuration",
    settingsCloseAria: "Close API settings",

    entityTypes: {
      "ai-startup": "AI Startup / Product",
      "open-source-repo": "Open-Source Repository",
      "vendor-rfp": "Cloud / Vendor RFP",
      "research-claim": "Paper / Benchmark Claim",
    },
    verdicts: {
      CORROBORATED: "CORROBORATED",
      CONTESTED: "CONTESTED",
      REFUTED: "REFUTED",
    },
    overallVerdicts: {
      CLEARED: "CLEARED",
      CAUTION: "CAUTION",
      "HIGH RISK": "HIGH RISK",
    },
    categories: {
      Architecture: "Architecture",
      Benchmarks: "Benchmarks",
      Security: "Security",
      Licensing: "Licensing",
      Commercial: "Commercial",
    },
    stageLabels: {
      tavily: "Web Reconnaissance",
      nemotron_nano: "Fast Claim Triage",
      nemotron_super: "Adversarial Cross-Exam",
      composio: "Action Dispatch Ready",
    },
  },

  "zh-TW": {
    appSubtitle: "以 NVIDIA Nemotron 3 驅動的多代理技術與情報盡職調查作戰室",
    hackathonBadge: "Nebius AI Builder 2027",
    liveApiBadge: "Nebius 即時推論",
    demoModeBadge: "引導展示模式",
    exportDossier: "匯出報告",
    printBrief: "列印 PDF",
    apiKeysBtn: "API 設定",
    archiveBtn: "歷史卷宗",
    compareBtn: "案件比對",
    backToDesk: "返回作戰桌",

    intakeTitle: "建立盡職調查案件",
    sampleBriefs: "快速範例案件：",
    targetLabel: "調查對象（新創產品、開源專案或技術宣稱）",
    targetPlaceholder: "例如：VeloCore FP4 Runtime、github.com/org/repo 或供應商 RFP",
    profileLabel: "稽核類型",
    claimsLabel: "指定檢驗的核心主張或宣稱",
    claimsPlaceholder: "貼上效能數據、資安認證或開源授權宣稱...",
    runAudit: "啟動調查",
    auditing: "查核中...",
    checkApiSettings: "檢查 API 設定",
    emptyTargetError: "請輸入要調查的公司、專案、供應商或技術宣稱。",

    conduitTitle: "Nebius Token Factory 雙層推論管線",
    conduitBadge: "NVIDIA Nemotron 3 MoE 分層路由",
    endToEndLatency: "端到端耗時：",
    nanoSpeedup: "Nano 分流加速：",
    moeSavingsLabel: "雙層 MoE 估計省時：",
    activeParamsNote: "稀疏 MoE 路由：Nano 3B/30B 高速萃取 → Super 12B/120B 深度對抗審計",
    statusLive: "即時 API",
    statusSimulated: "模擬展示",
    statusRunning: "執行中",
    statusError: "錯誤",
    statusStandby: "待命",

    tabLedger: "卷宗與主張清單",
    tabMatrix: "證據關聯矩陣",
    tabCompare: "歷史案件比對",

    modeLive: "Nebius + Tavily 即時稽核",
    modeHybrid: "混合即時稽核",
    modeDemo: "引導模擬卷宗",
    sourcesIndexed: "筆來源已索引",
    integrityIndex: "可信度指數",
    keyRedFlagLabel: "關鍵紅旗風險：",
    clearanceNoteLabel: "核可審查備註：",
    dimTechnical: "技術嚴謹度",
    dimSecurity: "資安防護態勢",
    dimLicensing: "授權合規度",
    dimTransparency: "資訊透明度",

    claimLedgerTitle: "已驗證主張帳本",
    claimLedgerHint: "點選任一主張以檢視紅藍對抗交叉質詢",
    filterAll: "全部",
    noMatchingClaims: "目前篩選條件下沒有符合的主張項目。",
    confidenceShort: "信心度",
    reasoningTraceSummary: "展開檢視 NVIDIA Nemotron 雙層推理紀錄",

    crossExamTitle: "對抗式交叉質詢室",
    claimUnderAudit: "目前審查主張",
    prosecutorLabel: "紅隊檢方質疑（Nemotron 120B）",
    defenseLabel: "佐證辯方論點",
    rulingTitle: "仲裁裁決與建議行動",
    nextStepLabel: "建議下一步：",
    citedEvidenceTitle: "引用證據來源",
    contradictsTag: "反證",
    openSource: "開啟來源",

    followUpTitle: "深度追問質詢（Nemotron 3 Nano）",
    followUpPlaceholder: "針對這條主張或合約風險提出追問...",
    followUpAsk: "送出追問",
    followUpThinking: "推理中...",
    followUpSuggestions: [
      "幫我擬定要問供應商的技術盡調問題",
      "該如何設計基準測試來驗證這項宣稱？",
      "建議可加入合約的風險緩解條款",
    ],

    dispatchTitle: "Composio 行動派發中樞",
    channelGithub: "GitHub Issue",
    channelNotion: "Notion 卷宗",
    channelSlack: "Slack 警示",
    targetDestination: "派發目標（Repo / Page ID / 頻道）",
    dispatchLiveBtn: "執行 Composio 即時派發",
    dispatchSimBtn: "模擬派發報告",
    dispatchingBtn: "正在透過 Composio 派發...",
    copyBtn: "複製內容",
    copiedBtn: "已複製",
    dispatchLiveSuccess: "Composio 即時派發成功",
    dispatchSimSuccess: "Composio 酬載驗證完成（模擬）",

    matrixTitle: "主張 × 證據來源溯源矩陣",
    matrixSubtitle: "一眼交叉核對每筆 Tavily 檢索來源如何佐證或反駁 Nemotron 裁決",
    matrixSupports: "佐證支持",
    matrixContradicts: "直接反駁",
    matrixMixed: "正反並陳",
    matrixNeutral: "無直接關聯",
    matrixClaimCol: "主張項目",
    matrixVerdictCol: "裁決結果",
    matrixSourceCatalog: "Tavily 實證來源目錄",
    matrixClickHint: "點擊任一主張列可立即跳轉至完整交叉質詢",

    compareTitle: "歷史案件平行比對工作台",
    compareSubtitle: "平行比較不同調查卷宗的可信度指數、四維風險落差、關鍵紅旗與 Nemotron 推論效能",
    compareCaseA: "基準卷宗（案件 A）",
    compareCaseB: "對照卷宗（案件 B）",
    compareShortA: "案件 A",
    compareShortB: "案件 B",
    compareMetricCol: "指標項目",
    compareTotalLatency: "端到端總耗時",
    compareSourcesCount: "已索引來源數",
    compareNeedTwo: "至少需要兩筆歷史卷宗才能進行平行比對。",
    compareScoreDelta: "可信度分數差（B 相對 A）",
    compareVerdictDist: "主張裁決分布對照",
    compareDimensionDelta: "四維風險指標平行比較",
    compareTelemetryTitle: "Nebius Token Factory 推論遙測對照",
    compareRedFlagsTitle: "關鍵紅旗與執行摘要對照",
    compareExportBtn: "匯出比對報告 MD",
    compareLoadCase: "載入至作戰桌",
    compareArchiveTitle: "已儲存歷史卷宗庫",
    compareDeleteCase: "移除",
    compareClearHistory: "重置預設範例",

    settingsTitle: "Nebius Token Factory 與合作夥伴 API 設定",
    settingsSecurityNote:
      "在此輸入的金鑰僅保留於瀏覽器工作階段記憶體中，並於每次請求時轉發至 Next.js API 路由；亦可直接寫入專案根目錄的 .env.local。",
    settingsSimToggle: "強制引導模擬模式",
    settingsSimDesc: "即使已設定 API 金鑰，仍使用離線範例卷宗進行展示",
    settingsNebiusSection: "1. Nebius Token Factory（NVIDIA Nemotron 3）",
    settingsServerEnvActive: "已啟用伺服器 .env",
    settingsBrowserKeyOptional: "選填瀏覽器金鑰",
    settingsNanoModel: "階段 2 高速分流模型",
    settingsSuperModel: "階段 3 深度對抗模型",
    settingsBaseUrl: "Token Factory API 端點",
    settingsTavilyLabel: "2. Tavily 搜尋 API 金鑰",
    settingsComposioLabel: "3. Composio 工具派發 API 金鑰",
    settingsSaveBtn: "儲存設定",
    settingsCloseAria: "關閉 API 設定視窗",

    entityTypes: {
      "ai-startup": "AI 新創 / 產品",
      "open-source-repo": "開源程式碼專案",
      "vendor-rfp": "雲端 / 供應商 RFP",
      "research-claim": "科研論文 / 基準宣稱",
    },
    verdicts: {
      CORROBORATED: "已佐證",
      CONTESTED: "存疑爭議",
      REFUTED: "已駁斥",
    },
    overallVerdicts: {
      CLEARED: "核可通過",
      CAUTION: "審慎評估",
      "HIGH RISK": "高風險警示",
    },
    categories: {
      Architecture: "系統架構",
      Benchmarks: "效能基準",
      Security: "資安風險",
      Licensing: "開源授權",
      Commercial: "商業合規",
    },
    stageLabels: {
      tavily: "即時網路搜證",
      nemotron_nano: "主張高速萃取",
      nemotron_super: "對抗交叉審計",
      composio: "行動派發就緒",
    },
  },
};
