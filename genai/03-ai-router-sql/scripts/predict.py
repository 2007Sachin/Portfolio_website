from pathlib import Path
import csv, hashlib, json, subprocess
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

root = Path(__file__).resolve().parents[1]
revision = '57ec275d8078af65b7731c2a98be812d844a6d6b'
base = f'https://raw.githubusercontent.com/PolyAI-LDN/task-specific-datasets/{revision}/banking_data'
digests = {
    'train': 'b06e26ac675513959a63135f11b94ea7786ed02da65db93a5650d8838cbc664b',
    'test': 'd12d6e3bc4c3103966ae786dc435913c0c563dfa328f5a3646d0e62cfeeb474d',
}
def read(split):
    data = subprocess.check_output(['curl', '--fail', '--silent', '--show-error','--location','--retry','3', f'{base}/{split}.csv'])
    assert hashlib.sha256(data).hexdigest() == digests[split], f'{split} checksum mismatch'
    return [{'id':f'{split}-{i:05}', 'text':row['text'], 'y':row['category']} for i,row in enumerate(csv.DictReader(data.decode('utf-8-sig').splitlines()),1)]

train = read('train')
test = read('test')
fit, validation = train_test_split(train,test_size=.2,stratify=[x['y'] for x in train],random_state=77)
# A duplicate utterance must not artificially inflate held-out accuracy. Apply
# identical filtering to validation and test; first occurrence per text wins.
def normalize(x): return ' '.join(x['text'].casefold().split())
fit_text = {normalize(x) for x in fit}
def dedupe(rows, excluded):
    seen = set(excluded)
    result = []
    for x in rows:
        key = normalize(x)
        if key not in seen:
            seen.add(key)
            result.append(x)
    return result, seen
validation_clean, seen_validation = dedupe(validation, fit_text)
test_clean, _ = dedupe(test, seen_validation)
assert not ({normalize(x) for x in validation_clean} & {normalize(x) for x in test_clean})
tfidf = TfidfVectorizer(ngram_range=(1,2), min_df=2, sublinear_tf=True)
model = LogisticRegression(C=8,max_iter=400,random_state=77)
model.fit(tfidf.fit_transform([x['text'] for x in fit]),[x['y'] for x in fit])
rows = []
for split, items in [('validation',validation_clean),('test',test_clean)]:
    probabilities = model.predict_proba(tfidf.transform([x['text'] for x in items]))
    for x,p in zip(items,probabilities):
        ranking = p.argsort()[::-1]
        first, second = ranking[:2]
        rows.append([x['id'],split,x['y'],model.classes_[first],model.classes_[second],round(float(p[first]),9),round(float(p[first]-p[second]),9)])
with (root/'results/predictions.csv').open('w', newline='') as f:
    w=csv.writer(f,lineterminator='\n'); w.writerow(['example_id','split','actual','predicted','runner_up','top_score','margin']); w.writerows(rows)
(root/'results/source.json').write_text(json.dumps({
    'dataset':'PolyAI BANKING77','revision':revision,'license':'CC BY 4.0','sha256':digests,
    'published_train':len(train),'published_test':len(test),'model_fit_rows':len(fit),
    'validation_before_dedup':len(validation),'validation_after_dedup':len(validation_clean),'test_after_dedup':len(test_clean),
    'model':'TF-IDF word 1-2 grams + multinomial logistic regression','random_seed':77,
    'raw_utterances_exported':False
},indent=2)+'\n')
