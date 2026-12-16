from pathlib import Path
import json, html
r=Path(__file__).resolve().parents[1]
m=json.loads((r/'results/metrics.json').read_text())
s=m['test']; val=m['validation']
pct=lambda x:f'{x:.1%}'
def pretty(t): return t.replace('_',' ').replace('?','')
pts=' '.join(f'{66+505*x["review_rate"]:.1f},{256-218*x["error_catch_rate"]:.1f}' for x in m['curve'])
vx=66+505*val['review_rate']; vy=256-218*val['error_catch_rate']; budget=66+505*.2
g=[]
for i in range(0,101,25):
    x=66+505*i/100; y=256-218*i/100
    g.append(f'<path d="M66 {y}H571" stroke="#dfdbd1"/><text x="55" y="{y+4}" text-anchor="end">{i}%</text><text x="{x}" y="277" text-anchor="middle">{i}%</text>')
chart=f'''<svg viewBox="0 0 596 306" role="img" aria-labelledby="charttitle"><title id="charttitle">On validation data, review 19.6% of cases to catch 68.4% of errors</title><g font-family="system-ui" font-size="11" fill="#5a655e">{''.join(g)}
<path d="M{budget} 38V256" stroke="#805b6b" stroke-dasharray="5 4"/><text x="{budget+8}" y="49" fill="#805b6b">20% review budget</text>
<polyline points="{pts}" stroke="#167463" stroke-width="3" fill="none" stroke-linejoin="round"/>
<circle cx="{vx}" cy="{vy}" r="7" fill="#167463" stroke="white" stroke-width="2"/><text x="{vx+11}" y="{vy-8}" fill="#11463d" font-weight="700">19.6% / 68.4%</text>
<text x="68" y="20">Routing errors caught</text><text x="570" y="296" text-anchor="end">Requests sent to review</text></g></svg>'''
conf=''.join(f'<tr><td>{html.escape(pretty(c["actual"]))}</td><td>{html.escape(pretty(c["predicted"]))}</td><td>{c["errors"]}</td><td>{c["flagged"]}</td></tr>' for c in m['confusion'][:5])
(r/'index.html').write_text(f'''<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Where the AI Router Gets It Wrong | Applied GenAI Portfolio Lab</title>
<style>
*{{box-sizing:border-box}}body{{margin:0;background:#f7f4ed;color:#222821;font:16px/1.55 system-ui,sans-serif}}main{{width:min(1080px,calc(100% - 36px));margin:auto}}header{{padding:55px 0 30px;border-bottom:1px solid #d8d5ca}}.eyebrow{{font:700 12px/1.4 ui-monospace,monospace;letter-spacing:.13em;text-transform:uppercase;color:#176756}}h1,h2{{margin:.2em 0 .3em;line-height:1.07;font-family:Georgia,serif;font-weight:500}}h1{{font-size:clamp(38px,6.5vw,80px);letter-spacing:-.055em;max-width:900px}}h2{{font-size:clamp(25px,3.6vw,38px);letter-spacing:-.036em}}p{{margin:.55em 0;color:#505950}}header p{{max-width:700px;font-size:clamp(16px,2vw,20px)}}.facts{{display:grid;grid-template-columns:repeat(3,1fr);border-bottom:1px solid #d8d5ca;margin-bottom:28px}}.facts div{{padding:17px 12px 18px 0}}.facts strong{{font:500 clamp(27px,5vw,52px)/1 Georgia,serif;color:#176756;display:block}}.facts small{{display:block;margin-top:4px;color:#47534b}}.grid{{display:grid;grid-template-columns:1.2fr 1fr;gap:18px}}.panel{{background:#fffdf8;border:1px solid #e1ddd3;padding:clamp(15px,2.6vw,25px)}}svg{{width:100%;display:block}}table{{width:100%;border-collapse:collapse;font-size:13px;margin-top:12px;text-align:left}}th,td{{padding:8px 5px;border-bottom:1px solid #e1ddd3}}tr td:nth-child(n+3){{text-align:center}}aside{{background:#e8eee7;margin:18px 0;padding:20px;border-left:4px solid #176756}}footer{{border-top:1px solid #d8d5ca;margin:30px 0 46px;padding-top:14px;color:#505950;font-size:13px}}a{{color:#126452}}@media(max-width:760px){{.grid{{grid-template-columns:1fr}}header{{padding-top:30px}}}}
</style><main>
<header><div class="eyebrow">Product analytics · SQL case study / 01</div><h1>Where the AI router gets it wrong.</h1><p>How much human review do you need to catch most routing mistakes? I tested a simple confidence rule on public banking-support examples, then used PostgreSQL to measure the trade-off.</p></header>
<div class="facts" aria-label="Held-out test results"><div><strong>{pct(s['baseline_accuracy'])}</strong><small>Baseline intent accuracy</small></div><div><strong>{pct(s['review_rate'])}</strong><small>Sent to human review</small></div><div><strong>{pct(s['error_catch_rate'])}</strong><small>Routing errors flagged</small></div></div>
<div class="grid"><section class="panel"><div class="eyebrow">01 / Validation</div><h2>Choose a review budget first.</h2><p>68.4% of validation errors fall inside a 20% review budget. The resulting margin threshold, <b>0.24</b>, is frozen before testing.</p>{chart}</section>
<section class="panel"><div class="eyebrow">02 / Held-out test</div><h2>Look past average accuracy.</h2><p>The same policy flagged <b>{s['errors_caught']} of {s['errors_caught']+s['errors_escaped']}</b> errors. Here are the most common directions of confusion.</p>
<table><thead><tr><th>Actual intent</th><th>Routed to</th><th>Errors</th><th>Flagged</th></tr></thead><tbody>{conf}</tbody></table></section></div>
<aside><div class="eyebrow">Decision</div><p><b>Use the router to suggest a destination, not take an action.</b> Pilot human review for low-margin requests. Keep identity-related routes in the reviewer queue until the team can measure their errors separately. Even with review flags, <b>{s['errors_escaped']}</b> mistakes escaped on the test set.</p></aside>
<footer><b>Evidence:</b> 3,072 deduplicated held-out examples from <a href="https://huggingface.co/datasets/PolyAI/banking77">PolyAI BANKING77</a> (CC BY 4.0). TF-IDF + logistic regression baseline, not an LLM. The top-two score margin is not a calibrated probability. No real users, account changes, or assumed perfect reviewer performance. Embedded PostgreSQL via PGlite.</footer>
</main></html>''')
