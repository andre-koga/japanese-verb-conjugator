export default function PageTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="text-center">
      <h1 className="text-2xl font-semibold tracking-wide sm:text-3xl">{title}</h1>
      <h2 className="mt-2 text-sm font-medium tracking-widest text-muted-foreground uppercase">{subtitle}</h2>
    </div>
  );
}
