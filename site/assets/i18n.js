/* QuantStrategyLab organisation landing — locale dictionary.
   English and zh-CN key sets must stay identical; tests/landing.test.mjs enforces parity. */
(function (root, factory) {
  "use strict";
  var dictionary = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = dictionary;
  }
  root.QSL_I18N = dictionary;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  return {
    en: {
      doc_title: "QuantStrategyLab — A personal quant system with its rules and code in the open",
      meta_description:
        "A personal quant system: four capital layers, three risk tiers and one shared signal, with the rules and code in the open. Research only; not investment advice.",

      nav_label: "Primary",
      skip_to_main: "Skip to main content",
      lang_switch: "Switch language",
      theme_to_dark: "Switch to dark theme",
      theme_to_light: "Switch to light theme",
      menu: "Menu",
      menu_close: "Close menu",

      n1: "Architecture",
      n2: "Risk tiers",
      n3: "Rules",
      n4: "Research",
      n5: "GitHub",

      h_title: "A personal quant system with its rules and code in the open.",
      h_lede:
        "A personal quant system: four capital layers, three risk tiers and one shared signal, with the rules, code and limits in the open.",
      h_cta1: "Read the research publications",
      h_cta2: "View the open-source repositories",

      fig_label: "The system has four layers",
      fig_note:
        "Layer 0 sits outside the system; Layer 1 is the fixed four slots; Layer 2 only warns each quarter; Layer 3 is three read-only AI sentinels.",
      tip_arch: "Read the architecture note",
      l0: "Emergency reserve, permanently isolated",
      l0p:
        "Living emergency cash and money-market funds stay outside the system, out of the allocation denominator, and never top up strategy losses.",
      l1: "Fixed four slots",
      l1p:
        "The denominator is investable NAV after Layer 0; the four slot weights come from fixed rules.",
      l1_c: "C",
      l1_always: "always",
      l1_d: "D",
      l1_need: "requires separate admission",
      l2: "Quarterly Bayesian alerts",
      l2p:
        "Bucket posteriors update quarterly by source; alerts and de-risking advice only — signal parameters never change.",
      l3: "Three AI sentinels",
      l3p:
        "Three fixed read-only checks: reconciliation, circuit-breaker isolation and assumption-drift radar.",
      l3c1: "Reconciliation",
      l3c2: "Fuse isolation",
      l3c3: "Assumption drift",
      st_outside: "outside the system",
      slots_aria: "A 70 percent, B 30 percent, C and D unallocated.",
      d0_1: "The owner sets the amount; the system never reads it.",
      d0_2: "It is held separately and is never used to cover a strategy loss.",
      d1_1: "C stays unallocated.",
      d1_2: "D needs a separate admission decision.",
      d1_3: "The risk level changes the exposure λ only, never the four-slot structure.",
      d2_1: "Conclusions update each quarter, not on short-term noise.",
      d2_2: "Suggestions go to an approval step; a person decides.",
      d3_1: "Reconciliation checks positions and fills against the broker record each day.",
      d3_2: "Fuse isolation sets a failing component apart from the rest.",
      d3_3: "Assumption drift raises a flag when a strategy premise stops holding.",

      rk_title: "Three risk tiers, one signal — only λ differs.",
      rk_lede:
        "All three tiers share one signal and differ only in the exposure coefficient λ; the remainder sits in short-duration Treasuries (SHY).",
      cons: "Conservative",
      cons_p: "The widest buffer, for capital that cannot take a drawdown.",
      bal: "Balanced",
      bal_p: "A middle setting between long-horizon compounding and drawdown control.",
      growth: "Growth",
      growth_p: "Full exposure in exchange for a deeper drawdown.",
      lam_label: "Exposure λ",
      alloc_portfolio: "In the portfolio",
      alloc_tbills: "Short-term Treasuries",
      alloc_note:
        "The bars show the model split for each risk level, not an individual portfolio. Any part not in the portfolio sits in short-term Treasuries.",
      alloc_aria_1:
        "Conservative model: 35 percent in the portfolio and 65 percent in short-term Treasuries.",
      alloc_aria_2:
        "Balanced model: 65 percent in the portfolio and 35 percent in short-term Treasuries.",
      alloc_aria_3:
        "Growth model: 100 percent in the portfolio, with no short-term Treasuries.",
      formula_label: "Sizing rule",
      formula: "λ × portfolio + (1 − λ) × SHY",
      formula_note:
        "λ is the share of capital exposed to the portfolio; the rest sits in short-duration Treasuries (SHY). λ never exceeds 1.00 and is never levered.",
      tip_formula: "Read the sizing rule note",

      ru_title: "Four hard rules in the code.",
      ru_lede: "Tests and gates enforce them, not intent.",
      ru_note:
        "Each rule has a test that fails the build when the rule is bypassed. A missing check is treated as a failing check.",
      tip_rule: "Read the enforcement note",
      r1: "Orders only in regular hours",
      r1p:
        "US regular hours only, 09:30–16:00 ET (13:00 ET on half days); no overnight auto-ordering.",
      r2: "Circuit breaker",
      r2p:
        "A latched FUSE stops new risk; any missing, stale or limit-breaching input is rejected and the action fails closed.",
      r3: "Read-only shadow ledger",
      r3p:
        "Three shadow ledgers run read-only on the same signal and stay strictly separate from any live book.",
      r4: "AI reconciles, never orders",
      r4p:
        "AI only reconciles, guards fuse isolation and watches for assumption drift; it never forecasts, tunes or places orders.",

      i_title: "Research and code",
      i_lede: "Publications and repositories are public records.",
      pub_note:
        "A public badge means the destination can be read without an account. Items without a public link are listed so the record is complete, not as an invitation.",
      tip_pub: "Read the publication note",
      i_pub: "Publications",
      i_code: "Repositories",
      i_qar_site: "Weekly research",
      i_qar_site_desc: "Weekly research reports, archive and RSS feed.",
      i1: "Research notes",
      i1p: "Strategy reviews, evaluation methods and the reasoning behind each decision.",
      i2: "Reconciliation ledger",
      i2p: "Daily forward-only observation of broker records, with every unreconciled item listed.",
      i3: "Platform code",
      i3p: "Libraries, contracts and tests, maintained in public repositories.",
      i3b: "Strategy code",
      budget_label: "Drawdown budget",
      i3bp: "Public implementations of the US equity and ETF strategies.",
      no_public_link: "No public link is available.",
      i_directory: "GitHub organization",
      i_directory_desc: "Browse every public repository.",

      f_disc:
        "QuantStrategyLab publishes research and engineering records only. Nothing here is investment advice, and no performance figures are published.",
      f_meta: "Research only · Not investment advice"
    },
    "zh-CN": {
      doc_title: "QuantStrategyLab — 一套个人量化系统，规则和代码都公开",
      meta_description:
        "一套个人量化系统：四层资金、三档风险、同一套信号；规则、代码与边界都公开。仅供研究，不构成投资建议。",

      nav_label: "主导航",
      skip_to_main: "跳到正文",
      lang_switch: "切换语言",
      theme_to_dark: "切换到深色主题",
      theme_to_light: "切换到浅色主题",
      menu: "菜单",
      menu_close: "关闭菜单",

      n1: "架构",
      n2: "风险档",
      n3: "规则",
      n4: "研究",
      n5: "GitHub",

      h_title: "一套个人量化系统，规则和代码都公开。",
      h_lede:
        "一套跑在自己账户上的个人量化系统：四层资金、三档风险、同一套信号；规则、代码与边界都公开。",
      h_cta1: "阅读投研刊物",
      h_cta2: "查看开源仓库",

      fig_label: "系统分四层",
      fig_note:
        "Layer 0 在系统之外；Layer 1 是固定四槽；Layer 2 每季度只发预警；Layer 3 是三项只读 AI 哨兵。",
      tip_arch: "阅读架构说明",
      l0: "应急金，永久隔离",
      l0p:
        "生活应急金与货币基金留在系统之外，不计入配置分母，也不补策略亏损。",
      l1: "固定四槽",
      l1p:
        "分母只计扣除 Layer 0 后的可投资净值；四槽权重由固定规则给出。",
      l1_c: "C",
      l1_always: "恒为",
      l1_d: "D",
      l1_need: "需单独准入",
      l2: "季度贝叶斯预警",
      l2p:
        "按季度、按来源更新各桶后验置信度；只预警或建议降权，不改信号参数。",
      l3: "三项 AI 哨兵",
      l3p: "固定三项只读监测：对账、熔断隔离与假设失效雷达。",
      l3c1: "对账",
      l3c2: "熔断隔离",
      l3c3: "假设失效雷达",
      st_outside: "不进入系统",
      slots_aria: "A 占七成，B 占三成，C 与 D 未分配。",
      d0_1: "金额由使用者自己定，系统不读取。",
      d0_2: "与系统分开存放，不用于补策略亏损。",
      d1_1: "C 恒为未分配。",
      d1_2: "D 需单独准入。",
      d1_3: "风险档只改暴露 λ，不改四槽结构。",
      d2_1: "结论按季度更新，不追逐短期波动。",
      d2_2: "建议进入审批，由人决定是否采纳。",
      d3_1: "对账每天把持仓与成交和券商记录核对。",
      d3_2: "熔断隔离把出问题的部分单独隔开。",
      d3_3: "策略依赖的前提不再成立时发出提醒。",

      rk_title: "三个风险档，信号相同，只有 λ 不同",
      rk_lede:
        "三档共用同一套信号，只用暴露系数 λ 区分；未暴露部分持有短久期国债（SHY）。",
      cons: "保守",
      cons_p: "为不能承受回撤的资金保留最大缓冲。",
      bal: "平衡",
      bal_p: "在长期复利与回撤控制之间取中。",
      growth: "进取",
      growth_p: "用更深的回撤换取完整敞口。",
      lam_label: "暴露 λ",
      alloc_portfolio: "投入组合",
      alloc_tbills: "短期美债",
      alloc_note:
        "柱子表示各风险档的模型分配，不代表任何个人组合；未投入组合的部分持有短期美债。",
      alloc_aria_1: "保守档模型：组合与短期美债按 35 比 65 分配。",
      alloc_aria_2: "平衡档模型：组合与短期美债按 65 比 35 分配。",
      alloc_aria_3: "进取档模型：全部投入组合，不持有短期美债。",
      formula_label: "仓位公式",
      formula: "λ × 组合 + (1 − λ) × SHY",
      formula_note:
        "λ 是组合的敞口比例，其余部分持有短久期国债（SHY）；λ 不超过 1.00，不加杠杆。",
      tip_formula: "阅读仓位公式说明",

      ru_title: "代码里的四条硬规则",
      ru_lede: "规则由测试与闸门执行，不靠意愿。",
      ru_note:
        "每条规则都有对应测试，规则被绕过时构建失败。缺少检查等同于检查失败。",
      tip_rule: "阅读执行说明",
      r1: "只在常规时段下单",
      r1p:
        "美股常规时段 09:30–16:00 ET，半日市至 13:00 ET；夜盘不自动下单。",
      r2: "熔断器",
      r2p:
        "FUSE 锁存后停止新风险；任一输入缺失、过期或越限即拒绝，失败即阻断。",
      r3: "只读影子账本",
      r3p:
        "三档影子账本只读运行，同一信号同步记账，与实盘严格分账。",
      r4: "AI 只对账，不下单",
      r4p:
        "AI 只做对账、熔断隔离看守与假设失效监测，不预测、不调参、不下单。",

      i_title: "研究与代码",
      i_lede: "出版物与仓库都是公开记录。",
      pub_note:
        "“公开”标记表示无需账户即可阅读目标内容。没有公开链接的条目也会列出，以保持记录完整，而不是邀请访问。",
      tip_pub: "阅读公开资料说明",
      i_pub: "投研刊物",
      i_code: "开源仓库",
      i_qar_site: "周度投研",
      i_qar_site_desc: "每周发布的投研报告、归档与 RSS。",
      i1: "研究笔记",
      i1p: "策略评审、评估方法，以及每项决策背后的理由。",
      i2: "对账账本",
      i2p: "每日对券商记录的前向观察，未对平项逐条列出。",
      i3: "平台代码",
      i3p: "库、契约与测试，维护在公开仓库中。",
      i3b: "策略代码",
      budget_label: "回撤预算",
      i3bp: "美股与 ETF 策略的公开实现。",
      no_public_link: "暂无公开链接。",
      i_directory: "GitHub 组织主页",
      i_directory_desc: "浏览全部公开仓库。",

      f_disc:
        "QuantStrategyLab 只发布研究与工程记录，不构成投资建议，也不公布业绩。",
      f_meta: "仅供研究 · 不构成投资建议"
    }
  };
});
