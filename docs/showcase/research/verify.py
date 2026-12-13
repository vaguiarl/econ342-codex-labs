"""Run after synthetic.py and analysis.py. No network or third-party packages needed."""
from hashlib import sha256
from pathlib import Path
from math import isclose
import json
import analysis

root = Path(__file__).resolve().parent
results = json.loads((root/'results.js').read_text().split(' = ',1)[1].strip().rstrip(';'))
base = json.loads(json.dumps(analysis.calculate()))  # JSON object keys, including years, are strings
assert all(results[k]==v for k,v in base.items())
history = base['backtest']
assert len(history)==8 and sum(x['observed']<0 for x in history)==6
assert history[-1]['observed']==-120794 and round(history[-1]['model'])==665774
assert round(base['tests']['NB']['main']['relative'],1)==15.4
assert round(base['tests']['BC']['main']['relative'],1)==36.5
assert round(base['tests']['BC']['alternateSheet']['relative'],1)==37.4
assert round(base['equal'],1)==11.0
assert round(100*base['default']['threshold'],1)==22.6

sd = json.loads((root/'synthetic.json').read_text())
assert sha256((root/'quarters.csv').read_bytes()).hexdigest()==sd['data_sha256']
expected = [sd['main'],sd['pre_only_placebo'],*sd['leave_one_donor_out'].values()]
for run in expected:
    for key in ['unit_weights','time_weights']:
        values=list(run[key].values())
        assert isclose(sum(values),1) and min(values)>=0
    assert run['weighted_regression_identity_error']<1e-7
    assert run['unit_fit']['frank_wolfe_gap']<1e-6 and run['time_fit']['frank_wolfe_gap']<1e-6
s=results['synthetic']
assert s['main']==sd['main']['ratio_change_percent'] and round(s['main'],1)==18.7
assert s['placebo']==sd['pre_only_placebo']['ratio_change_percent'] and round(s['placebo'],1)==-10.8
assert s['leaveOne']=={k:r['ratio_change_percent'] for k,r in sd['leave_one_donor_out'].items()}
assert round(s['leaveOne']['SK'],1)==-.8

cert = json.loads((root/'calendar-check.json').read_text())
assert cert['kernel_checked'] and cert['structural_status']=='passed'
assert cert['counts']['target_cells']==6 and cert['counts']['eligible_links']==12
for filename, original in [('Cases.lean','Cases.lean'),('design.json','input.json'),('lean-check.txt','lean-check.log')]:
    assert sha256((root/filename).read_bytes()).hexdigest()==cert['artifacts_sha256'][original]
print('Recomputed market and annual contrasts. Synthetic outputs, calendar record and displayed results agree.')
