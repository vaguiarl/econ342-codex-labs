#!/usr/bin/env python3
"""Synthetic DiD sensitivity analysis; reads quarterly volume CSV, writes JSON.
Dependencies: numpy, scipy. Run: python synthetic.py [quarters.csv] [synthetic.json]
Convex objectives follow synthdid (no covariates, intercepts, sparsify=NULL),
solved by SLSQP rather than its Frank-Wolfe numerical implementation.
"""
import csv, json, sys, hashlib
from pathlib import Path
import numpy as np
from scipy.optimize import minimize

DONORS = ['NB','QC','ON','MB','SK','AB','BC']

def weights(A, b, zeta, seed=None):
    am, bm = A.mean(axis=0), b.mean()
    Ac, bc = A-am, b-bm
    n, k = A.shape
    def fun(w):
        e=Ac@w-bc
        return float(e@e/n+zeta*zeta*(w@w))
    def jac(w): return 2*(Ac.T@(Ac@w-bc)/n+zeta*zeta*w)
    initial=np.ones(k)/k if seed is None else np.random.default_rng(seed).dirichlet(np.ones(k))
    opt=minimize(fun,initial,jac=jac,method='SLSQP',bounds=[(0,1)]*k,
                 constraints=[{'type':'eq','fun':lambda w:w.sum()-1,'jac':lambda w:np.ones(k)}],
                 options={'ftol':1e-14,'maxiter':20000})
    if not opt.success: raise RuntimeError(opt.message)
    w=opt.x; grad=jac(w); gap=float(grad@w-grad.min())
    assert abs(w.sum()-1)<1e-9 and min(w)>-1e-10 and gap<1e-6
    intercept=float(bm-am@w)
    return w, {'intercept':intercept,'objective':fun(w),'simplex_sum':float(w.sum()),
        'minimum_weight':float(min(w)),'frank_wolfe_gap':gap,'success':bool(opt.success),
        'residual_rmse':float(np.sqrt(np.mean((A@w+intercept-b)**2)))}

def estimate(rows, donors, pre_end=2015, post_start=2018, post_end=2019, time_seed=None):
    pre=[r for r in rows if 2010<=r['year']<=pre_end]
    post=[r for r in rows if post_start<=r['year']<=post_end]
    allrows=pre+post
    Y=np.log(np.array([[r[p] for r in allrows] for p in donors+['NS']]))
    t0=len(pre); t1=len(post); n0=len(donors)
    sigma=float(np.std(np.diff(Y[:n0,:t0],axis=1),ddof=1))
    zo=t1**0.25*sigma; zl=1e-6*sigma
    omega,od=weights(Y[:n0,:t0].T,Y[-1,:t0],zo)
    lam,ld=weights(Y[:n0,:t0],Y[:n0,t0:].mean(axis=1),zl,time_seed)
    gap=Y[-1]-omega@Y[:n0]
    effect=float(gap[t0:].mean()-gap[:t0]@lam)
    # Independent weighted two-way fixed-effect regression identity.
    sw=np.r_[omega,1.]; tw=np.r_[lam,np.ones(t1)/t1]
    W=np.zeros(Y.shape); W[-1,t0:]=1
    des=[]; target=[]; obsweights=[]
    for i in range(n0+1):
        for t in range(t0+t1):
            des.append([1.]+[float(i==j) for j in range(1,n0+1)]+[float(t==j) for j in range(1,t0+t1)]+[W[i,t]])
            target.append(Y[i,t]);obsweights.append(np.sqrt(sw[i]*tw[t]))
    X=np.array(des)*np.array(obsweights)[:,None]
    y=np.array(target)*obsweights
    regression=float(np.linalg.lstsq(X,y,rcond=None)[0][-1])
    assert abs(regression-effect)<1e-7
    return {'estimate_log_points':effect,'ratio_change_percent':float(100*np.expm1(effect)),
        'orientation':'NS minus weighted covered provinces; relative exemption eligibility',
        'pre':[f"{r['year']}Q{r['quarter']}" for r in pre],
        'post':[f"{r['year']}Q{r['quarter']}" for r in post],
        'unit_weights':dict(zip(donors,map(float,omega))),
        'time_weights':{f"{r['year']}Q{r['quarter']}":float(v) for r,v in zip(pre,lam)},
        'noise_sd':sigma,'zeta_unit':zo,'zeta_time':zl,'unit_fit':od,'time_fit':ld,
        'weighted_regression_identity_error':abs(regression-effect),
        'pre_gap_linear_slope_per_quarter':float(np.polyfit(np.arange(t0),gap[:t0],1)[0]),
        'series':[{'period':f"{r['year']}Q{r['quarter']}",'post':i>=t0,
          'ns_log':float(Y[-1,i]),'weighted_donor_log':float(omega@Y[:n0,i]),
          'centered_gap':float(gap[i]-gap[:t0]@lam)} for i,r in enumerate(allrows)]}

