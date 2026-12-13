"""Reconstruct the two public CSVs from the BC Stats workbook. Python 3.10+, openpyxl."""
import calendar
import csv
import hashlib
import sys
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parent
DIGEST = 'ba29a112937febde10fa3379a6f12ecba49e430f94acada1e1804cf04a495ee0'
CODES = ['NS','NB','QC','ON','MB','SK','AB','BC']
PROV = ['Nova Scotia','New Brunswick','Quebec','Ontario','Manitoba','Saskatchewan','Alberta','British Columbia']
MARKETS = ['World','United States','Japan','Mainland China','South Korea']

def records(book, group, names, last):
    monthly = list(book['Monthly-'+group].values)
    annual = list(book['Annual-'+group].values)
    cols = [monthly[1].index(name)+1 for name in names]
    for c,name in zip(cols,names):
        assert monthly[2][c] == annual[3][c-1] == 'Quantity'
        assert annual[2][c-2] == name
    quarters, years = [], []
    for year in range(2010,last+1):
        months = [r for r in monthly if r[0] == year]
        assert [r[1] for r in months] == list(calendar.month_name)[1:]
        a, = [r for r in annual if r[0] == year]
        totals = [a[c-1] for c in cols]
        assert totals == [sum(r[c] for r in months) for c in cols]
        years.append([year]+totals)
        for q in range(4):
            quarters.append([year,q+1]+[sum(r[c] for r in months[3*q:3*q+3]) for c in cols])
    return quarters,years

def write(name, columns, rows):
    with (ROOT / name).open('w', newline='') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow(columns)
        w.writerows(rows)

if __name__ == '__main__':
    file=Path(sys.argv[1])
    if hashlib.sha256(file.read_bytes()).hexdigest()!=DIGEST:
        sys.exit('Different source vintage. Inspect revisions before changing the pinned workbook hash.')
    book=openpyxl.load_workbook(file,data_only=True,read_only=True)
    q,p=records(book,'Prov',PROV,2019)
    _,dest=records(book,'Dest',MARKETS,2025)
    gaps=[(u[0],u[-1],d[2]) for u,d in zip(p,dest) if u[-1]!=d[2]]
    assert gaps == [(2019,12957770,12787813)], gaps
    print('2019 U.S. volume differs across sheets (year, province, destination)',gaps)
    write('quarters.csv',['year','quarter']+CODES,q)
    write('markets.csv',['year','world','us','japan','china','korea'],dest)
