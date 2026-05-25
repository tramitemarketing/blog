'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getAllArticles, deleteArticle, saveArticle } from '@/lib/firestore'
import type { Article } from '@/types'

export default function AdminPage() {
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    getAllArticles().then(setArticles).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  async function handleDelete(id: string) {
    if (!confirm('Eliminare questo articolo?')) return
    await deleteArticle(id)
    load()
  }

  async function handleToggleStatus(article: Article) {
    const newStatus = article.status === 'published' ? 'draft' : 'published'
    await saveArticle({ ...article, status: newStatus })
    load()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-sans font-black text-imperial-blue uppercase tracking-[3px] text-sm">
          Articoli
        </h1>
        <Link
          href="/admin/articoli/nuovo"
          className="bg-mustard text-ink font-sans font-bold text-xs uppercase tracking-widest px-5 py-2.5 hover:opacity-90 transition-opacity"
        >
          + Nuovo
        </Link>
      </div>

      {loading ? (
        <p className="font-sans text-[11px] uppercase tracking-[4px] text-[rgba(17,41,107,0.3)] animate-pulse">Caricamento…</p>
      ) : articles.length === 0 ? (
        <p className="font-serif text-[rgba(17,41,107,0.4)] italic">Nessun articolo. Creane uno.</p>
      ) : (
        <>
          {/* Mobile: card list */}
          <div className="sm:hidden flex flex-col gap-3">
            {articles.map(article => (
              <div key={article.id} className="border border-[rgba(17,41,107,0.1)] bg-white p-4 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-serif text-imperial-blue leading-snug">{article.title}</p>
                  <span className={`shrink-0 font-sans text-[9px] uppercase tracking-[2px] px-2 py-1 ${
                    article.status === 'published'
                      ? 'bg-mustard/30 text-imperial-blue'
                      : 'bg-[rgba(17,41,107,0.08)] text-[rgba(17,41,107,0.4)]'
                  }`}>
                    {article.status === 'published' ? 'Pubblicato' : 'Bozza'}
                  </span>
                </div>
                <p className="font-sans text-[10px] uppercase tracking-[3px] text-[rgba(17,41,107,0.35)]">
                  {article.publishedAt.toLocaleDateString('it-IT')}
                </p>
                <div className="flex items-center gap-4 pt-1">
                  <Link
                    href={`/admin/articoli/${article.id}`}
                    className="font-sans text-[10px] uppercase tracking-[3px] text-[rgba(17,41,107,0.5)] hover:text-imperial-blue transition-colors"
                  >
                    Modifica
                  </Link>
                  <button
                    onClick={() => handleToggleStatus(article)}
                    className="font-sans text-[10px] uppercase tracking-[3px] text-[rgba(17,41,107,0.5)] hover:text-imperial-blue transition-colors"
                  >
                    {article.status === 'published' ? 'Bozza' : 'Pubblica'}
                  </button>
                  <button
                    onClick={() => handleDelete(article.id)}
                    className="font-sans text-[10px] uppercase tracking-[3px] text-red-500/50 hover:text-red-500 transition-colors"
                  >
                    Elimina
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop: table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[rgba(17,41,107,0.1)]">
                  <th className="text-left font-sans text-[10px] uppercase tracking-[3px] text-[rgba(17,41,107,0.3)] pb-4 pr-4">Titolo</th>
                  <th className="text-left font-sans text-[10px] uppercase tracking-[3px] text-[rgba(17,41,107,0.3)] pb-4 pr-4">Data</th>
                  <th className="text-left font-sans text-[10px] uppercase tracking-[3px] text-[rgba(17,41,107,0.3)] pb-4 pr-4">Stato</th>
                  <th className="text-left font-sans text-[10px] uppercase tracking-[3px] text-[rgba(17,41,107,0.3)] pb-4">Azioni</th>
                </tr>
              </thead>
              <tbody>
                {articles.map(article => (
                  <tr key={article.id} className="border-b border-[rgba(17,41,107,0.05)] hover:bg-[rgba(17,41,107,0.03)] transition-colors">
                    <td className="py-4 pr-4 font-serif text-imperial-blue">{article.title}</td>
                    <td className="py-4 pr-4 font-sans text-[10px] uppercase tracking-[3px] text-[rgba(17,41,107,0.4)] whitespace-nowrap">
                      {article.publishedAt.toLocaleDateString('it-IT')}
                    </td>
                    <td className="py-4 pr-4">
                      <span className={`font-sans text-[10px] uppercase tracking-[3px] px-2 py-1 ${
                        article.status === 'published'
                          ? 'bg-mustard/30 text-imperial-blue'
                          : 'bg-[rgba(17,41,107,0.08)] text-[rgba(17,41,107,0.4)]'
                      }`}>
                        {article.status === 'published' ? 'Pubblicato' : 'Bozza'}
                      </span>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-4">
                        <Link
                          href={`/admin/articoli/${article.id}`}
                          className="font-sans text-[10px] uppercase tracking-[3px] text-[rgba(17,41,107,0.5)] hover:text-imperial-blue transition-colors"
                        >
                          Modifica
                        </Link>
                        <button
                          onClick={() => handleToggleStatus(article)}
                          className="font-sans text-[10px] uppercase tracking-[3px] text-[rgba(17,41,107,0.5)] hover:text-imperial-blue transition-colors"
                        >
                          {article.status === 'published' ? 'Bozza' : 'Pubblica'}
                        </button>
                        <button
                          onClick={() => handleDelete(article.id)}
                          className="font-sans text-[10px] uppercase tracking-[3px] text-red-500/50 hover:text-red-500 transition-colors"
                        >
                          Elimina
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
