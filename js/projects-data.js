/* KitiLab Open-Source Projects Registry.
 * To publish a new KitiLab project, add one object to window.KITILAB_PROJECTS.
 * See CONTRIBUTING_UPDATES.md for the exact schema.
 */
window.KITILAB_PROJECTS = [
  {
    id: "keyrag",
    name: "KeyRAG",
    version: "v2.0.0",
    license: "MIT",
    featured: true,
    pagePath: "keyrag/",
    repoUrl: "https://github.com/KitiLab/KeyRAG",
    releaseUrl: "https://github.com/KitiLab/KeyRAG/releases/tag/v2.0.0",
    en: {
      category: "Flagship · Native Multimodal AI Memory",
      tagline: "Single-file .krag SQLite engine for NLP, Computer Vision, PDF figures, and code.",
      summary: "Collapses full-text search, quantized int8 vector retrieval, C++ PDFium figure extraction, offline image similarity, and AST code symbol indexing into one portable file that runs on laptop CPU with zero PyTorch and zero Docker.",
      ctaLabel: "Open KeyRAG Page",
      specs: [
        { label: "BEIR SciFact", value: "72.83% nDCG@10" },
        { label: "100k Scale Latency", value: "6.19 ms P50" },
        { label: "Install Footprint", value: "12 MB / 0 PyTorch" },
        { label: "Offline Vision Lane", value: "1.75 ms int8[256]" }
      ]
    },
    zh: {
      category: "旗舰项目 · 原生多模态 AI 记忆引擎",
      tagline: "面向 NLP、计算机视觉、PDF 图表与源码的单文件 .krag SQLite 引擎。",
      summary: "将全文检索、int8 量化向量检索、C++ PDFium 图表提取、离线以图搜图与 AST 代码符号索引收敛进单个便携文件，在笔记本 CPU 上运行，无需 PyTorch 与 Docker。",
      ctaLabel: "打开 KeyRAG 专题页",
      specs: [
        { label: "BEIR SciFact", value: "72.83% nDCG@10" },
        { label: "10 万分块延迟", value: "6.19 ms P50" },
        { label: "安装总体积", value: "12 MB / 0 PyTorch" },
        { label: "离线视觉通道", value: "1.75 ms int8[256]" }
      ]
    }
  }
];
