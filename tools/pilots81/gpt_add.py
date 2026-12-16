# Добавить ответ ChatGPT (текст с таблицей «|») в research/0.81/drivers/attrs_gpt<пачка>.tsv: python3 gpt_add.py <файл> <пачка>
import re,sys,os,csv
src,pk=sys.argv[1],sys.argv[2];out=f'research/0.81/drivers/attrs_gpt{pk}.tsv'
H=['id','имя','скорость','старт','обгон','защита','торможение','шины_и_машина','опыт','дождь','выносливость','основание','источник','пачка']
old={}
if os.path.exists(out):
  for r in csv.DictReader(open(out),delimiter='\t'):old[r['id']]=[r[h] for h in H]
n=0
for l in open(src):
  c=[x.strip() for x in l.strip().strip('|').split('|')]
  if len(c)>=13 and re.match(r'^[a-z_0-9]+$',c[0]) and c[2].isdigit():old[c[0]]=c[:13]+[pk];n+=1
with open(out,'w') as f:
  f.write('\t'.join(H)+'\n')
  for v in old.values():f.write('\t'.join(v)+'\n')
print('добавлено',n,'всего в пачке',len(old))
