from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os
import re

app = FastAPI(title="FunilZap AI Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Message(BaseModel):
    text: str
    sender: str

class LeadAnalysisRequest(BaseModel):
    name: str
    messages: List[Message]
    company: Optional[str] = None

class LeadAnalysisResponse(BaseModel):
    score: int
    reasons: List[str]
    summary: dict

def rule_based_analysis(req: LeadAnalysisRequest) -> LeadAnalysisResponse:
    """Fallback rule-based analysis when no LLM is available"""
    score = 50
    reasons = []
    
    full_text = " ".join([m.text.lower() for m in req.messages if m.sender == "lead"])
    
    budget_keywords = ["orçamento", "investir", "pagar", "custo", "preço", "valor", "r$"]
    urgency_keywords = ["urgente", "rápido", "hoje", "amanhã", "semana", "prazo"]
    need_keywords = ["preciso", "quero", "gostaria", "interesse", "necessito", "automação", "bot", "sistema"]
    negative_keywords = ["caro", "pensando", "talvez", "depois", "orçamento baixo"]
    
    if any(word in full_text for word in budget_keywords):
        score += 15
        reasons.append("Mencionou orçamento ou investimento")
    
    if any(word in full_text for word in urgency_keywords):
        score += 20
        reasons.append("Demonstrou urgência no atendimento")
    
    if any(word in full_text for word in need_keywords):
        score += 10
        reasons.append("Necessidade clara identificada")
    
    if req.company:
        score += 15
        reasons.append("Possui empresa estabelecida")
    
    if any(word in full_text for word in negative_keywords):
        score -= 20
        reasons.append("Possíveis objeções identificadas")
    
    if len(req.messages) >= 3:
        score += 10
        reasons.append("Engajamento ativo na conversa")
    
    score = max(0, min(100, score))
    
    need = "Sistema de automação para WhatsApp"
    if "chatbot" in full_text or "bot" in full_text:
        need = "Chatbot inteligente para atendimento"
    elif "agendamento" in full_text or "agendar" in full_text:
        need = "Sistema de agendamento automatizado"
    elif "crm" in full_text or "gestão" in full_text:
        need = "CRM integrado com WhatsApp"
    
    budget_match = re.search(r'r\$\s*(\d+\.?\d*)', full_text)
    budget = "A confirmar"
    if budget_match:
        budget = f"R$ {budget_match.group(1)}"
    elif any(word in full_text for word in budget_keywords):
        budget = "R$ 5.000 - R$ 10.000"
    
    urgency = "Média - explorando opções"
    if any(word in full_text for word in ["urgente", "rápido", "hoje", "amanhã"]):
        urgency = "Alta - precisa em 2 semanas"
    elif "prazo" in full_text or "semana" in full_text:
        urgency = "Média - até 1 mês"
    
    if not reasons:
        reasons = ["Lead inicial - aguardando mais informações"]
    
    return LeadAnalysisResponse(
        score=score,
        reasons=reasons,
        summary={
            "need": need,
            "budget": budget,
            "urgency": urgency
        }
    )

async def llm_analysis(req: LeadAnalysisRequest) -> LeadAnalysisResponse:
    """LLM-based analysis using OpenAI API"""
    try:
        import openai
        
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            return rule_based_analysis(req)
        
        client = openai.OpenAI(api_key=api_key)
        
        messages_text = "\n".join([
            f"{m.sender}: {m.text}" for m in req.messages
        ])
        
        prompt = f"""Analise este lead de vendas e retorne APENAS um JSON válido (sem markdown, sem comentários) com:
- score (0-100): probabilidade de conversão
- reasons (lista): 2-3 razões específicas do score
- summary.need: o que o lead precisa (1 frase)
- summary.budget: orçamento mencionado ou estimado
- summary.urgency: nível de urgência

Lead: {req.name}
Empresa: {req.company or "Não informada"}
Mensagens:
{messages_text}"""

        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
            max_tokens=300
        )
        
        import json
        result = json.loads(response.choices[0].message.content.strip())
        
        return LeadAnalysisResponse(
            score=result["score"],
            reasons=result["reasons"],
            summary=result["summary"]
        )
    except Exception as e:
        print(f"LLM analysis failed: {e}, falling back to rules")
        return rule_based_analysis(req)

@app.post("/analyze-lead", response_model=LeadAnalysisResponse)
async def analyze_lead(request: LeadAnalysisRequest):
    """Analyze a lead and return AI score and summary"""
    if os.getenv("OPENAI_API_KEY"):
        return await llm_analysis(request)
    return rule_based_analysis(request)

@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "llm_available": bool(os.getenv("OPENAI_API_KEY"))
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
