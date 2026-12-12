import clsx from 'clsx'
import { Check, Copy, Phone, Search, Store, X } from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'

import { WhatsApp } from '@/components/icones'
import { ESTADOS, LOJAS, ORDEM_UF, type UF } from '@/data/lojas'
import { ATUALIZADO_EM, TELEFONES } from '@/data/telefones'
import { bairroCidade } from '@/lib/loja'
import { buscarContatos, formatarTelefone, linkLigar, linkWhatsApp, montarContatos, type Contato } from '@/lib/telefone'
import { norm } from '@/lib/texto'

const CONTATOS = montarContatos(LOJAS, TELEFONES)
const COR_UF: Record<UF, string> = { PE: 'bg-pink', PB: 'bg-green', AL: 'bg-orange' }

/** Copia pela área de transferência; em navegador antigo, por um campo escondido. */
async function copiarTexto(texto: string) {
  try {
    await navigator.clipboard.writeText(texto)
    return true
  } catch {
    const campo = document.createElement('textarea')
    campo.value = texto
    campo.setAttribute('readonly', '')
    campo.style.position = 'fixed'
    campo.style.opacity = '0'
    document.body.append(campo)
    campo.select()
    const ok = document.execCommand('copy')
    campo.remove()
    return ok
  }
}

function realce(nome: string, termo: string): ReactNode {
  const t = norm(termo).trim()
  const i = t ? norm(nome).indexOf(t) : -1
  if (i < 0) return nome
  return (
    <>
      {nome.slice(0, i)}
      <mark>{nome.slice(i, i + t.length)}</mark>
      {nome.slice(i + t.length)}
    </>
  )
}

