export default function CategoryFilter({
  categories,
  current,
  onSelect,
}: {
  categories: string[];
  current: string;
  onSelect: (category: string) => void;
}) {
  return (
    <nav
      className="motion-safe:animate-rise motion-safe:[animation-delay:100ms] mb-[22px] flex flex-wrap justify-center gap-[7px] tablet:mb-[34px] tablet:gap-2.5"
      aria-label="Categorias"
    >
      {categories.map((category) => (
        <button
          className="cursor-pointer rounded-full border border-sage bg-porcelain px-[14px] py-[9px] text-[13px] transition-colors motion-safe:transition-[background-color,color,border-color,scale] motion-safe:active:scale-95 hover:bg-sage-hover aria-pressed:border-forest aria-pressed:bg-forest aria-pressed:text-white aria-pressed:hover:bg-forest tablet:px-[23px] tablet:py-[11px] tablet:text-[14px]"
          key={category}
          aria-pressed={category === current}
          onClick={() => onSelect(category)}
        >
          {category}
        </button>
      ))}
    </nav>
  );
}
