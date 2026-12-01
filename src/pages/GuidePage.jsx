import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/context'
import { Header } from '../components/Common'
import { guideCategories, searchGuide } from '../utils/guide'

export default function GuidePage() {
  const { session } = useAuth()
  const { hash } = useLocation()
  const [query, setQuery] = useState('')
  const results = useMemo(() => searchGuide(query), [query])
  const total = results.reduce((sum, category) => sum + category.articles.length, 0)
  const target = decodeURIComponent(hash.slice(1))

  useEffect(() => {
    if (!target) return
    const node = document.getElementById(target)
    if (node?.tagName === 'DETAILS') node.open = true
    node?.scrollIntoView?.({ block: 'start' })
  }, [target])

  return (
    <>
      <Header />
      <main className="dashboard guide-page">
        <div className="section-heading guide-heading">
          <div>
            <h1>Hướng dẫn sử dụng</h1>
            <p className="muted">Các bước sử dụng Ichi Meeting, từ tạo tài khoản đến điều hành cuộc họp.</p>
          </div>
          <Link className="button" to={session ? '/' : '/login'}>
            {session ? 'Về trang chủ' : 'Đăng nhập'}
          </Link>
        </div>
        <label className="guide-search">
          <span className="sr-only">Tìm hướng dẫn</span>
          <input
            type="search"
            value={query}
            maxLength={100}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm hướng dẫn, ví dụ: chia sẻ màn hình"
          />
        </label>
        {query.trim() && (
          <p className="muted" role="status">
            {total ? `Tìm thấy ${total} hướng dẫn` : 'Không tìm thấy hướng dẫn phù hợp.'}
          </p>
        )}
        <div className="guide-layout">
          <nav className="guide-nav card" aria-label="Danh mục hướng dẫn">
            {guideCategories.map((category) => (
              <a key={category.id} href={`#${category.id}`}>
                {category.title}
                <small>{category.articles.length}</small>
              </a>
            ))}
          </nav>
          <div className="guide-content">
            {results.map((category) => (
              <section
                key={category.id}
                id={category.id}
                className="guide-category"
                aria-labelledby={`${category.id}-title`}
              >
                <h2 id={`${category.id}-title`}>{category.title}</h2>
                <p className="muted">{category.summary}</p>
                {category.articles.map((article) => (
                  <details
                    key={article.id + (query.trim() ? ':search' : '')}
                    id={article.id}
                    className="guide-article card"
                    open={Boolean(query.trim()) || article.id === target || undefined}
                  >
                    <summary>{article.title}</summary>
                    <ol>
                      {article.steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                    {article.tips?.length > 0 && (
                      <ul className="guide-tips" aria-label="Mẹo">
                        {article.tips.map((tip) => (
                          <li key={tip}>{tip}</li>
                        ))}
                      </ul>
                    )}
                  </details>
                ))}
              </section>
            ))}
          </div>
        </div>
      </main>
    </>
  )
}