/** Telefones das lojas para a equipe (bio.lalelilo.com.br/telefones/): busca, ligar, WhatsApp e copiar. */
export default function PaginaTelefones() {
  const [termo, setTermo] = useState('')
  const [aviso, setAviso] = useState<{ id: number; texto: string } | null>(null)
  const achados = useMemo(() => buscarContatos(CONTATOS, termo), [termo])
  const buscando = termo.trim() !== ''

  useEffect(() => {
    if (!aviso) return
    const t = window.setTimeout(() => setAviso(null), 2200)
    return () => window.clearTimeout(t)
  }, [aviso])

  async function copiar(c: Contato) {
    const numero = formatarTelefone(c.numero)
    const ok = await copiarTexto(numero)
    setAviso({ id: Date.now(), texto: ok ? `Copiado: ${numero}` : 'Não deu para copiar neste aparelho' })
  }

  return (
    <>
      <div className="bg" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
      <main className="mx-auto max-w-[480px] pt-7 pr-[max(16px,env(safe-area-inset-right))] pb-[max(40px,env(safe-area-inset-bottom))] pl-[max(16px,env(safe-area-inset-left))] max-[360px]:pr-[max(12px,env(safe-area-inset-right))] max-[360px]:pl-[max(12px,env(safe-area-inset-left))]">
        <header className="reveal text-center">
          <div className="logo-mini" role="img" aria-label="Lalelilo Kids">
            <span className="logo-mini-halo" />
            <span className="logo-mini-anel" />
            <span className="logo-mini-disco">
              <img src="/logo-sem-estrelas.png" alt="" width={1080} height={1080} />
            </span>
          </div>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/45 px-3.5 py-1.5 text-[12.5px] font-bold shadow-[0_10px_24px_-16px_rgba(28,35,64,.45)] backdrop-blur-md">
            <Store aria-hidden="true" className="size-3.5" />
            {CONTATOS.length} lojas em PE, PB e AL
          </p>
          <h1 className="mt-3 font-display text-[31px] leading-[1.08] font-extrabold tracking-[-.02em] max-[360px]:text-[27px]">
            Telefones das lojas
          </h1>
          <p className="mx-auto mt-2 max-w-[330px] text-[14.5px] leading-snug font-semibold">
            Toque no número para ligar ou no botão verde para chamar no WhatsApp.
          </p>
        </header>

        <div className="sticky top-0 z-20 mt-5 pt-2 pb-1">
          <label className="relative block">
            <span className="sr-only">Buscar loja, cidade ou número</span>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 z-10 size-[18px] -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={termo}
              onChange={(e) => setTermo(e.target.value)}
              placeholder="Loja, cidade ou número"
              autoComplete="off"
              enterKeyHint="search"
              className="h-[52px] w-full rounded-full border border-white/80 bg-white/95 pr-12 pl-11 text-base font-semibold text-ink shadow-card backdrop-blur-md outline-none placeholder:text-muted focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink [&::-webkit-search-cancel-button]:appearance-none"
            />
            {buscando && (
              <button
                type="button"
                onClick={() => setTermo('')}
                aria-label="Limpar a busca"
                className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-soft text-ink transition-colors hover:bg-line"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            )}
          </label>
          <p className="sr-only" aria-live="polite">
            {buscando ? `${achados.length} ${achados.length === 1 ? 'loja encontrada' : 'lojas encontradas'}` : ''}
          </p>
        </div>

        {ORDEM_UF.map((uf) => {
          const doEstado = achados.filter((c) => c.loja.uf === uf)
          if (!doEstado.length) return null
          return (
            <section
              key={uf}
              aria-labelledby={`uf-${uf}`}
              className="reveal recorte faixa-marca relative mt-4 rounded-card bg-card px-2 pt-5 pb-1.5 shadow-card max-[360px]:px-1.5"
            >
              <h2
                id={`uf-${uf}`}
                className="flex items-center justify-between gap-3 px-3 pb-1 font-display text-[19px] font-extrabold tracking-[-.01em]"
              >
                <span className="flex items-center gap-2.5">
                  <i aria-hidden="true" className={clsx('size-2.5 rounded-full', COR_UF[uf])} />
                  {ESTADOS[uf]}
                </span>
                <span className="rounded-full bg-soft px-2.5 py-0.5 font-sans text-[12.5px] font-bold text-muted-2">
                  {doEstado.length} {doEstado.length === 1 ? 'loja' : 'lojas'}
                </span>
              </h2>
              <ul className="divide-y divide-line">
                {doEstado.map((c) => (
                  <ItemTelefone key={c.loja.id} contato={c} termo={termo} aoCopiar={copiar} />
                ))}
              </ul>
            </section>
          )
        })}

        {buscando && !achados.length && (
          <div className="reveal mt-4 rounded-card bg-card px-5 py-7 text-center shadow-card">
            <p className="font-display text-[18px] font-extrabold">Nenhuma loja encontrada</p>
            <p className="mt-1 text-[14px] font-semibold text-muted">
              Tente o nome da cidade, do bairro ou do shopping.
            </p>
            <button
              type="button"
              onClick={() => setTermo('')}
              className="mt-4 inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-[14px] font-bold text-white"
            >
              Ver todas as lojas
            </button>
          </div>
        )}

        <footer className="mt-6 text-center text-[12.5px] leading-relaxed font-bold">
          <p>Atualizado em {ATUALIZADO_EM}. Algum número mudou? Avise o TI.</p>
          <p className="opacity-80">Lalelilo Kids</p>
        </footer>
      </main>

      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[max(20px,env(safe-area-inset-bottom))] z-30 flex justify-center px-4"
      >
        {aviso && (
          <span
            key={aviso.id}
            className="reveal inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[14px] font-bold text-white shadow-card"
          >
            <Check aria-hidden="true" className="size-4 text-green" />
            {aviso.texto}
          </span>
        )}
      </div>
    </>
  )
}

interface PropsItem {
  contato: Contato
  termo: string
  aoCopiar: (c: Contato) => void
}

/** Uma loja: nome, bairro e cidade; o número liga, o verde abre o WhatsApp e o último copia. */
function ItemTelefone({ contato, termo, aoCopiar }: PropsItem) {
  const { loja, numero } = contato
  return (
    <li className="px-3 py-3 max-[360px]:px-2.5">
      <p className="text-[15.5px] leading-tight font-bold">{realce(loja.nome, termo)}</p>
      <p className="mt-1 text-[12.5px] leading-snug font-semibold text-muted-2">{bairroCidade(loja)}</p>
      <div className="mt-2.5 flex items-center gap-2 max-[360px]:gap-1.5">
        <a
          href={linkLigar(numero)}
          className="group inline-flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full bg-[#EAF1FD] px-4 text-[#1E4FA3] no-underline transition-colors hover:bg-[#DCE8FC] max-[360px]:gap-2 max-[360px]:px-3"
        >
          <Phone
            aria-hidden="true"
            className="size-4 shrink-0 transition-transform duration-200 ease-suave group-hover:-rotate-12"
          />
          <span className="font-display text-[17px] font-extrabold whitespace-nowrap tabular-nums max-[360px]:text-[16px]">
            {formatarTelefone(numero)}
          </span>
          <span className="sr-only">, ligar para {loja.nome}</span>
        </a>
        <a
          href={linkWhatsApp(numero)}
          target="_blank"
          rel="noopener"
          aria-label={`Chamar ${loja.nome} no WhatsApp`}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-wa-text text-white shadow-[0_6px_14px_-6px_rgba(21,128,61,.8)] transition-transform duration-200 ease-suave hover:-translate-y-px active:scale-95 max-[360px]:size-10"
        >
          <WhatsApp className="size-5" />
        </a>
        <button
          type="button"
          onClick={() => aoCopiar(contato)}
          aria-label={`Copiar o número de ${loja.nome}`}
          className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-soft text-ink transition-colors hover:bg-line active:scale-95 max-[360px]:size-10"
        >
          <Copy aria-hidden="true" className="size-[17px]" />
        </button>
      </div>
    </li>
  )
}
