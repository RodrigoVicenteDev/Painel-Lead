import { db, schema } from "../lib/db";
import { count } from "drizzle-orm";
import bcrypt from "bcryptjs";

// Usuário local de desenvolvimento. Troque a senha depois de entrar.
const EMAIL = "admin@lead.com";
const SENHA = "lead1234";
const NOME = "Rodrigo";

// Modelos iniciais — exemplos para editar na tela de Templates.
const TEMPLATES: (typeof schema.template.$inferInsert)[] = [
  {
    titulo: "Primeira abordagem",
    canal: "whatsapp",
    conteudo:
      "Olá {{contato}}, tudo bem? Aqui é o {{meu_nome}}. Trabalho com soluções para transportadoras como a {{empresa}}. Posso te enviar uma apresentação rápida?",
  },
  {
    titulo: "Follow-up / cobrança",
    canal: "whatsapp",
    conteudo:
      "Oi {{contato}}! Passando para saber se conseguiu ver o material que enviei para a {{empresa}}. Fico à disposição para tirar qualquer dúvida. 🙂",
  },
  {
    titulo: "Apresentação por e-mail",
    canal: "email",
    assunto: "Apresentação — {{empresa}}",
    conteudo:
      "Olá {{contato}},\n\nSegue nossa apresentação. Acredito que possa ajudar a {{empresa}} no dia a dia.\n\nFico à disposição para uma conversa rápida.\n\nAtenciosamente,\n{{meu_nome}}",
  },
  {
    titulo: "Reativação (sem resposta)",
    canal: "email",
    assunto: "Ainda faz sentido conversarmos?",
    conteudo:
      "Olá {{contato}},\n\nNão tive retorno sobre a {{empresa}}. Se preferir, me diga o melhor momento para falarmos — ou se não for prioridade agora, sem problemas.\n\nAbraço,\n{{meu_nome}}",
  },
];

async function main() {
  // Só cria o usuário inicial se não houver NENHUM — assim, trocar e-mail/senha no Perfil
  // não faz o próximo `npm run dev` recriar um admin com a senha padrão.
  const [{ n: usuarios }] = await db.select({ n: count() }).from(schema.usuario);
  if (usuarios === 0) {
    const hash = await bcrypt.hash(SENHA, 10);
    await db.insert(schema.usuario).values({ email: EMAIL, senhaHash: hash, nome: NOME });
    console.log(`Usuário inicial criado: ${EMAIL} (troque a senha em Meu perfil)`);
  } else {
    console.log(`${usuarios} usuário(s) já existe(m) — seed não mexe em usuários.`);
  }

  const [{ n }] = await db.select({ n: count() }).from(schema.template);
  if (n === 0) {
    await db.insert(schema.template).values(TEMPLATES);
    console.log(`${TEMPLATES.length} templates iniciais criados.`);
  }

  console.log("Seed concluído.");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
