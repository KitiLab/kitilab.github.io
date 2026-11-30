/* KitiLab Updates, Releases & Engineering Changelog.
 * To publish a new announcement, add one entry at the TOP of window.KITILAB_UPDATES.
 * Supported categories: "releases" | "benchmarks" | "engineering"
 * See CONTRIBUTING_UPDATES.md for the copy-paste template.
 */
window.KITILAB_UPDATES = [
  {
    id: "keyrag-v2-0-0",
    date: "2026-11-30",
    category: "releases",
    tags: ["releases", "benchmarks"],
    project: "KeyRAG",
    version: "v2.0.0",
    releaseUrl: "https://github.com/KitiLab/KeyRAG/releases/tag/v2.0.0",
    projectPage: "keyrag/",
    en: {
      title: "KeyRAG v2.0.0: Native Multimodal .krag v2 Engine",
      summary: "Unifies NLP, Computer Vision, C++ PDFium figure extraction, and AST code symbol search inside one .krag SQLite file with 6.19 ms P50 latency at 100,000 chunks.",
      highlights: [
        "Added 3-line native Python SDK (ingest, context, search, search_image) alongside native coding-agent SKILL.md and zero-dependency MCP (stdio + Streamable HTTP).",
        "Added C++ pypdfium2 figure extraction with bounding boxes (98.32% nDCG@5, 100.00% R@5 across 37 arXiv figures) and offline 1.75 ms int8[256] image-to-image search (100.00% R@1).",
        "Added AST symbol-aware code chunking (80.83% nDCG@5 on 12 Python modules) and pluggable 256-d encoders (EmbeddingGemma 2 via llama-server, Gemini Embedding 2 REST, Ollama, OpenAI).",
        "Verified 33/33 automated unit, differential, and cross-modal integration tests passing."
      ]
    },
    zh: {
      title: "KeyRAG v2.0.0：原生多模态 .krag v2 单文件引擎",
      summary: "在单个 .krag SQLite 文件内统一 NLP、计算机视觉、C++ PDFium 图表提取与 AST 代码符号检索，10 万分块混合检索延迟保持 6.19 ms P50。",
      highlights: [
        "新增 3 行原生 Python SDK（ingest、context、search、search_image）、原生编码代理 SKILL.md 与零依赖 MCP（stdio 与 Streamable HTTP）。",
        "新增 C++ pypdfium2 论文图表提取与边界框坐标（37 个 arXiv 图表 98.32% nDCG@5、100.00% R@5），以及 1.75 ms 离线 int8[256] 以图搜图（100.00% R@1）。",
        "新增 AST 符号级代码分块（12 个 Python 模块 80.83% nDCG@5）与可插拔 256 维统一编码器（本地 EmbeddingGemma 2、Gemini Embedding 2 REST、Ollama、OpenAI）。",
        "全部 33 项单元测试、差分测试与跨模态集成测试通过。"
      ]
    }
  },
  {
    id: "keyrag-v1-0-1",
    date: "2026-11-30",
    category: "engineering",
    tags: ["engineering", "releases"],
    project: "KeyRAG",
    version: "v1.0.1",
    releaseUrl: "https://github.com/KitiLab/KeyRAG/releases/tag/v1.0.1",
    projectPage: "keyrag/",
    en: {
      title: "KeyRAG v1.0.1: Codebase Audit & Five Edge-Case Fixes",
      summary: "Completed a full codebase audit resolving five CLI, query-handling, SQL escaping, and benchmark plotting edge cases with 16/16 tests passing.",
      highlights: [
        "Fixed CLI argument parsing when global flags appear after subcommands.",
        "Added blank and punctuation-only query guards before FTS5 execution.",
        "Hardened SQL LIKE pattern escaping and batch duplicate validation during ingest.",
        "Fixed missing math import in benchmark chart generation; 16/16 audit tests passing."
      ]
    },
    zh: {
      title: "KeyRAG v1.0.1：全代码库审计与 5 项边界缺陷修复",
      summary: "完成代码库全面审计，修复 CLI 参数顺序、空白查询保护、SQL 转义与批量去重校验等 5 项边界问题，16 项测试全部通过。",
      highlights: [
        "修复子命令后传入全局 CLI 参数时的解析问题。",
        "在 FTS5 执行前增加空白字符串与纯标点查询保护。",
        "加固 SQL LIKE 通配符转义与批量写入重复项校验逻辑。",
        "补全基准绘图脚本中的 math 模块导入，16/16 项测试通过。"
      ]
    }
  },
  {
    id: "keyrag-v1-0-0",
    date: "2026-11-30",
    category: "benchmarks",
    tags: ["releases", "benchmarks"],
    project: "KeyRAG",
    version: "v1.0.0",
    releaseUrl: "https://github.com/KitiLab/KeyRAG/releases/tag/v1.0.0",
    projectPage: "keyrag/",
    en: {
      title: "KeyRAG v1.0.0: Initial Public Launch",
      summary: "First open-source release of KitiLab's single-file native RAG engine hitting 72.83% nDCG@10 on BEIR SciFact and 35.19% on NFCorpus with 7.4 MB blink-8M/int8 and zero PyTorch.",
      highlights: [
        "Combined live C SQLite Porter FTS5 + fts5vocab Adaptive IDF with C sqlite-vec IVF-Int8 inside one portable .krag file.",
        "Outperformed published 133 MB bge-small-en-v1.5 (70.80%) and 80 MB all-MiniLM-L6-v2 (65.29%) on BEIR SciFact using a 7.44 MB static int8 table.",
        "Documented honest cross-encoder ablation showing TinyBERT-L-2-v2 dropped SciFact nDCG@10 from 72.60% to 69.96% while slowing latency 40x to 399 ms P50."
      ]
    },
    zh: {
      title: "KeyRAG v1.0.0：首个公开开源版本发布",
      summary: "KitiLab 正式发布单文件原生 RAG 引擎，仅使用 7.4 MB blink-8M/int8 静态词向量表与零 PyTorch 依赖，在 BEIR SciFact 取得 72.83% nDCG@10，在 NFCorpus 取得 35.19%。",
      highlights: [
        "在单个可移植 .krag 文件内融合 C SQLite Porter FTS5、fts5vocab 自适应 IDF 与 C sqlite-vec IVF-Int8。",
        "仅用 7.44 MB 静态 int8 表即在 BEIR SciFact 上超过公开的 133 MB bge-small-en-v1.5 (70.80%) 与 80 MB all-MiniLM-L6-v2 (65.29%)。",
        "公开诚实消融实验：TinyBERT-L-2-v2 会使 SciFact nDCG@10 从 72.60% 降至 69.96% 且延迟增加 40 倍至 399 ms P50，因此移出默认路径。"
      ]
    }
  }
];
