"""Refresh the portfolio's offline report from the Auto-Agent record, Gateway output and Keel summary."""
import argparse
import json
from pathlib import Path
import re
import subprocess

HERE = Path(__file__).resolve().parent
AUTO = '81d07444a93b3763df19c320ce5d7537beb818f2'


def report(repo):
    status = subprocess.check_output(['git', '-C', str(repo), 'show', AUTO + ':tasks/STATUS.md'], text=True)
    # Only extract the known public measurements. Exclude private paths and raw logs.
    def fields(pattern):
        match = re.search(pattern, status)
        if not match:
            raise ValueError('Review the source format and labels before updating this report.')
        return match.groups()

    detected, total, updates, p95, leader, watcher = fields(
        r'Option 49 passed on 2026-12-17\. The synthetic run detected (\d+)/(\d+) incidents across ([\d,]+) updates in 1799.9 seconds\. Measured p95 detection latency was ([\d.]+) ms\. Controller and watcher recovery took ([\d.]+) and ([\d.]+) seconds')
    suites, coverage, incidents, count, latency = fields(
        r'Option 51 passed (\d+/\d+) suites [^\n]+Measured Go coverage was ([\d.]+)%\.[^\n]+\n\nTEST-12 detected (\d+) incidents across ([\d,]+) synthetic updates\. Measured p95 detection latency was ([\d.]+) ms')
    recovered, observations, bound, writes, retries = fields(
        r'The host run passed with (\d+/\d+) faults detected and recovered on unchanged pods\. Measured (\d+) queue observations with a p95 upper bound of ([\d.]+) ms\. Policy version \d+ retained (\d+) writes after (\d+) conflict retries')
    gw = json.loads((HERE / 'gateway.json').read_text())
    if [s['A'] for s in gw['stages']] != [100, 0, 100] or gw['availability_before_probe_result'] != [True, True]:
        raise ValueError('Review the routing conclusions before publishing changed results.')
    keel = json.loads((HERE / 'keel.json').read_text())
    if (keel['test_alerts'], keel['distinct_incidents'], keel['audit_stages_per_incident'],
            keel['template_based_analyses'], keel['executed_repairs'], keel['model_generated_analyses']) != (3, 2, 6, 2, 0, 0):
        raise ValueError('Review the Keel incident walkthrough before changing its summary.')
    return {
        'auto': {'revision': AUTO, 'date': '2026-12-17', 'runs': [
            {'id': 49, 'name': 'Detection under load', 'metrics': [
                [updates, 'Synthetic updates'], [detected+'/'+total, 'Incidents detected'],
                [p95+' ms', 'P95 detection time'], [leader+' s', 'Controller recovery']],
             'note': f'The test ran for 30 minutes. The watcher recovered in {watcher} seconds. An earlier attempt missed one incident. Its cause remains unresolved in the report.'},
            {'id': 51, 'name': 'Regression suite', 'metrics': [
                [suites, 'Suites passed'], [coverage+'%', 'Go coverage'], [incidents, 'Incidents detected'], [latency+' ms', 'P95 detection time']],
             'note': f'The batch included {count} synthetic updates and ten configuration reload scenarios. Detection time measures how quickly the agent noticed a fault. Recovery took longer.'},
            {'id': 52, 'name': 'Recovery and policy', 'metrics': [
                [recovered, 'Faults recovered'], [writes, 'Policy writes retained'], [retries, 'Conflict retries'], ['≤ '+bound+' ms', 'P95 queue delay']],
             'note': f'The queue delay covers {observations} observations inside the watcher. It measures only one part of detection. The agent rejected a repeated request after the first reservation succeeded.'}
        ]},
        'gateway': dict(gw, date='2026-12-27'),
        'keel': keel
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('auto_agent_repo')
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    data = json.dumps(report(args.auto_agent_repo), ensure_ascii=False, indent=2).replace('<', r'\u003c')
    path = HERE.parent / 'index.html'
    before = path.read_text()
    start = '<script type="application/json" id="records">'
    prefix, body = before.split(start)
    _, suffix = body.split('</script>', 1)
    after = prefix + start + '\n' + data + '\n  </script>' + suffix
    if args.check:
        if after != before:
            raise SystemExit('Embedded results differ from source. Refresh and review.')
    else:
        path.write_text(after)
