cd ~/Desktop/checkit-rag
cat > README.md << 'EOF'
# Checkit Investment Reasoning Engine

AI-powered RAG system for equity research — analyzes earnings call transcripts and SEC financial data.

## Stack
- **Retrieval**: BM25 (PostgreSQL full-text) + FlashRank reranker
- **Reasoning**: Groq Llama 3.3 70B (free) → DeepSeek-V3 fallback
- **DB**: AWS RDS PostgreSQL — 20,891 transcript chunks, 194 companies, 3,334 financial tickers
- **UI**: React + Vite

## Setup

```bash
# Backend
pip install -r requirements.txt
cp .env.example .env  # fill in your keys
python checkit_rag_backend.py  # runs on port 8001

# Frontend
cd checkit-ui
npm install
npm run dev  # runs on port 5173
```

## .env keys required
- DATABASE_URL
- GROQ_API_KEY
- DEEPSEEK_API_KEY

## Test
```bash
python test_checkit.py  # 50/50 tests
```
EOF

git add README.md
git commit -m "docs: Add README with setup instructions"
git push
