import { exercises, locales, getTranslation, getMedia } from "../lib/server-data";
import { localize, searchText } from "../lib/catalog";

export const dynamic = "force-dynamic";
export default async function Home({searchParams}: {searchParams: Promise<{q?: string; locale?: string; page?: string}>}) {
  const params = await searchParams;
  const locale = locales.some(l => l.locale === params.locale) ? params.locale! : "pt-BR";
  const t = getTranslation(locale);
  const query = typeof params.q === "string" ? params.q.slice(0,200) : "";
  const needle = searchText(query);
  const matches = exercises.map(ex => ({canonical:ex, localized:localize(ex,t)})).filter(({canonical,localized}) =>
    searchText([canonical.name, canonical.slug, ...canonical.aliases, localized.name, ...localized.aliases, ...localized.primaryMuscles, ...localized.equipment].join(" ")).includes(needle))
    .map(row => ({...row, media: getMedia(row.canonical)}))
    .sort((a,b) => Number(Boolean(b.media))-Number(Boolean(a.media)));
  const size=12, pages=Math.max(1,Math.ceil(matches.length/size));
  const requested = Number(params.page);
  const page = Number.isSafeInteger(requested) ? Math.min(pages, Math.max(1,requested)) : 1;
  const href = (n:number) => "/?" + new URLSearchParams({q:query,locale,page:String(n)}).toString();
  return <main className="shell">
    <header className="top"><span className="brand"><span className="mark">T</span> treino.</span><a href="#creditos">Créditos</a></header>
    <section className="intro"><p className="eyebrow">BIBLIOTECA DE MOVIMENTO</p><h1>Encontra o teu<br/>próximo exercício.</h1><p>Explora movimentos, músculos e equipamento num só lugar.</p></section>
    <form className="search" method="get">
      <label className="field"><span>Pesquisar exercício</span><input name="q" defaultValue={query} placeholder="Ex.: agachamento, halteres, costas"/></label>
      <label className="field locale"><span>Idioma dos exercícios</span><select name="locale" defaultValue={locale}>{locales.map(l=><option key={l.locale} value={l.locale}>{l.nativeName}</option>)}</select></label>
      <button type="submit">Pesquisar</button>
    </form>
    <div className="results"><h2>Exercícios</h2><p>{matches.length} resultados</p></div>
    <div className="grid">{matches.slice((page-1)*size,page*size).map(({localized:ex,media}) => {
      return <article className="exercise" key={ex.id}>
        {media ? <video className="visual" controls controlsList="nodownload" muted loop playsInline preload="none" poster={media.posterUrl} src={media.videoUrl} aria-label={ex.name}/> : <div className="visual placeholder">Vídeo indisponível</div>}
        <div className="detail"><span className="chip">{ex.difficulty}</span><h3>{ex.name}</h3><p>{ex.primaryMuscles.join(" · ")}</p><p className="equip">{ex.equipment.join(" · ") || "Sem equipamento"}</p></div>
      </article>
    })}</div>
    {matches.length===0 && <p className="empty">Nenhum exercício corresponde à pesquisa.</p>}
    <nav className="pagination" aria-label="Paginação">{page>1?<a href={href(page-1)}>← Anterior</a>:<span/>}<span>Página {page} de {pages}</span>{page<pages?<a href={href(page+1)}>Seguinte →</a>:<span/>}</nav>
    <footer id="creditos">Metadados de exercícios: <a href="https://movekit.com">MoveKit</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Dados adaptados para pesquisa; os vídeos têm licença própria.</footer>
  </main>;
}
