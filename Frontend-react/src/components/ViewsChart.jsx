function ViewsChart({ data = [] }) {
  const width = 640;
  const height = 220;
  const padding = { top: 16, right: 16, bottom: 36, left: 40 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;
  const baseline = padding.top + innerHeight;

  const values = data.map((item) => Number(item.total) || 0);
  const max = Math.max(1, ...values);

  const points = values.map((value, index) => ({
    x:
      padding.left +
      (data.length > 1 ? (index * innerWidth) / (data.length - 1) : innerWidth / 2),
    y: padding.top + innerHeight * (1 - value / max),
    value,
    date: data[index]?.date,
  }));

  const linePoints = points.map((point) => `${point.x},${point.y}`).join(" ");
  const areaPoints = [
    `${padding.left},${baseline}`,
    ...points.map((point) => `${point.x},${point.y}`),
    `${padding.left + innerWidth},${baseline}`,
  ].join(" ");

  function dayLabel(date) {
    if (!date) return "";
    return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
      weekday: "short",
    });
  }

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto text-blue-600 dark:text-blue-400"
        role="img"
        aria-label="Grafik jumlah dibaca tujuh hari terakhir"
      >
        {[0, 0.5, 1].map((ratio) => {
          const y = padding.top + innerHeight * ratio;

          return (
            <g key={ratio}>
              <line
                x1={padding.left}
                x2={width - padding.right}
                y1={y}
                y2={y}
                strokeWidth="1"
                className="stroke-gray-200 dark:stroke-gray-700"
              />
              <text
                x={padding.left - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-gray-400 text-[10px] dark:fill-gray-500"
              >
                {Math.round(max * (1 - ratio))}
              </text>
            </g>
          );
        })}

        <polygon points={areaPoints} className="fill-blue-500/15 dark:fill-blue-400/10" />
        <polyline
          points={linePoints}
          fill="none"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
          className="stroke-current"
        />

        {points.map((point) => {
          const label = dayLabel(point.date);

          return (
            <g key={point.date ?? point.x}>
              <circle
                cx={point.x}
                cy={point.y}
                r="4"
                strokeWidth="2"
                className="fill-white stroke-current dark:fill-gray-800"
              >
                <title>{`${label}: ${point.value} dibaca`}</title>
              </circle>
              <text
                x={point.x}
                y={height - 12}
                textAnchor="middle"
                className="fill-gray-500 text-[11px] dark:fill-gray-400"
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>

      {points.length === 0 && (
        <p className="-mt-6 text-sm text-center text-gray-500 dark:text-gray-400">
          Belum ada data pembacaan.
        </p>
      )}
    </div>
  );
}

export default ViewsChart;
