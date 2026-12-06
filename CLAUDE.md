# Regras do projeto CRM

Este é o manual lido no início de toda sessão. Siga todas as regras abaixo.

## Fonte da verdade
- O `prd.md` e o `design.md` são a fonte da verdade do projeto. Consulte os dois antes de qualquer tarefa.
- Sempre que uma funcionalidade ou regra nova for implementada, atualize o `prd.md`: marque o item como concluído e descreva as regras na seção "Regras das funcionalidades implementadas".

## Como construir
- Prioridade máxima é simplicidade: use a solução mais simples que resolve.
- Use Next.js (que é feito sobre o React) como base: telas e servidor no mesmo projeto, do jeito que o mercado constrói hoje.
- Nenhuma senha ou chave dentro do código. Segredos ficam em arquivo próprio (`.env.local`), que nunca vai para o repositório.

## Como trabalhar comigo
- Explicações sempre em português direto, sem jargão desnecessário.
- Faça somente o que eu pedir em cada etapa. Nada de extras por conta própria.
- Antes de mudanças grandes, me explique em 2 frases o que vai fazer.
- Toda entrega termina com uma seção **"Como testar"**.
