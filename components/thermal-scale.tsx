const markers = [
  { value: -50, label: "−50 °C", note: "Dingin ekstrem" },
  { value: 0, label: "0 °C", note: "Es mencair" },
  { value: 37, label: "37 °C", note: "Suhu tubuh" },
  { value: 100, label: "100 °C", note: "Air mendidih" },
];

export function ThermalScale() {
  return (
    <section className="mx-auto w-full max-w-7xl px-5 sm:px-8">
      <div className="relative overflow-hidden rounded-[28px] border border-white/80 bg-white/70 px-5 py-6 shadow-sm backdrop-blur sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            Spektrum suhu
          </p>
          <p className="text-[11px] font-medium text-slate-400">
            Skala Celsius · 1 atm
          </p>
        </div>

        <div className="relative mt-9">
          <div
            role="img"
            aria-label="Spektrum suhu dari minus 50 derajat Celsius hingga 100 derajat Celsius"
            className="relative h-3.5 w-full overflow-hidden rounded-full bg-thermal"
          >
            <div className="absolute inset-0 bg-noise opacity-20" />
            {markers.map((marker) => (
              <span
                key={marker.value}
                style={{ left: `${((marker.value + 50) / 150) * 100}%` }}
                className="absolute top-0 h-full w-[2px] -translate-x-1/2 bg-white/45"
              />
            ))}
          </div>

          <div className="relative mt-3 h-14">
            {markers.map((marker, index) => {
              const percent = ((marker.value + 50) / 150) * 100;
              return (
                <div
                  key={marker.value}
                  style={{ left: `${percent}%` }}
                  className={`absolute top-0 -translate-x-1/2 ${
                    index === 1 ? "text-center" : ""
                  }`}
                >
                  <span className="mx-auto block h-2 w-2 rounded-full bg-slate-900/70" />
                  <p className="mt-2 whitespace-nowrap text-xs font-semibold text-slate-800">
                    {marker.label}
                  </p>
                  <p className="mt-0.5 hidden whitespace-nowrap text-[10px] text-slate-400 sm:block">
                    {marker.note}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
