/* KeyRAG v2.0.0 verified benchmark, architecture, and integration snippet dataset.
 * Source: KeyRAG-main/bench/results/{scifact,nfcorpus,scale,multidomain}.json & README.md.
 */
window.KEYRAG_DATA = {
  beir: {
    scifact: {
      id: "scifact",
      corpusDocs: 5183,
      queries: 300,
      maxScore: 80,
      systems: [
        {
          id: "keyrag-hybrid",
          name: "KeyRAG (Adaptive Hybrid)",
          engine: "C SQLite + C sqlite-vec + blink-8M",
          modelSize: "7.4 MB",
          ndcg10: 72.83,
          r10: 86.79,
          r5: 79.19,
          mrr10: 69.51,
          p50: 11.53,
          p95: 15.99,
          isKeyrag: true,
          isReference: false
        },
        {
          id: "bge-small",
          name: "BAAI/bge-small-en-v1.5",
          engine: "33M Transformer (PyTorch/ONNX)",
          modelSize: "133 MB",
          ndcg10: 70.80,
          r10: 83.00,
          r5: null,
          mrr10: null,
          p50: null,
          p95: null,
          isKeyrag: false,
          isReference: true
        },
        {
          id: "bm25-only",
          name: "BM25 Only (Porter FTS5)",
          engine: "C SQLite FTS5",
          modelSize: "0 MB",
          ndcg10: 69.33,
          r10: 82.38,
          r5: 74.69,
          mrr10: 65.85,
          p50: 6.24,
          p95: 11.49,
          isKeyrag: false,
          isReference: false
        },
        {
          id: "dense-only",
          name: "Dense Only (blink-8M/int8)",
          engine: "C sqlite-vec int8",
          modelSize: "7.4 MB",
          ndcg10: 65.64,
          r10: 79.97,
          r5: 71.44,
          mrr10: 62.26,
          p50: 6.05,
          p95: 8.70,
          isKeyrag: false,
          isReference: false
        },
        {
          id: "minilm",
          name: "all-MiniLM-L6-v2",
          engine: "22M Transformer (PyTorch/ONNX)",
          modelSize: "80 MB",
          ndcg10: 65.29,
          r10: 82.29,
          r5: null,
          mrr10: null,
          p50: null,
          p95: null,
          isKeyrag: false,
          isReference: true
        }
      ]
    },
    nfcorpus: {
      id: "nfcorpus",
      corpusDocs: 3633,
      queries: 323,
      maxScore: 40,
      systems: [
        {
          id: "keyrag-hybrid",
          name: "KeyRAG (Adaptive Hybrid)",
          engine: "C SQLite + C sqlite-vec + blink-8M",
          modelSize: "7.4 MB",
          ndcg10: 35.19,
          r10: 17.01,
          r5: 13.10,
          mrr10: 55.82,
          p50: 5.68,
          p95: 8.63,
          isKeyrag: true,
          isReference: false
        },
        {
          id: "bge-small",
          name: "BAAI/bge-small-en-v1.5",
          engine: "33M Transformer (PyTorch/ONNX)",
          modelSize: "133 MB",
          ndcg10: 34.20,
          r10: null,
          r5: null,
          mrr10: null,
          p50: null,
          p95: null,
          isKeyrag: false,
          isReference: true
        },
        {
          id: "bm25-only",
          name: "BM25 Only (Porter FTS5)",
          engine: "C SQLite FTS5",
          modelSize: "0 MB",
          ndcg10: 32.90,
          r10: 15.06,
          r5: 12.29,
          mrr10: 53.83,
          p50: 1.76,
          p95: 4.79,
          isKeyrag: false,
          isReference: false
        },
        {
          id: "minilm",
          name: "all-MiniLM-L6-v2",
          engine: "22M Transformer (PyTorch/ONNX)",
          modelSize: "80 MB",
          ndcg10: 31.83,
          r10: null,
          r5: null,
          mrr10: null,
          p50: null,
          p95: null,
          isKeyrag: false,
          isReference: true
        },
        {
          id: "dense-only",
          name: "Dense Only (blink-8M/int8)",
          engine: "C sqlite-vec int8",
          modelSize: "7.4 MB",
          ndcg10: 31.28,
          r10: 14.90,
          r5: 12.31,
          mrr10: 50.28,
          p50: 4.18,
          p95: 4.62,
          isKeyrag: false,
          isReference: false
        }
      ]
    }
  },

  scale: [
    { chunks: 1000, label: "1k", buckets: 1, fts5P50: 0.72, vecP50: 1.89, hybridP50: 2.53, hybridP95: 2.75, vaultMb: 1.2 },
    { chunks: 10000, label: "10k", buckets: 64, fts5P50: 0.99, vecP50: 2.48, hybridP50: 3.05, hybridP95: 3.33, vaultMb: 46.8 },
    { chunks: 50000, label: "50k", buckets: 64, fts5P50: 1.73, vecP50: 3.21, hybridP50: 4.17, hybridP95: 4.50, vaultMb: 97.3 },
    { chunks: 100000, label: "100k", buckets: 64, fts5P50: 1.96, vecP50: 5.00, hybridP50: 6.19, hybridP95: 6.39, vaultMb: 194.0 }
  ],

  footprint: [
    { id: "keyrag", name: "KeyRAG v2.0", mb: 12, displaySize: "12 MB", ratio: "1x", isKeyrag: true, detailKey: "fpDetailKeyrag" },
    { id: "fastembed", name: "FastEmbed ONNX + bge-small + SQLite", mb: 210, displaySize: "210 MB", ratio: "17.5x", isKeyrag: false, detailKey: "fpDetailFastembed" },
    { id: "chroma", name: "ChromaDB + MiniLM-L6 (PyTorch CPU)", mb: 1450, displaySize: "1.45 GB", ratio: "121x", isKeyrag: false, detailKey: "fpDetailChroma" },
    { id: "langchain", name: "LangChain + Qdrant + bge-base + Docker", mb: 3200, displaySize: "3.20 GB", ratio: "267x", isKeyrag: false, detailKey: "fpDetailLangchain" }
  ],

  multidomain: [
    {
      id: "nlp",
      domainKey: "domNlp",
      datasetKey: "domNlpDataset",
      primaryMetricLabel: "nDCG@10",
      primaryScore: 72.83,
      secondaryMetricLabel: "R@10",
      secondaryScore: 86.79,
      extraMetricLabel: "MRR@10",
      extraScore: 69.51,
      p50: 11.53,
      noteKey: "domNlpNote"
    },
    {
      id: "pdf-figures",
      domainKey: "domPdf",
      datasetKey: "domPdfDataset",
      primaryMetricLabel: "nDCG@5",
      primaryScore: 98.32,
      secondaryMetricLabel: "R@5",
      secondaryScore: 100.00,
      extraMetricLabel: "MRR@5",
      extraScore: 97.73,
      p50: 3.61,
      noteKey: "domPdfNote"
    },
    {
      id: "cv",
      domainKey: "domCv",
      datasetKey: "domCvDataset",
      primaryMetricLabel: "R@1",
      primaryScore: 100.00,
      secondaryMetricLabel: "R@5",
      secondaryScore: 100.00,
      extraMetricLabel: "MRR@5",
      extraScore: 100.00,
      p50: 1.75,
      noteKey: "domCvNote"
    },
    {
      id: "code",
      domainKey: "domCode",
      datasetKey: "domCodeDataset",
      primaryMetricLabel: "nDCG@5",
      primaryScore: 80.83,
      secondaryMetricLabel: "R@5",
      secondaryScore: 88.89,
      extraMetricLabel: "MRR@5",
      extraScore: 78.09,
      p50: 4.79,
      noteKey: "domCodeNote"
    }
  ],

  pdfSpeed: [
    { paper: "Attention Is All You Need", pages: 15, layoutKey: "layout1ColNeurips", parseMs: 153.9, pagesPerSec: 97.4, figures: 10 },
    { paper: "BERT", pages: 16, layoutKey: "layout2ColAcl", parseMs: 122.2, pagesPerSec: 130.9, figures: 17 },
    { paper: "RAG", pages: 19, layoutKey: "layout1ColNeurips", parseMs: 92.7, pagesPerSec: 204.9, figures: 10 }
  ],

  architectureLayers: [
    {
      id: "ingest",
      code: "L1",
      titleKey: "archL1Title",
      shortSpec: "pypdfium2 + ast + vision",
      descKey: "archL1Desc",
      metrics: [
        { labelKey: "archMetricPdfSpeed", value: "97.4 to 204.9 pages/sec" },
        { labelKey: "archMetricCodeAst", value: "Python AST · TS · JS · Rust · Go · C++ · Java" },
        { labelKey: "archMetricVisionLane", value: "Offline 1.75 ms int8[256]" }
      ],
      provenance: "(page, section) | (file, symbol, Lstart-Lend) | (asset_id, bbox)"
    },
    {
      id: "fts5",
      code: "L2",
      titleKey: "archL2Title",
      shortSpec: "Porter FTS5 + fts5vocab",
      descKey: "archL2Desc",
      metrics: [
        { labelKey: "archMetricFts100k", value: "1.96 ms P50 at 100k chunks" },
        { labelKey: "archMetricSciFactBm25", value: "69.33% nDCG@10 (0 MB model)" },
        { labelKey: "archMetricIdf", value: "O(K) fts5vocab Adaptive IDF" }
      ],
      provenance: "Live SQLite FTS5 virtual table inside .krag"
    },
    {
      id: "vec",
      code: "L3",
      titleKey: "archL3Title",
      shortSpec: "sqlite-vec IVF-Int8",
      descKey: "archL3Desc",
      metrics: [
        { labelKey: "archMetricVec100k", value: "5.00 ms P50 (64 buckets)" },
        { labelKey: "archMetricDefaultModel", value: "7.44 MB minishlab/blink-8M/int8" },
        { labelKey: "archMetricVault100k", value: "194.0 MB single .krag file" }
      ],
      provenance: "256-d L2-normalized int8 Voronoi partitions"
    },
    {
      id: "fusion",
      code: "L4",
      titleKey: "archL4Title",
      shortSpec: "Adaptive Hybrid + Modality Filter",
      descKey: "archL4Desc",
      metrics: [
        { labelKey: "archMetricHybrid100k", value: "6.19 ms P50 / 6.39 ms P95" },
        { labelKey: "archMetricSciFactHybrid", value: "72.83% nDCG@10 / 86.79% R@10" },
        { labelKey: "archMetricNoReranker", value: "TinyBERT cut (-2.64 pts, 40x slower)" }
      ],
      provenance: "modality = all | text | visual | code"
    },
    {
      id: "encoders",
      code: "L5",
      titleKey: "archL5Title",
      shortSpec: "Unified 256-d Multimodal Encoders",
      descKey: "archL5Desc",
      metrics: [
        { labelKey: "archMetricLocalCpp", value: "EmbeddingGemma 2 (llama-server)" },
        { labelKey: "archMetricCloudRest", value: "Gemini Embedding 2 REST (pure stdlib)" },
        { labelKey: "archMetricCompat", value: "Ollama & OpenAI /v1/embeddings" }
      ],
      provenance: "Matryoshka projection into shared 256-d space"
    }
  ],

  snippets: {
    sdk: {
      filename: "memory_demo.py",
      en: `from keyrag import KeyRAG

with KeyRAG("memory.krag") as kb:
    # Ingest PDFs (+ figures), images, source code, and markdown
    kb.ingest("papers/")
    ctx = kb.context("How does multi-head attention work?", budget=1000)
    figs = kb.search("Scaled Dot-Product Attention", modality="visual")
    code = kb.search("quantize int8 vector", modality="code")
    # Offline 1.75 ms image-to-image search on CPU
    imgs = kb.search_image("query_diagram.png", top_k=5)`,
      zh: `from keyrag import KeyRAG

with KeyRAG("memory.krag") as kb:
    # 写入 PDF（含图表）、图像、源码和 Markdown
    kb.ingest("papers/")
    ctx = kb.context("How does multi-head attention work?", budget=1000)
    figs = kb.search("Scaled Dot-Product Attention", modality="visual")
    code = kb.search("quantize int8 vector", modality="code")
    # 本地 CPU 1.75 ms 离线以图搜图
    imgs = kb.search_image("query_diagram.png", top_k=5)`
    },
    cli: {
      filename: "terminal.sh",
      en: `# Install native SKILL.md for Claude Code, Cursor, Codex, or Gemini CLI
keyrag install-skill --client claude
keyrag install-skill --client cursor

# Ingest PDFs, figures, images, and code into one .krag file
keyrag ingest papers/ --db memory.krag
keyrag ingest keyrag/ --db memory.krag

# Search by modality with strict token budget and JSON output
keyrag search "attention architecture diagram" --modality visual --db memory.krag --json
keyrag search "quantize int8 vector" --modality code --db memory.krag --json
keyrag search --image query_diagram.png --db memory.krag --top 5 --json`,
      zh: `# 为 Claude Code、Cursor、Codex 或 Gemini CLI 安装原生 SKILL.md
keyrag install-skill --client claude
keyrag install-skill --client cursor

# 将 PDF、图表、图像与代码统一索引至单个 .krag 文件
keyrag ingest papers/ --db memory.krag
keyrag ingest keyrag/ --db memory.krag

# 按模态过滤检索，并支持严格 Token 预算与 JSON 输出
keyrag search "attention architecture diagram" --modality visual --db memory.krag --json
keyrag search "quantize int8 vector" --modality code --db memory.krag --json
keyrag search --image query_diagram.png --db memory.krag --top 5 --json`
    },
    mcp: {
      filename: "mcp_server.sh",
      en: `# Register zero-dependency stdio MCP for Claude Desktop, Cursor, or VS Code
keyrag --db memory.krag install --client claude-desktop

# Or start Streamable HTTP MCP (/mcp) + REST (/v1/*) + OpenAPI (/openapi.json)
keyrag --db memory.krag serve --http --port 8765`,
      zh: `# 为 Claude Desktop、Cursor 或 VS Code 注册零依赖 stdio MCP
keyrag --db memory.krag install --client claude-desktop

# 或启动 Streamable HTTP MCP (/mcp) + REST (/v1/*) + OpenAPI (/openapi.json)
keyrag --db memory.krag serve --http --port 8765`
    },
    encoders: {
      filename: "multimodal_encoders.py",
      en: `from keyrag import KeyRAG

# Local C++ EmbeddingGemma 2 (llama-server --embeddings) -> unified 256-d text + vision
kb_local = KeyRAG("memory.krag", provider="embeddinggemma2", base_url="http://127.0.0.1:8080")

# Gemini Embedding 2 REST API (pure stdlib, unified 256-d text + image space)
kb_gemini = KeyRAG("memory.krag", provider="gemini")

# OpenAI-compatible or local Ollama endpoint with Matryoshka projection to 256-d
kb_ollama = KeyRAG("memory.krag", provider="ollama")`,
      zh: `from keyrag import KeyRAG

# 本地 C++ EmbeddingGemma 2 (llama-server --embeddings) -> 统一 256 维文本与视觉空间
kb_local = KeyRAG("memory.krag", provider="embeddinggemma2", base_url="http://127.0.0.1:8080")

# Gemini Embedding 2 REST API（纯标准库，统一 256 维图文向量空间）
kb_gemini = KeyRAG("memory.krag", provider="gemini")

# 兼容 OpenAI 或本地 Ollama 接口，通过 Matryoshka 截断至 256 维
kb_ollama = KeyRAG("memory.krag", provider="ollama")`
    }
  },

  reproScript: {
    en: `git clone https://github.com/KitiLab/KeyRAG.git
cd KeyRAG
python -m venv .venv && source .venv/bin/activate
pip install -e ".[export]"

# Export 7.44 MB blink-8M/int8 static table once
keyrag export-model --model minishlab/blink-8M

# Reproduce BEIR NLP, 100k scale, and 4-domain multimodal benchmarks
python bench/run_beir.py --dataset scifact
python bench/run_beir.py --dataset nfcorpus
python bench/run_scale.py --sizes 1000,10000,50000,100000
python bench/run_multidomain.py`,
    zh: `git clone https://github.com/KitiLab/KeyRAG.git
cd KeyRAG
python -m venv .venv && source .venv/bin/activate
pip install -e ".[export]"

# 导出一次 7.44 MB blink-8M/int8 静态词向量表
keyrag export-model --model minishlab/blink-8M

# 本地复现 BEIR 文本、10 万分块扩展与四大模态全部基准测试
python bench/run_beir.py --dataset scifact
python bench/run_beir.py --dataset nfcorpus
python bench/run_scale.py --sizes 1000,10000,50000,100000
python bench/run_multidomain.py`
  }
};
