import type { BlueprintLocaleData } from "./types";

export interface UiStrings {
  skipToContent: string;
  exportMenuLabel: string;
  langSwitcherLabel: string;
  promiseStripLabel: string;
  navRailLabel: string;
  controlsGroupLabel: string;
  loadModeLabel: string;
  densityModeLabel: string;
  matrixScrollLabel: string;
  emotionWord: string;
  outOfFive: string;
  actionSingular: string;
  actionPlural: string;
  badgeBlueprint: string;
  tabBlueprint: string;
  tabInventory: string;
  tabBottlenecks: string;
  tabScorecard: string;
  exportLabel: string;
  exportPrint: string;
  exportCsv: string;
  exportMd: string;
  exportJson: string;
  defaultOffPeak: string;
  defaultPeak: string;
  densityOverview: string;
  densityFull: string;
  filterActorLabel: string;
  filterCatLabel: string;
  allActors: string;
  clearFilter: string;
  clearActorLabel: string;
  allCats: string;
  showFailPoints: string;
  briefBtn: string;
  scrollLeftLabel: string;
  scrollRightLabel: string;
  stagesRangePrefix: string;
  stagesOf: string;
  emptySection: string;
  emptyStages: string;
  laneStage: string;
  laneDuration: string;
  laneEmotionTitle: string;
  laneEmotionSub: string;
  laneTouchpointsTitle: string;
  laneTouchpointsSub: string;
  laneJourneyTitle: string;
  laneJourneySub: string;
  divInteractionTitle: string;
  divInteractionDesc: string;
  laneFrontTitle: string;
  laneFrontSub: string;
  divVisibilityTitle: string;
  divVisibilityDesc: string;
  laneBackTitle: string;
  laneBackSub: string;
  divInternalTitle: string;
  divInternalDesc: string;
  laneSupportInvTitle: string;
  laneSupportInvSub: string;
  morePrefix: string;
  moreSuffix: string;
  invCountSingular: string;
  invCountPlural: string;
  rolePeak: string;
  roleEnding: string;
  roleHygiene: string;
  recoverySlaPrefix: string;
  riskLabel: string;
  prevStage: string;
  nextStage: string;
  closeDrawer: string;
  goalAtStage: string;
  kpisAndWaitTitle: string;
  evidenceTitle: string;
  physicalLabel: string;
  digitalLabel: string;
  journeyTitle: string;
  frontstageTitle: string;
  backstageSupportTitle: string;
  backstageLabel: string;
  supportLabel: string;
  inventoryAllocatedTitle: string;
  failRecoveryTitle: string;
  mitigationLabel: string;
  noneText: string;
  waitPreAck: string;
  waitOccupied: string;
  waitExplain: string;
  waitFeedback: string;
  recTrigger: string;
  recOwner: string;
  recSla: string;
  recAction: string;
  recComp: string;
  briefTitle: string;
  opContextTitle: string;
  promiseBadge: string;
  designPillarsLabel: string;
  antiPatternsLabel: string;
  personasTitle: string;
  edgeOutcomePrefix: string;
  validationPreviewTitle: string;
  legendKeyTitle: string;
  legendPeakText: string;
  legendEndingText: string;
  legendSeverityText: string;
  invTitle: string;
  invSubtitle: string;
  invPlaceholder: string;
  invSearchLabel: string;
  invShowingPrefix: string;
  invShowingMid: string;
  invShowingSuffix: string;
  invCols: string[];
  invEmpty: string;
  invResetBtn: string;
  timeTitle: string;
  timeSubPrefix: string;
  timeSubAnd: string;
  bottleneckBadge: string;
  fpTitle: string;
  fpSubtitle: string;
  impactLabel: string;
  fixLabel: string;
  scTitle: string;
  scSubtitle: string;
  scCols: string[];
  valTitle: string;
  valSubtitle: string;
  valSignal: string;
  valQuestion: string;
  valMethod: string;
  recDirTitle: string;
  recDirSubtitle: string;
  exportedCsv: string;
  exportedMd: string;
  exportedJson: string;
}

