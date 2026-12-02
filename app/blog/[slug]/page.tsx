import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BLOG_POSTS, findPost, formatPostDate } from "@/lib/blog";
import { findTrade } from "@/lib/trades";
import { Icon } from "@/components/icons";
import { env } from "@/lib/env";

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = findPost(slug);
  if (!post) return { title: "Article introuvable" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `${env.appUrl}/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.date,
      authors: [post.author],
      tags: post.tags,
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = findPost(slug);
  if (!post) notFound();

  const relatedPosts = BLOG_POSTS.filter((item) => item.slug !== post.slug).slice(0, 3);
  const relatedTrades = post.relatedTrades.map(findTrade).filter(Boolean);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.date,
    author: { "@type": "Organization", name: post.author },
    publisher: { "@type": "Organization", name: "E-Bâtisseurs by ELECTRON", url: env.appUrl },
    mainEntityOfPage: `${env.appUrl}/blog/${post.slug}`,
    keywords: post.tags.join(", "),
    articleSection: post.category,
  };

  return (
    <div className="blog-post">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="container-ebat py-10">
        <nav className="mb-7 flex flex-wrap items-center gap-2 text-xs faint">
          <Link href="/" className="hover:underline">Accueil</Link><span>/</span>
          <Link href="/blog" className="hover:underline">Blog</Link><span>/</span>
          <span>{post.category}</span>
        </nav>

        <header className="blog-post-head">
          <div className="blog-meta">
            <span>{post.category}</span><span>{formatPostDate(post.date)}</span><span>{post.readMinutes} min de lecture</span>
          </div>
          <h1 className="display mt-4 max-w-4xl text-[38px] leading-[1.08] sm:text-[54px]">{post.title}</h1>
          <p className="mt-4 max-w-3xl text-[15px] leading-relaxed muted">{post.excerpt}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="blog-author-mark"><Icon name={post.icon} size={18} /></span>
            <div>
              <p className="text-[12.5px] font-semibold">{post.author}</p>
              <p className="text-[10.5px] faint">{post.authorRole}</p>
            </div>
            <div className="ml-auto flex flex-wrap gap-1.5">
              {post.tags.map((tag) => <span key={tag} className="badge">{tag}</span>)}
            </div>
          </div>
        </header>

        <div className="blog-post-art" style={{ background: `radial-gradient(640px 340px at 80% 0%, hsl(${post.hue} 44% 34%), transparent 70%), linear-gradient(150deg, hsl(${post.hue} 30% 17%), #090d12)` }}>
          <span className="blog-post-art-icon"><Icon name={post.icon} size={72} /></span>
          <p>{post.category} · E-Bâtisseurs</p>
        </div>

        <div className="blog-post-layout">
          <article className="blog-prose">
            <p className="blog-lead">{post.intro}</p>
            {post.sections.map((section, index) => (
              <section key={section.title} id={`section-${index + 1}`}>
                <h2>{section.title}</h2>
                {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                {section.bullets && (
                  <ul>
                    {section.bullets.map((bullet) => (
                      <li key={bullet}><Icon name="check" size={14} /> {bullet}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            <div className="blog-cta">
              <p className="kicker">Passer à l&apos;action</p>
              <h2 className="display mt-1 text-[26px]">Chiffrez votre prochain chantier.</h2>
              <p className="mt-2 text-[12.5px] muted">Catalogue, estimation et devis en FCFA, avec livraison chantier.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/estimation" className="btn btn-primary">Estimer mon chantier</Link>
                <Link href="/catalogue" className="btn">Voir le catalogue</Link>
              </div>
            </div>
          </article>

          <aside className="blog-side">
            <div className="blog-side-card">
              <p className="kicker">Sommaire</p>
              <ol>
                {post.sections.map((section, index) => (
                  <li key={section.title}>
                    <a href={`#section-${index + 1}`}>{section.title}</a>
                  </li>
                ))}
              </ol>
            </div>

            {relatedTrades.length > 0 && (
              <div className="blog-side-card">
                <p className="kicker">Métiers liés</p>
                <div className="mt-3 space-y-2">
                  {relatedTrades.map((trade) => trade && (
                    <Link key={trade.slug} href={`/metiers/${trade.slug}`} className="blog-side-link">
                      <Icon name={trade.icon} size={16} />
                      <span>{trade.shortName}</span>
                      <Icon name="arrow" size={13} />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="blog-side-card">
              <p className="kicker">Installer l&apos;application</p>
              <p className="mt-2 text-[12px] leading-relaxed muted">Le catalogue et le blog restent accessibles depuis votre écran d&apos;accueil.</p>
              <Link href="/installer" className="btn btn-sm mt-3 w-full"><Icon name="qr" size={14} /> Voir le QR code</Link>
            </div>
          </aside>
        </div>

        <section className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="kicker">À lire aussi</p>
              <h2 className="display mt-1 text-[28px]">Continuer sur le chantier</h2>
            </div>
            <Link href="/blog" className="btn btn-sm">Tous les articles</Link>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {relatedPosts.map((item) => (
              <Link key={item.slug} href={`/blog/${item.slug}`} className="blog-card">
                <div className="blog-card-art" style={{ background: `radial-gradient(260px 160px at 85% 10%, hsl(${item.hue} 42% 32%), transparent 72%), linear-gradient(150deg, hsl(${item.hue} 28% 16%), #0b0f14)` }}>
                  <span className="blog-card-icon"><Icon name={item.icon} size={28} /></span>
                  <span className="blog-card-category">{item.category}</span>
                </div>
                <div className="blog-card-body">
                  <div className="blog-meta"><span>{formatPostDate(item.date)}</span><span>{item.readMinutes} min</span></div>
                  <h2 className="mt-2 text-[15.5px] font-semibold leading-snug">{item.title}</h2>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
