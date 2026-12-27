<div align="center">

# Portfólio · Tobias Teles

**Meu portfólio como aplicação full stack: um site editorial com tema claro e escuro, e um painel administrativo para editar o conteúdo sem mexer no código.**

[**Ver ao vivo**](https://tobiasteles.dev) · [Currículo](https://tobiasteles.dev/curriculo.pdf) · [LinkedIn](https://www.linkedin.com/in/tobias-teles/)

<img src="docs/inicio.png" alt="Página inicial do portfólio" width="100%" />

</div>

<p align="center">
  <img src="docs/tecnologias.png" alt="Seção Tecnologias" width="32%" />
  <img src="docs/projetos.png" alt="Seção Projetos" width="32%" />
  <img src="docs/trajetoria.png" alt="Seção Trajetória" width="32%" />
</p>

---

## `01 //` O que tem aqui

**Para quem visita**
- Seções de perfil, tecnologias, projetos, trajetória, perguntas e contato, com menu que acompanha a rolagem
- Tema claro e escuro
- Detalhes de cada projeto em um painel lateral
- Animações que respeitam a preferência "reduzir movimento"

**Para quem administra (`/admin`)**
- Edição de perfil, tecnologias, projetos, trajetória e perguntas
- Envio de foto e imagens dos projetos
- Caixa de entrada do formulário, com avisos opcionais por e-mail (Resend) e WhatsApp (CallMeBot)

## `02 //` Stack

| Camada | Tecnologias |
| --- | --- |
| Aplicação | Next.js 15 (App Router, Server Actions), React 19, TypeScript |
| Interface | Tailwind CSS, Space Grotesk, Plus Jakarta Sans, JetBrains Mono |
| Dados | PostgreSQL no Neon, Drizzle ORM |
| Autenticação e validação | JWT com `jose`, `bcryptjs`, Zod |
| Deploy | Vercel |

## `03 //` Segurança

- Área administrativa protegida por sessão JWT validada no `middleware`
- Formulário de contato com validação Zod, honeypot e limite de 5 mensagens por hora por IP
- Cabeçalhos de segurança, incluindo CSP e HSTS

## `04 //` Rodando localmente

Requisitos: Node.js 20+ e um banco no [Neon](https://neon.tech).

```bash
git clone https://github.com/tobiasteles/portfolio-terminal.git
cd portfolio-terminal
npm install
cp .env.example .env.local   # preencha DATABASE_URL, AUTH_SECRET, ADMIN_EMAIL e ADMIN_PASSWORD
npm run db:push
npm run db:seed
npm run dev
```

O site abre em `http://localhost:3000` e o painel em `/admin`. As demais variáveis estão comentadas no `.env.example`.

## `05 //` Evolução

O projeto começou como um terminal, virou uma cena 3D com um buraco negro e hoje é um site editorial, mais direto de ler. O nome do repositório vem da primeira versão.