export const I18N: Record<string, UiStrings> = {
  en: {
    skipToContent: "Skip to content",
    exportMenuLabel: "Export blueprint",
    langSwitcherLabel: "Language switcher",
    promiseStripLabel: "Experience promise",
    navRailLabel: "Blueprint navigation and controls",
    controlsGroupLabel: "Blueprint controls",
    loadModeLabel: "Service load mode",
    densityModeLabel: "Matrix density",
    matrixScrollLabel: "Service blueprint matrix",
    emotionWord: "emotion",
    outOfFive: "out of 5",
    actionSingular: "action",
    actionPlural: "actions",
    badgeBlueprint: "Service Blueprint",
    tabBlueprint: "Matrix",
    tabInventory: "Inventory",
    tabBottlenecks: "Bottlenecks",
    tabScorecard: "Scorecard",
    exportLabel: "Export",
    exportPrint: "Print",
    exportCsv: "Export CSV",
    exportMd: "Export Markdown",
    exportJson: "Export JSON",
    defaultOffPeak: "Off-peak",
    defaultPeak: "Peak",
    densityOverview: "Overview",
    densityFull: "Full",
    filterActorLabel: "Filter by actor",
    filterCatLabel: "Filter by category",
    allActors: "All Actors",
    clearFilter: "Clear",
    clearActorLabel: "Clear actor filter",
    allCats: "All Categories",
    showFailPoints: "Fail Points",
    briefBtn: "Brief & Personas",
    scrollLeftLabel: "Scroll stages left",
    scrollRightLabel: "Scroll stages right",
    stagesRangePrefix: "Stages",
    stagesOf: "of",
    emptySection: "No entries for this view.",
    emptyStages: "No stages defined in this blueprint.",
    laneStage: "Stage",
    laneDuration: "& Duration",
    laneEmotionTitle: "Emotion & Peak-End",
    laneEmotionSub: "1–5 trajectory",
    laneTouchpointsTitle: "Touchpoints & KPI",
    laneTouchpointsSub: "Evidence & SLA",
    laneJourneyTitle: "Customer Journey",
    laneJourneySub: "Key steps",
    divInteractionTitle: "Line of Interaction",
    divInteractionDesc: "Direct Customer & Frontstage",
    laneFrontTitle: "Frontstage",
    laneFrontSub: "Visible staff & UI",
    divVisibilityTitle: "Line of Visibility",
    divVisibilityDesc: "Backstage Hidden from Customer",
    laneBackTitle: "Backstage & Recovery",
    laneBackSub: "Hidden support",
    divInternalTitle: "Line of Internal Interaction",
    divInternalDesc: "Support Systems & Operational Inventory",
    laneSupportInvTitle: "Support & Inventory",
    laneSupportInvSub: "Systems & assets",
    morePrefix: "+",
    moreSuffix: "more",
    invCountSingular: "inventory item",
    invCountPlural: "inventory items",
    rolePeak: "Peak",
    roleEnding: "Ending",
    roleHygiene: "Hygiene",
    recoverySlaPrefix: "Recovery",
    riskLabel: "Risk:",
    prevStage: "Prev",
    nextStage: "Next",
    closeDrawer: "Close inspector",
    goalAtStage: "Stage Context & Goal",
    kpisAndWaitTitle: "Stage KPIs & Wait Design",
    evidenceTitle: "Touchpoints & Evidence",
    physicalLabel: "Physical",
    digitalLabel: "Digital",
    journeyTitle: "Customer Journey",
    frontstageTitle: "Frontstage Actions",
    backstageSupportTitle: "Backstage & Support Systems",
    backstageLabel: "Backstage",
    supportLabel: "Support Systems",
    inventoryAllocatedTitle: "Inventory Allocated",
    failRecoveryTitle: "Fail Point & Recovery Playbook",
    mitigationLabel: "Mitigation:",
    noneText: "None",
    waitPreAck: "Pre-Process Ack",
    waitOccupied: "Occupied Strategy",
    waitExplain: "Delay Explanation",
    waitFeedback: "Completion Feedback",
    recTrigger: "Trigger:",
    recOwner: "Owner:",
    recSla: "SLA:",
    recAction: "Immediate Action:",
    recComp: "Compensation:",
    briefTitle: "Service Brief & Personas",
    opContextTitle: "Operational Context",
    promiseBadge: "Experience Promise",
    designPillarsLabel: "Design Pillars",
    antiPatternsLabel: "Guardrails",
    personasTitle: "Target Personas & Edge Exits",
    edgeOutcomePrefix: "Edge exit:",
    validationPreviewTitle: "Validation Plan Preview",
    legendKeyTitle: "Board Key",
    legendPeakText: "Signature Peak stage highlighted in warm amber on the emotion curve.",
    legendEndingText: "Positive Ending stage anchored in primary blue at the close of the journey.",
    legendSeverityText: "Critical fail point & recovery SLA highlighted in red.",
    invTitle: "Inventory Catalog",
    invSubtitle: "Consumables, equipment, space assets, and IT systems tied to stage actions.",
    invPlaceholder: "Search items, actions...",
    invSearchLabel: "Search inventory",
    invShowingPrefix: "Showing",
    invShowingMid: "of",
    invShowingSuffix: "items",
    invCols: ["Inventory Item", "Category", "Actor", "Supports Action", "Stage", "Replenishment"],
    invEmpty: "No inventory items match",
    invResetBtn: "Reset",
    timeTitle: "Duration Breakdown",
    timeSubPrefix: "Comparing",
    timeSubAnd: "vs.",
    bottleneckBadge: "Bottleneck",
    fpTitle: "Priority Bottlenecks & Fail Points",
    fpSubtitle: "Highest-risk breakdowns and closed-loop operational fixes.",
    impactLabel: "Impact:",
    fixLabel: "Mitigation:",
    scTitle: "CX Scorecard",
    scSubtitle: "Balanced service KPIs paired with effort and retention targets.",
    scCols: ["Metric", "Category", "Baseline", "Target", "Cadence", "Owner"],
    valTitle: "Validation Plan",
    valSubtitle: "Drop-off signals paired with qualitative research questions.",
    valSignal: "Drop-off signal:",
    valQuestion: "Research question:",
    valMethod: "Method:",
    recDirTitle: "Recovery Playbooks",
    recDirSubtitle: "Select a stage to open its full inspector.",
    exportedCsv: "Exported CSV",
    exportedMd: "Exported Markdown",
    exportedJson: "Exported JSON",
  },
  vi: {
    skipToContent: "Chuyển đến nội dung chính",
    exportMenuLabel: "Tuỳ chọn xuất file",
    langSwitcherLabel: "Chuyển ngôn ngữ",
    promiseStripLabel: "Lời hứa trải nghiệm",
    navRailLabel: "Điều hướng chính",
    controlsGroupLabel: "Bộ lọc ma trận",
    loadModeLabel: "Chế độ tải dịch vụ",
    densityModeLabel: "Mật độ hiển thị",
    matrixScrollLabel: "Ma trận hành trình dịch vụ",
    emotionWord: "cảm xúc",
    outOfFive: "trên 5",
    actionSingular: "hành động",
    actionPlural: "hành động",
    badgeBlueprint: "Service Blueprint",
    tabBlueprint: "Ma trận",
    tabInventory: "Vật tư",
    tabBottlenecks: "Điểm nghẽn",
    tabScorecard: "Thẻ điểm",
    exportLabel: "Xuất",
    exportPrint: "In",
    exportCsv: "Xuất CSV",
    exportMd: "Xuất Markdown",
    exportJson: "Xuất JSON",
    defaultOffPeak: "Giờ thường",
    defaultPeak: "Cao điểm",
    densityOverview: "Tổng quan",
    densityFull: "Đầy đủ",
    filterActorLabel: "Lọc theo Actor",
    filterCatLabel: "Lọc theo phân loại",
    allActors: "Tất cả Actors",
    clearFilter: "Bỏ lọc",
    clearActorLabel: "Xóa bộ lọc Actor",
    allCats: "Tất cả phân loại",
    showFailPoints: "Fail Points",
    briefBtn: "Tổng quan & Chân dung",
    scrollLeftLabel: "Cuộn trái các giai đoạn",
    scrollRightLabel: "Cuộn phải các giai đoạn",
    stagesRangePrefix: "Giai đoạn",
    stagesOf: "/",
    emptySection: "Chưa có dữ liệu cho mục này.",
    emptyStages: "Chưa có giai đoạn nào trong blueprint này.",
    laneStage: "Giai đoạn",
    laneDuration: "& Thời lượng",
    laneEmotionTitle: "Cảm xúc & Peak-End",
    laneEmotionSub: "Thang 1–5",
    laneTouchpointsTitle: "Điểm chạm & KPI",
    laneTouchpointsSub: "Bằng chứng & SLA",
    laneJourneyTitle: "Hành trình Khách",
    laneJourneySub: "Các bước chính",
    divInteractionTitle: "Line of Interaction",
    divInteractionDesc: "Tương tác trực tiếp Khách hàng & Frontstage",
    laneFrontTitle: "Frontstage",
    laneFrontSub: "Nhân sự & Giao diện",
    divVisibilityTitle: "Line of Visibility",
    divVisibilityDesc: "Hậu trường bên dưới tầm nhìn khách hàng",
    laneBackTitle: "Hậu trường & Recovery",
    laneBackSub: "Xử lý ẩn & SLA",
    divInternalTitle: "Line of Internal Interaction",
    divInternalDesc: "Hệ thống hỗ trợ & Vật tư vận hành",
    laneSupportInvTitle: "Hệ thống & Vật tư",
    laneSupportInvSub: "Hạ tầng & Inventory",
    morePrefix: "+",
    moreSuffix: "xem thêm",
    invCountSingular: "mục vật tư",
    invCountPlural: "mục vật tư",
    rolePeak: "Đỉnh",
    roleEnding: "Kết đẹp",
    roleHygiene: "Nền tảng",
    recoverySlaPrefix: "Recovery",
    riskLabel: "Rủi ro:",
    prevStage: "Trước",
    nextStage: "Tiếp",
    closeDrawer: "Đóng bảng chi tiết",
    goalAtStage: "Bối cảnh & Mục tiêu",
    kpisAndWaitTitle: "KPI Giai đoạn & Thiết kế Chờ đợi",
    evidenceTitle: "Điểm chạm & Bằng chứng",
    physicalLabel: "Vật lý",
    digitalLabel: "Số",
    journeyTitle: "Hành trình Khách hàng",
    frontstageTitle: "Hành động Frontstage",
    backstageSupportTitle: "Hậu trường & Hệ thống Hỗ trợ",
    backstageLabel: "Hậu trường",
    supportLabel: "Hệ thống Hỗ trợ",
    inventoryAllocatedTitle: "Vật tư Phân bổ",
    failRecoveryTitle: "Fail Point & Kịch bản Recovery",
    mitigationLabel: "Khắc phục:",
    noneText: "Không có",
    waitPreAck: "Xác nhận lúc đến",
    waitOccupied: "Lấp thời gian chờ",
    waitExplain: "Giải thích độ trễ",
    waitFeedback: "Phản hồi hoàn tất",
    recTrigger: "Kích hoạt:",
    recOwner: "Chủ trì:",
    recSla: "SLA:",
    recAction: "Hành động ngay:",
    recComp: "Bù đắp:",
    briefTitle: "Tóm tắt Dịch vụ & Chân dung",
    opContextTitle: "Bối cảnh Vận hành",
    promiseBadge: "Lời hứa Trải nghiệm",
    designPillarsLabel: "Trụ cột Thiết kế",
    antiPatternsLabel: "Nguyên tắc Tránh",
    personasTitle: "Chân dung & Lối thoát Ngoại lệ",
    edgeOutcomePrefix: "Ngoại lệ:",
    validationPreviewTitle: "Kế hoạch Kiểm chứng",
    legendKeyTitle: "Chú giải Nhanh",
    legendPeakText: "Điểm Đỉnh trải nghiệm được đánh dấu màu hổ phách trên đường cong cảm xúc.",
    legendEndingText: "Kết thúc đẹp được neo màu xanh dương chính ở cuối hành trình.",
    legendSeverityText: "Điểm dễ gãy nghiêm trọng & Recovery SLA hiển thị màu đỏ.",
    invTitle: "Danh mục Vật tư",
    invSubtitle: "Nguyên liệu, thiết bị, không gian và hạ tầng IT phục vụ từng giai đoạn.",
    invPlaceholder: "Tìm vật tư, hành động...",
    invSearchLabel: "Tìm kiếm vật tư Inventory",
    invShowingPrefix: "Hiển thị",
    invShowingMid: "/",
    invShowingSuffix: "mục",
    invCols: ["Item Inventory", "Phân loại", "Actor", "Phục vụ Action", "Giai đoạn", "Chu kỳ bổ sung"],
    invEmpty: "Không có item nào khớp",
    invResetBtn: "Đặt lại",
    timeTitle: "Phân bổ Thời lượng",
    timeSubPrefix: "So sánh",
    timeSubAnd: "và",
    bottleneckBadge: "Điểm nghẽn",
    fpTitle: "Điểm nghẽn & Rủi ro Ưu tiên",
    fpSubtitle: "Rủi ro cao nhất và giải pháp khép kín trong quy trình To-Be.",
    impactLabel: "Tác động:",
    fixLabel: "Khắc phục:",
    scTitle: "Thẻ điểm CX",
    scSubtitle: "Cân bằng KPI dịch vụ cốt lõi cùng chỉ số nỗ lực và giữ chân khách.",
    scCols: ["Chỉ số", "Nhóm", "Hiện tại", "Mục tiêu", "Tần suất", "Phụ trách"],
    valTitle: "Kế hoạch Kiểm chứng",
    valSubtitle: "Tín hiệu rơi rụng định lượng nối thẳng câu hỏi nghiên cứu.",
    valSignal: "Tín hiệu rơi rụng:",
    valQuestion: "Câu hỏi nghiên cứu:",
    valMethod: "Phương pháp:",
    recDirTitle: "Kịch bản Recovery Tuyến đầu",
    recDirSubtitle: "Chọn giai đoạn để mở bảng chi tiết.",
    exportedCsv: "Đã xuất CSV",
    exportedMd: "Đã xuất Markdown",
    exportedJson: "Đã xuất JSON",
  },
};

export function getUiStrings(lang: string, data: BlueprintLocaleData): UiStrings {
  const base = I18N[lang] || I18N.en;
  const overrides = data.uiLabels || {};
  return { ...base, ...overrides } as UiStrings;
}

export function cleanStageTitle(raw: string): string {
  return String(raw || "").replace(/^\s*\d+\.\s*/, "").trim();
}

export function cleanConnectorText(raw: string | null | undefined): string {
  return String(raw || "").replace(/^[^\p{L}\p{N}]+/u, "").trim();
}
