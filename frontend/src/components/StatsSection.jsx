export default function StatsSection({ stats }) {
  return (
    <section className="bg-navy py-14">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 text-center sm:px-6 lg:grid-cols-4 lg:px-8">
        {stats.map((item) => (
          <div key={item.label}>
            <p className="text-3xl font-bold text-accent sm:text-4xl">{item.value}</p>
            <p className="mt-2 text-sm text-slate-300">{item.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}