import { describe, expect, it } from 'vitest'

import { LOJAS } from '@/data/lojas'
import { TELEFONES } from '@/data/telefones'

import { buscarContatos, formatarTelefone, linkLigar, linkWhatsApp, montarContatos } from './telefone'
import { soDigitos } from './texto'

const CONTATOS = montarContatos(LOJAS, TELEFONES)
const nomes = (termo: string) => buscarContatos(CONTATOS, termo).map((c) => c.loja.nome)

describe('telefones das lojas', () => {
  it('toda loja tem um celular com DDD do Nordeste e nenhum telefone sobra', () => {
    for (const loja of LOJAS) {
      const d = soDigitos(TELEFONES[loja.nome] ?? '')
      expect(d, loja.nome).toMatch(/^(81|82|83|87)9\d{8}$/)
    }
    const nomesLojas = new Set(LOJAS.map((l) => l.nome))
    expect(Object.keys(TELEFONES).filter((n) => !nomesLojas.has(n))).toEqual([])
  })

  it('não repete número entre lojas (cópia errada no cadastro)', () => {
    const numeros = Object.values(TELEFONES).map(soDigitos)
    expect(new Set(numeros).size).toBe(numeros.length)
  })

  it('formata e monta os links', () => {
    expect(formatarTelefone('81 99935-0412')).toBe('(81) 99935-0412')
    expect(formatarTelefone('8133334444')).toBe('(81) 3333-4444')
    expect(linkLigar('81 99935-0412')).toBe('tel:+5581999350412')
    expect(linkWhatsApp('(81) 99935-0412')).toBe('https://wa.me/5581999350412')
  })

  it('lista todas as lojas em ordem alfabética', () => {
    expect(CONTATOS).toHaveLength(LOJAS.length)
    expect(CONTATOS[0].loja.nome).toBe('Abreu e Lima')
    expect(nomes('')).toHaveLength(LOJAS.length)
  })

  it('busca por nome, cidade e número, sem acento', () => {
    expect(nomes('riomar')).toEqual(['Shopping RioMar Recife'])
    expect(nomes('sao lourenco')).toEqual(['São Lourenço'])
    expect(nomes('Caruaru')).toEqual(['Centro de Caruaru', 'Shopping Caruaru'])
    expect(nomes('shopping caruaru')).toEqual(['Shopping Caruaru'])
    expect(nomes('99657-0412')).toEqual([])
    expect(nomes('7570412')).toEqual(['Piedade'])
    expect(nomes('xyz')).toEqual([])
  })
})
