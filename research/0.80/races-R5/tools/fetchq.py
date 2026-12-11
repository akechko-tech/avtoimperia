#!/usr/bin/env python3
"""Очередь загрузки: строки «lang:Название» из queue.txt; работает не дольше LIMIT секунд; итог — в fetched.tsv."""
import sys, time, os
import r5
LIMIT = int(sys.argv[1]) if len(sys.argv) > 1 else 440
q = [l.strip() for l in open(os.path.join(r5.HERE, 'queue.txt'), encoding='utf-8') if l.strip() and not l.startswith('#')]
done = {}
fp = os.path.join(r5.HERE, 'fetched.tsv')
if os.path.exists(fp):
    for l in open(fp, encoding='utf-8'):
        a = l.rstrip('\n').split('\t')
        done[a[0]] = a[1]
t0 = time.time()
with open(fp, 'a', encoding='utf-8') as out:
    for item in q:
        if item in done:
            continue
        if time.time() - t0 > LIMIT:
            print('time limit; left', sum(1 for x in q if x not in done)); break
        lang, title = item.split(':', 1)
        if lang == 'files':
            r = r5.wk.files(title, 12)
            out.write('%s\t%s\n' % (item, ' | '.join(r))); out.flush(); done[item] = '1'
            print(item, '->', r, flush=True)
            continue
        if lang == 'search':
            l2, qq = title.split(':', 1)
            r = r5.wk.search(l2, qq, 8)
            out.write('%s\t%s\n' % (item, ' | '.join(r))); out.flush(); done[item] = '1'
            print(item, '->', r, flush=True)
            continue
        t = r5.get(lang, title)
        out.write('%s\t%d\n' % (item, len(t))); out.flush(); done[item] = str(len(t))
        print('%6d %s [%.0fs]' % (len(t), item, time.time() - t0), flush=True)
    else:
        print('queue done')
