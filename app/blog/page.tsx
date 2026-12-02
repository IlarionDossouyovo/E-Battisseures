import Link from "next/link";
import type { Metadata } from "next";
import { BLOG_POSTS, formatPostDate } from "@/lib/blog";
import { Icon } from "@/components/icons";
import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "Blog chantier — conseils matériaux et méthodes",
  description:
    "Conseils pratiques pour construire au Bénin : prix du ciment, budget villa, étanchéité, carrelage, sécurité chantier et installation de l'application.",
  alternates: { canonical: `${env.appUrl}/blog` },
};

type SearchParams = Promise<{ categorie?: string }>;

export default async function BlogPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const posts = [...BLOG_POSTS].sort((a, b) => b.date.localeCompare(a.date));
  const categories = [...new Set(posts.map((post) => post.category))];
  const selected = params.categorie && categories.includes(params.categorie) ? params.categorie : undefined;
  const visible = selected ? posts.filter((post) => post.category === selected) : posts;
  const [featured, ...rest] = visible;

  return (
    <div className="blog-hub">
      <div className="container-ebat py-12">
        <nav className="mb-8 flex items-center gap-2 text-xs faint">
          <Link href="/" className="hover:underline">Accueil</Link><span>/</span><span>Blog</span>
        </nav>

        <header className="blog-hub-head">
          <div>
            <p className="kicker">Le journal du chantier</p>
            <h1 className="display mt-2 text-[42px] leading-[1.04] sm:text-[56px]">
              Des conseils qui <em>tiennent sur le terrain.</em>
            </h1>
            <p className="mt-3 max-w-2xl text-[14.5px] leading-relaxed muted">
              Méthodes, quantités, sécurité et choix de matériaux. Des articles écrits pour les artisans,
              les particuliers et les équipes qui construisent au Bénin.
            </p>
          </div>
          <div className="blog-hub-count">
            <span className="display">{visible.length}</span>
            <span>{selected ? `articles · ${selected}` : "articles publiés"}</span>
          </div>
        </header>

        <div className="mt-7 flex flex-wrap gap-1.5">
          <Link href="/blog" className={`btn btn-sm ${!selected ? "btn-primary" : ""}`}>Tous</Link>
          {categories.map((category) => (
            <Link key={category} href={`/blog?categorie=${encodeURIComponent(category)}`} className={`btn btn-sm ${selected === category ? "btn-primary" : ""}`}>
              {category}
            </Link>
          ))}
        </div>

        {featured && <Link href={`/blog/${featured.slug}`} className="blog-featured mt-8">
          <div className="blog-featured-art" style={{ background: `radial-gradient(500px 300px at 80% 10%, hsl(${featured.hue} 45% 35%), transparent 70%), linear-gradient(145deg, hsl(${featured.hue} 30% 18%), #0a0e13)` }}>
            <span className="blog-featured-icon"><Icon name={featured.icon} size={50} /></span>
            <span className="blog-featured-label">À la une</span>
          </div>
          <div className="blog-featured-copy">
            <div className="blog-meta"><span>{featured.category}</span><span>{formatPostDate(featured.date)}</span><span>{featured.readMinutes} min</span></div>
            <h2 className="display mt-3 text-[30px] leading-tight sm:text-[38px]">{featured.title}</h2>
            <p className="mt-3 text-[13.5px] leading-relaxed muted">{featured.excerpt}</p>
            <span className="blog-read-link">Lire l&apos;article <Icon name="arrow" size={15} /></span>
          </div>
        </Link>}

        <section className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rest.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`} className="blog-card">
              <div className="blog-card-art" style={{ background: `radial-gradient(320px 180px at 85% 10%, hsl(${post.hue} 42% 32%), transparent 72%), linear-gradient(150deg, hsl(${post.hue} 28% 16%), #0b0f14)` }}>
                <span className="blog-card-icon"><Icon name={post.icon} size={30} /></span>
                <span className="blog-card-category">{post.category}</span>
              </div>
              <div className="blog-card-body">
                <div className="blog-meta"><span>{formatPostDate(post.date)}</span><span>{post.readMinutes} min</span></div>
                <h2 className="mt-2 text-[17px] font-semibold leading-snug">{post.title}</h2>
                <p className="mt-2 line-clamp-3 text-[12px] leading-relaxed muted">{post.excerpt}</p>
                <span className="blog-read-link mt-auto pt-4">Lire <Icon name="arrow" size={14} /></span>
              </div>
            </Link>
          ))}
        </section>

        <section className="blog-newsletter mt-12">
          <div>
            <p className="kicker">Application</p>
            <h2 className="display mt-1 text-[27px]">Emportez le blog et le catalogue sur le chantier.</h2>
            <p className="mt-2 text-sm muted">Installez l&apos;application depuis un QR code, sans store ni fichier APK.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/installer" className="btn btn-primary"><Icon name="qr" size={15} /> Installer l&apos;application</Link>
            <Link href="/metiers" className="btn">Voir les métiers</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