def main():
    base=Path(__file__).resolve().parent
    source=Path(sys.argv[1]) if len(sys.argv)>1 else base/'quarters.csv'
    output=Path(sys.argv[2]) if len(sys.argv)>2 else base/'synthetic.json'
    with source.open(newline='',encoding='utf-8-sig') as f:
        rows=[{k:(int(v) if k in ['year','quarter'] else float(v)) for k,v in r.items()} for r in csv.DictReader(f)]
    rows.sort(key=lambda r:(r['year'],r['quarter']))
    assert [(r['year'],r['quarter']) for r in rows]==[(y,q) for y in range(2010,2020) for q in range(1,5)]
    assert all(np.isfinite(r[p]) and r[p]>0 for r in rows for p in DONORS+['NS'])
    main=estimate(rows,DONORS)
    placebo=estimate(rows,DONORS,pre_end=2013,post_start=2014,post_end=2015)
    loo={d:estimate(rows,[p for p in DONORS if p!=d]) for d in DONORS}
    starts=[estimate(rows,DONORS,time_seed=s) for s in range(5)]
    result={'data_file':source.name,'data_sha256':hashlib.sha256(source.read_bytes()).hexdigest(),
        'method':'SDID convex objectives, SLSQP, intercepts, standard noise-scaled penalties, no covariates, no sparsification',
        'main':main,'pre_only_placebo':placebo,'leave_one_donor_out':loo,
        'time_weight_initialization_sensitivity':[{'seed':s,'estimate_log_points':r['estimate_log_points'],'objective':r['time_fit']['objective']} for s,r in enumerate(starts)],
        'inference':'No standard errors, confidence intervals or significance claims. Diagnostics are descriptive.',
        'causal_status':'Unverified parallel trends, no-spillover and exemption-composition premises; not promotion effect.',
        'sources':{'data':'https://catalogue.data.gov.bc.ca/dataset/ca3ad618-b023-4f22-b3f2-e9de1bee92d3/resource/c5b794b2-f067-46f4-9d75-5a9dff83573b/download/exp_softwood_exports.xlsx',
          'method':'https://doi.org/10.1257/aer.20190159',
          'recipe':'https://github.com/synth-inference/synthdid/blob/master/R/synthdid.R',
          'objective':'https://github.com/synth-inference/synthdid/blob/master/R/solver.R'}}
    output.write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps({'main':main['estimate_log_points'],'percent':main['ratio_change_percent'],'placebo':placebo['estimate_log_points'],
       'loo':{d:r['estimate_log_points'] for d,r in loo.items()},'weights':main['unit_weights'],
       'pre_rmse':main['unit_fit']['residual_rmse'],'unit_gap':main['unit_fit']['frank_wolfe_gap'],
       'time_gap':main['time_fit']['frank_wolfe_gap'],'init':[r['estimate_log_points'] for r in starts]},indent=2))
if __name__=='__main__':main()
