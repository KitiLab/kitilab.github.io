/* KitiLab project registry. Add one bilingual object to publish another project. */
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
      category: "Flagship project · Native multimodal memory",
      tagline: "A single-file .krag SQLite engine for language, images, paper figures, and source code.",
      summary: "KeyRAG brings full-text search, quantized vector retrieval, C++ PDFium figure extraction, offline image similarity, and AST-aware code search into one portable file. It runs on local CPU hardware without PyTorch or Docker.",
      ctaLabel: "Explore KeyRAG v2.0",
      specs: [
        { label: "BEIR SciFact", value: "72.83% nDCG@10" },
        { label: "100k chunks", value: "6.19 ms P50" },
        { label: "Install footprint", value: "12 MB · 0 PyTorch" },
        { label: "Search domains", value: "4 modalities", note: "1.75 ms offline vision lane" }
      ]
    },
    zh: {
      category: "旗舰项目 · 原生多模态记忆引擎",
      tagline: "面向语言、图像、论文图表与源码的单文件 .krag SQLite 引擎。",
      summary: "KeyRAG 将全文检索、量化向量检索、C++ PDFium 图表提取、离线图像相似度检索与 AST 代码搜索整合至一个便携文件。它可在本地 CPU 上运行，无需 PyTorch 或 Docker。",
      ctaLabel: "查看 KeyRAG v2.0",
      specs: [
        { label: "BEIR SciFact", value: "72.83% nDCG@10" },
        { label: "10 万分块", value: "6.19 ms P50" },
        { label: "安装体积", value: "12 MB · 0 PyTorch" },
        { label: "检索领域", value: "4 种模态", note: "离线视觉通道 1.75 ms" }
      ]
    }
  }
];
