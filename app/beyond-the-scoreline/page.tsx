import type { Metadata } from "next";
import Link from "next/link";
import RunsChart from "./RunsChart";
import "./writeup.css";

export const metadata: Metadata = {
  title: "How I built Beyond the Scoreline · Muhammad Anas",
  description:
    "The question, the data cleaning, how I tested my expected-goals model against StatsBomb's, and what I would improve.",
};

const REPO = "https://github.com/PS128bit/Beyond-the-Scoreline";
const SITE = "https://beyond-the-scoreline.vercel.app";
const SCRIPTS = `${REPO}/blob/main/data-pipeline/scripts`;

// Figures: data-pipeline/outputs/xg_report.json in the project's repo (final training run, 22 Dec 2026).
const FINAL = [
  { name: "Logistic regression", logLoss: "0.255", brier: "0.072", auc: "0.811" },
  { name: "XGBoost (the one I used)", logLoss: "0.252", brier: "0.071", auc: "0.816", mine: true },
  { name: "StatsBomb's own xG", logLoss: "0.255", brier: "0.072", auc: "0.811" },
];

export default function WriteUp() {
  return (
    <>
      <header className="wu-top">
        <div className="wrap wu-col">
          <Link className="wu-back" href="/#beyond-the-scoreline">
            Back to my portfolio
          </Link>
          <h1>Beyond the Scoreline</h1>
          <p className="wu-deck">
            I trained my own expected-goals model on 60,335 shots to look again at Cristiano Ronaldo&apos;s biggest
            nights. On shots it had never seen, it performed level with StatsBomb&apos;s professional one.
          </p>
          <p className="wu-by">Muhammad Anas, December 2026</p>
        </div>
      </header>

      <main className="wrap wu-col wu-body">
        <section>
          <h2>The question</h2>
          <p>
            A scoreline tells you who won. It doesn&apos;t tell you whether the chances were any good. I wanted to know
            how good Ronaldo&apos;s chances really were in his biggest matches, and whether the better team on the night
            was the one that won.
          </p>
          <p>
            Expected goals (xG) answers that. It gives every shot a probability of being scored, so a 10% chance is
            worth 0.10. StatsBomb already publishes xG with its open data, but I trained my own model and kept theirs
            as the benchmark.
          </p>
        </section>

        <section>
          <h2>Cleaning the data</h2>
          <p>
            The raw data is one event file per match: every pass, carry and shot. I downloaded 2,451 men&apos;s matches
            from 11 competitions and pulled out every shot, along with the pass that set it up and where the visible
            players stood when it was taken. These were the decisions that mattered:
          </p>
          <ul>
            <li>
              <strong>Keep the story matches out.</strong> The 12 matches with a full story on the site never went into
              training. Otherwise the model would be scoring shots whose result it had already seen.
            </li>
            <li>
              <strong>Treat penalties separately.</strong> A penalty is always the same shot, so the model has nothing
              to learn from distance or angle. I gave all of them the conversion rate from the data: 73.8% of 957
              penalties.
            </li>
            <li>
              <strong>Drop shots taken straight from corners.</strong> There were only 16 in the first download, too few
              to learn from.
            </li>
            <li>
              <strong>Give missing values a meaning.</strong> If a shot had no assist, its pass details are set to
              &ldquo;no&rdquo;. If the keeper isn&apos;t in the frame, I treat them as out of position, because that is
              usually what it means.
            </li>
          </ul>
          <p>
            Each of the remaining 60,335 shots became 26 inputs: distance and angle to goal, body part, the type of pass
            before it, and what stood in the way, such as defenders between the ball and the posts. The code is in{" "}
            <a href={`${SCRIPTS}/xg_features.py`}>xg_features.py</a>.
          </p>
        </section>

        <section>
          <h2>Testing the model</h2>
          <p>
            I held back 20% of the matches and trained on the rest. I split by match, not by shot, so shots from one
            game could never sit on both sides. Then I compared three sets of predictions on the same 12,128 unseen
            shots: a simple logistic regression, XGBoost (a model built from many small decision trees) and
            StatsBomb&apos;s xG.
          </p>
          <div className="wu-scroll">
            <table>
              <caption>Final run, 12,128 unseen shots</caption>
              <thead>
                <tr>
                  <th scope="col">Model</th>
                  <th scope="col">Log loss</th>
                  <th scope="col">Brier score</th>
                  <th scope="col">ROC AUC</th>
                </tr>
              </thead>
              <tbody>
                {FINAL.map((r) => (
                  <tr key={r.name} className={r.mine ? "is-mine" : undefined}>
                    <th scope="row">{r.name}</th>
                    <td>{r.logLoss}</td>
                    <td>{r.brier}</td>
                    <td>{r.auc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="wu-note">
            Log loss and Brier score measure how far the probabilities were from what happened, so lower is better. ROC
            AUC measures how well goals are ranked above misses: 0.5 is guessing and 1 is perfect.
          </p>
          <p>
            I chose by log loss, because xG has to be a believable probability and not only a good ranking. The average
            prediction was 10.0%, and 9.9% of those shots were scored.
          </p>

          <h3>Did I beat StatsBomb?</h3>
          <p>
            One run says yes, narrowly. I don&apos;t think that holds up. I retrained each time I changed which matches
            the site covered, and every retrain drew a new set of test matches. That gave me four results to compare:
          </p>
          <RunsChart />
          <p>
            StatsBomb ranked shots slightly better in the first two runs and mine did in the last two. The scores move
            more between runs than they do between the two models. So the fair claim is that mine is level with theirs.
            What did hold in all four runs is that XGBoost beat logistic regression, which is why I used it.
          </p>
        </section>

        <section>
          <h2>What it showed</h2>
          <p>
            Across the 12 story matches, Ronaldo scored 14 goals from 60 shots worth 10.9 xG. Five of the 14 were
            penalties. That looks like finishing above expectation, but I picked these matches because they were big
            Ronaldo nights, so it says nothing about his career.
          </p>
          <p>
            The single matches are more interesting. In April 2012 Barcelona had the better chances, 2.72 xG to 1.57,
            and Real Madrid still won <span className="wu-score">2&ndash;1</span>. The 2018 Champions League final finished <span className="wu-score">3&ndash;1</span> to Madrid with the
            xG dead level at 1.48 each.
          </p>
        </section>

        <section>
          <h2>What I&apos;d improve</h2>
          <ul>
            <li>
              <strong>Test on a season it has never seen.</strong> 62% of the training matches are from 2015/16 and 21%
              involve Barcelona, because that is what the open data covers. A random split hides that. Holding out a
              whole season or league would show whether the model travels.
            </li>
            <li>
              <strong>Put a range on every score.</strong> Cross-validation and a confidence interval on the gap to
              StatsBomb would settle the question better than four separate runs.
            </li>
            <li>
              <strong>Use a third set of matches.</strong> I picked the winning model on the same shots I report. With
              two models the effect should be small, but a separate validation set would remove it, and would let me
              tune XGBoost&apos;s settings properly. I set those by hand.
            </li>
            <li>
              <strong>Take shoot-outs out of the penalty rate.</strong> My 73.8% includes shoot-out penalties, which are
              taken under different conditions from the ones in a match. The site only uses it for penalties in a match.
            </li>
          </ul>
        </section>

        <section className="wu-end">
          <p className="wu-links">
            <a className="btn btn-emerald" href={SITE} target="_blank" rel="noreferrer">
              Open the live site
            </a>
            <a className="btn btn-line" href={REPO} target="_blank" rel="noreferrer">
              View the code
            </a>
          </p>
          <p className="wu-note">
            Match data: <a href="https://github.com/statsbomb/open-data">StatsBomb open data</a>. StatsBomb&apos;s xG is
            used here only as a benchmark and was never an input to the model.
          </p>
        </section>
      </main>
    </>
  );
}
