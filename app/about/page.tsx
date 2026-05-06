export default function AboutPage() {
  return (
    <div className="max-w-xl space-y-8">
      <header className="space-y-3">
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-white/40 sm:text-xs">
          Sobre
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-light tracking-tight text-white sm:text-4xl">
          Julia Carolina
        </h1>
      </header>
      <div className="space-y-4 text-sm leading-relaxed text-white/55 sm:text-base">
        <p>
          Esta seção está pronta para uma biografia breve, texto de
          apresentação, histórico de exposições e contato — no mesmo ritmo
          minimalista do restante do site.
        </p>
        <p className="text-white/40">
          Substitua este texto quando tiver a redação final.
        </p>
      </div>
    </div>
  );
}
