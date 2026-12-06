export default function OrderLoading() {
  return (
    <div className="container-page py-12">
      <div className="h-64 animate-pulse rounded-[2.2rem] bg-forest/90" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_23rem]">
        <div className="space-y-5">
          <div className="h-80 animate-pulse rounded-[1.75rem] bg-white/60" />
          <div className="h-64 animate-pulse rounded-[1.75rem] bg-white/60" />
        </div>
        <div className="h-72 animate-pulse rounded-[1.75rem] bg-white/60" />
      </div>
    </div>
  );
}
