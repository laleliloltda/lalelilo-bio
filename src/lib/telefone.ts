import type { Loja } from '@/data/lojas'

import { norm, soDigitos } from './texto'

/** "81 99935-0412" → "(81) 99935-0412" (fixo com 8 dígitos: "(81) 3333-4444"). */
export function formatarTelefone(numero: string) {
  const d = soDigitos(numero)
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return numero
}

/** Ligar pelo celular (no computador abre o app de chamadas, se houver). */
export const linkLigar = (numero: string) => `tel:+55${soDigitos(numero)}`

/** Conversa no WhatsApp com o número, sem mensagem pronta. */
export const linkWhatsApp = (numero: string) => `https://wa.me/55${soDigitos(numero)}`

export interface Contato {
  loja: Loja
  numero: string
  /** nome e endereço sem acento, para a busca */
  texto: string
  digitos: string
}

/** Lojas com o telefone de cada uma, em ordem alfabética (quem não tem número fica de fora). */
export function montarContatos(lojas: Loja[], telefones: Record<string, string>): Contato[] {
  return lojas
    .filter((loja) => telefones[loja.nome])
    .map((loja) => {
      const numero = telefones[loja.nome]
      return { loja, numero, texto: norm(`${loja.nome} ${loja.endereco}`), digitos: soDigitos(numero) }
    })
    .sort((a, b) => a.loja.nome.localeCompare(b.loja.nome, 'pt-BR'))
}

/** Busca por nome, bairro ou cidade (todas as palavras, sem acento) ou por parte do número (3 dígitos ou mais). */
export function buscarContatos(contatos: Contato[], termo: string): Contato[] {
  const t = norm(termo).trim()
  if (!t) return contatos
  const palavras = t.split(/\s+/)
  const digitos = soDigitos(t)
  return contatos.filter(
    (c) => palavras.every((p) => c.texto.includes(p)) || (digitos.length >= 3 && c.digitos.includes(digitos)),
  )
}
