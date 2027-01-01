// ROC AUC from each saved training run: the git history of data-pipeline/outputs/xg_report.json in the project's repo.
const RUNS = [
  { run: "Run 1", shots: 12136, logistic: 0.8056, mine: 0.8106, statsbomb: 0.8114 },
  { run: "Run 2", shots: 12211, logistic: 0.8174, mine: 0.8215, statsbomb: 0.8225 },
  { run: "Run 3", shots: 12088, logistic: 0.803, mine: 0.8073, statsbomb: 0.8047 },
  { run: "Run 4 (final)", shots: 12128, logistic: 0.811, mine: 0.8157, statsbomb: 0.8106 },
];

const SERIES = [
  { key: "logistic", label: "Logistic regression" },
  { key: "statsbomb", label: "StatsBomb" },
  { key: "mine", label: "My XGBoost" },
] as const;

const MIN = 0.8;
const MAX = 0.825;
const TICKS = [0.8, 0.805, 0.81, 0.815, 0.82, 0.825];
const at = (v: number) => `${((v - MIN) / (MAX - MIN)) * 100}%`;

/** Dot plot: one row per training run, one mark per model. Exact values show on hover, and in the table below. */
export default function RunsChart() {
  return (
    <figure className="runs">
      <figcaption>ROC AUC on unseen shots, by training run (the axis starts at 0.800)</figcaption>
      <ul className="runs-key">
        {SERIES.map((s) => (
          <li key={s.key}>
            <span className={`runs-mark is-${s.key}`} aria-hidden="true" />
            {s.label}
          </li>
        ))}
      </ul>
      <div className="runs-plot" aria-hidden="true">
        {RUNS.map((r) => (
          <div className="runs-row" key={r.run}>
            <span className="runs-name">{r.run}</span>
            <div className="runs-track">
              {TICKS.map((t) => (
                <span key={t} className="runs-grid" style={{ left: at(t) }} />
              ))}
              {SERIES.map((s) => (
                <span key={s.key} className={`runs-mark is-${s.key}`} style={{ left: at(r[s.key]) }} />
              ))}
              <span className="runs-tip">
                {SERIES.map((s) => (
                  <span key={s.key}>
                    {s.label} <b>{r[s.key].toFixed(4)}</b>
                  </span>
                ))}
              </span>
            </div>
          </div>
        ))}
        <div className="runs-row runs-axis">
          <span />
          <div className="runs-track">
            {TICKS.map((t) => (
              <span key={t} style={{ left: at(t) }}>
                {t.toFixed(3)}
              </span>
            ))}
          </div>
        </div>
      </div>
      <details>
        <summary>See the exact numbers</summary>
        <div className="wu-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Run</th>
                <th scope="col">Unseen shots</th>
                {SERIES.map((s) => (
                  <th scope="col" key={s.key}>
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {RUNS.map((r) => (
                <tr key={r.run}>
                  <th scope="row">{r.run}</th>
                  <td>{r.shots.toLocaleString("en-GB")}</td>
                  {SERIES.map((s) => (
                    <td key={s.key}>{r[s.key].toFixed(4)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
