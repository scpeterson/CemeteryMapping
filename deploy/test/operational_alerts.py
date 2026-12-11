#!/usr/bin/env python3
"""Read-only hosted TEST health checks and opt-in Cloudflare HTTPS or TLS-verified SMTP alerts."""
import argparse
from email.message import EmailMessage
from email.headerregistry import Address
import fcntl
from html import escape
import json
import os
from pathlib import Path
import re
import shutil
import smtplib
import ssl
import stat
import subprocess
import sys
import tempfile
import time
import urllib.request

ROOT = Path('/srv/nhcemeteries')
STATE = Path('/var/lib/nhcemeteries-alerts')
CONFIG = Path('/etc/nhcemeteries-alerts.env')
REMINDER_SECONDS = 24 * 3600
SYNC_GRACE_SECONDS = 10 * 60


def private_text(path):
    info = path.lstat()
    if not stat.S_ISREG(info.st_mode) or info.st_uid != os.geteuid() or info.st_mode & 0o077:
        raise ValueError('Alert configuration and secrets must be private regular files owned by the operator.')
    return path.read_text()


def load_config(path=CONFIG):
    if not path.exists():
        return {'ALERTS_ENABLED': 'false'}
    values = {}
    for line in private_text(path).splitlines():
        line = line.strip()
        if line and not line.startswith('#'):
            key, value = line.split('=', 1)
            values[key.strip()] = value.strip().strip('\"\'')
    if values.get('ALERTS_ENABLED', 'false') not in ('true', 'false'):
        raise ValueError('ALERTS_ENABLED must be true or false.')
    return values


def mailbox(value):
    if not value or re.search(r'[\r\n]', value):
        raise ValueError('A plain email address is required.')
    address = Address(addr_spec=value)
    if not address.username or not address.domain or address.addr_spec != value:
        raise ValueError('A plain email address is required.')
    return value


def envelope(config):
    sender = mailbox(config.get('ALERT_FROM', ''))
    recipients = [mailbox(value.strip()) for value in config.get('ALERT_TO', '').split(',')]
    if not 1 <= len(recipients) <= 5 or len(set(recipients)) != len(recipients):
        raise ValueError('Configure one to five distinct alert recipients.')
    return sender, recipients


def cloudflare_settings(config):
    account = config.get('CLOUDFLARE_EMAIL_ACCOUNT_ID', '')
    if not re.fullmatch(r'[a-f0-9]{32}', account):
        raise ValueError('A Cloudflare account ID is required.')
    token_path = Path(config.get('CLOUDFLARE_EMAIL_TOKEN_FILE', ''))
    if not token_path.is_absolute():
        raise ValueError('An absolute Cloudflare token-file path is required.')
    token = private_text(token_path).rstrip('\r\n')
    if not re.fullmatch(r'[A-Za-z0-9_-]{20,256}', token):
        raise ValueError('A valid dedicated Cloudflare sending token is required.')
    sender, recipients = envelope(config)
    return account, token, sender, recipients


class NoRedirect(urllib.request.HTTPRedirectHandler):
    # A redirect must never forward the authorization token to another endpoint.
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def deliver_cloudflare(config, subject, body):
    account, token, sender, recipients = cloudflare_settings(config)
    payload = {'from': sender, 'to': recipients,
               'subject': '[CemeteryMapping TEST] ' + subject,
               'text': body, 'html': '<pre>' + escape(body) + '</pre>'}
    request = urllib.request.Request(
        'https://api.cloudflare.com/client/v4/accounts/' + account + '/email/sending/send',
        data=json.dumps(payload).encode('utf-8'), method='POST',
        headers={'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json'})
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect(),
                                        urllib.request.HTTPSHandler(context=ssl.create_default_context()))
    with opener.open(request, timeout=20) as response:
        raw = response.read(65537)
        if response.status != 200 or len(raw) > 65536:
            raise RuntimeError('Cloudflare email response was not accepted.')
    result = json.loads(raw)
    if not isinstance(result, dict) or result.get('success') is not True or result.get('errors') != []:
        raise RuntimeError('Cloudflare email request failed.')
    outcome = result.get('result')
    if not isinstance(outcome, dict):
        raise RuntimeError('Cloudflare email delivery status is missing.')
    accepted = []
    for key in ('delivered', 'queued', 'permanent_bounces', 'suppressed_recipients'):
        values = outcome.get(key, [])
        if not isinstance(values, list) or any(not isinstance(value, str) for value in values):
            raise RuntimeError('Cloudflare email delivery status is invalid.')
        if key in ('permanent_bounces', 'suppressed_recipients') and values:
            raise RuntimeError('Cloudflare did not accept every configured recipient.')
        if key in ('delivered', 'queued'):
            accepted.extend(values)
    if len(accepted) != len(recipients) or set(accepted) != set(recipients):
        raise RuntimeError('Cloudflare did not accept every configured recipient.')
    # Queued is provider acceptance, not proof of final delivery or inbox receipt.
    return {'provider': 'cloudflare', 'acceptedRecipients': len(accepted),
            'deliveredRecipients': len(outcome.get('delivered', [])),
            'queuedRecipients': len(outcome.get('queued', []))}


def smtp_settings(config):
    host = config.get('SMTP_HOST', '')
    if not re.fullmatch(r'[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+', host):
        raise ValueError('SMTP_HOST must be a hostname.')
    mode = config.get('SMTP_TLS_MODE', 'starttls')
    if mode not in ('starttls', 'ssl'):
        raise ValueError('SMTP requires verified STARTTLS or implicit TLS.')
    port = int(config.get('SMTP_PORT', '465' if mode == 'ssl' else '587'))
    if not 1 <= port <= 65535:
        raise ValueError('SMTP_PORT is invalid.')
    sender, recipients = envelope(config)
    password_path = Path(config.get('SMTP_PASSWORD_FILE', ''))
    if not password_path.is_absolute() or not config.get('SMTP_USERNAME'):
        raise ValueError('SMTP authentication and an absolute password-file path are required.')
    password = private_text(password_path).rstrip('\r\n')
    if not password:
        raise ValueError('SMTP password is missing.')
    return host, port, mode, sender, recipients, password


def deliver_smtp(config, subject, body):
    host, port, mode, sender, recipients, password = smtp_settings(config)
    message = EmailMessage()
    message['Subject'] = '[CemeteryMapping TEST] ' + subject
    message['From'] = sender
    message['To'] = ', '.join(recipients)
    message.set_content(body)
    context = ssl.create_default_context()
    client = (smtplib.SMTP_SSL(host, port, timeout=20, context=context) if mode == 'ssl'
              else smtplib.SMTP(host, port, timeout=20))
    with client:
        if mode == 'starttls':
            client.ehlo()
            client.starttls(context=context)
            client.ehlo()
        client.login(config['SMTP_USERNAME'], password)
        refused = client.send_message(message)
        if refused:
            raise RuntimeError('One or more configured recipients were refused.')

    return {'provider': 'smtp', 'acceptedRecipients': len(recipients)}


def deliver(config, subject, body):
    provider = config.get('ALERT_PROVIDER', 'smtp')
    if provider == 'cloudflare':
        return deliver_cloudflare(config, subject, body)
    if provider == 'smtp':
        return deliver_smtp(config, subject, body)
    raise ValueError('ALERT_PROVIDER must be cloudflare or smtp.')


def read_json(path):
    return json.loads(path.read_text()) if path.exists() else {}


def save(path, value):
    path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    descriptor, temporary = tempfile.mkstemp(dir=path.parent, prefix='.alert-')
    try:
        with os.fdopen(descriptor, 'w') as stream:
            json.dump(value, stream)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(temporary, path)
    finally:
        Path(temporary).unlink(missing_ok=True)


def probe(root=ROOT, state=STATE, now=None):
    now = time.time() if now is None else now
    problems = {}
    free = shutil.disk_usage(root).free
    if free < 15 * 1024**3:
        problems['disk'] = {'severity': 'critical' if free < 10 * 1024**3 else 'warning',
                            'summary': 'Host free disk space is below the configured 15 GiB warning / 10 GiB critical thresholds.'}
    proof = read_json(root / 'backup-retention/daily-verification.json')
    verified = proof.get('verifiedAt')
    if not isinstance(verified, (int, float)) or verified > now + 300 or now - verified > 26 * 3600:
        problems['backup-stale'] = {'severity': 'critical', 'summary': 'Verified offsite daily backup is missing, invalid or older than 26 hours.'}
    outcome = read_json(state / 'backup-outcome.json')
    if outcome.get('exitCode', 0) != 0:
        problems['backup-failed'] = {'severity': 'critical', 'summary': 'The last scheduled backup command failed. Inspect the private host backup logs.'}
    runtime = root / 'app/deploy/test/runtime.env'
    # This reads only an enable flag; no token, password or account data enters a report.
    flags = {}
    for line in runtime.read_text().splitlines():
        if '=' in line and not line.lstrip().startswith('#'):
            key, value = line.split('=', 1)
            if key.strip() in ('CLOUDFLARE_ACCESS_SYNC_ENABLED', 'CLOUDFLARE_ACCESS_ACCOUNT_ID', 'CLOUDFLARE_ACCESS_GROUP_ID'):
                flags[key.strip()] = value.strip().strip('\"\'')
    if flags.get('CLOUDFLARE_ACCESS_SYNC_ENABLED') == 'true':
        sql = "SELECT json_build_object('caughtUp',revision=synced_revision AND last_error IS NULL AND attempts=0,'target',target,'ageSeconds',extract(epoch FROM now()-synced_at)) FROM cloudflare_access_sync WHERE id=1"
        try:
            result = subprocess.run(['docker', 'exec', 'nhcemeteries-test-db-1', 'psql', '-X', '-qAt', '-v', 'ON_ERROR_STOP=1', '-U', 'cemetery_app', '-d', 'cemetery_mapping_test', '-c', sql], capture_output=True, text=True, timeout=15, check=True)
            status = json.loads(result.stdout)
            expected_target = flags.get('CLOUDFLARE_ACCESS_ACCOUNT_ID', '') + '/' + flags.get('CLOUDFLARE_ACCESS_GROUP_ID', '')
            healthy = status.get('caughtUp') is True and status.get('target') == expected_target and isinstance(status.get('ageSeconds'), (int, float)) and 0 <= status['ageSeconds'] < 10 * 60
        except (OSError, ValueError, subprocess.SubprocessError):
            healthy = False
        if not healthy:
            problems['cloudflare-sync'] = {'severity': 'warning', 'summary': 'Cloudflare Access synchronization has not returned to a healthy caught-up state.'}
    return problems


def evaluate(problems, state, now):
    observed = {}
    for name, problem in problems.items():
        previous = state.get('observed', {}).get(name, {})
        first = min(previous.get('firstSeen', now), now)
        observed[name] = {**problem, 'firstSeen': first}
    active = {name: {key: item[key] for key in ['severity', 'summary']} for name, item in observed.items()
              if name != 'cloudflare-sync' or now - item['firstSeen'] >= SYNC_GRACE_SECONDS}
    changed = active != state.get('delivered', {})
    remind = bool(active) and now - state.get('lastDeliveredAt', 0) >= REMINDER_SECONDS
    return {**state, 'observed': observed}, active, changed or remind


def run(config, state_path=STATE / 'state.json', now=None, probe_fn=probe, deliver_fn=deliver):
    if config.get('ALERTS_ENABLED', 'false') != 'true':
        return {'deliveryEnabled': False}
    now = time.time() if now is None else now
    state = read_json(state_path)
    try:
        problems = probe_fn()
    except Exception:
        problems = {'monitor-check': {'severity': 'critical', 'summary': 'An operational check could not complete. Inspect the private monitor logs and configuration.'}}
    updated, active, send = evaluate(problems, state, now)
    # Persist first-seen times before delivery; never acknowledge mail that failed.
    save(state_path, updated)
    if send:
        lines = [f"{name}: {item['severity']} - {item['summary']}" for name, item in sorted(active.items())]
        subject = 'Operational alert' if active else 'Operational recovery'
        body = '\n'.join(lines) if lines else 'Previously reported operational conditions have recovered.'
        deliver_fn(config, subject, body + '\n\nNo application records, credentials or private log contents are included.\n')
        updated.update(delivered=active, lastDeliveredAt=now)
        save(state_path, updated)
    return {'deliveryEnabled': True, 'activeConditions': list(active), 'messageSent': send}


def main():
    os.umask(0o077)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['check', 'run', 'send-test', 'record-backup-exit'])
    parser.add_argument('exit_code', nargs='?', type=int)
    parser.add_argument('--scenario', choices=['delivery', 'backup-failed', 'backup-stale', 'disk', 'cloudflare-sync', 'recovery'], default='delivery')
    args = parser.parse_args()
    if args.command == 'record-backup-exit':
        if args.exit_code is None or not 0 <= args.exit_code <= 255:
            raise ValueError('A backup exit code from 0 to 255 is required.')
        save(STATE / 'backup-outcome.json', {'at': time.time(), 'exitCode': args.exit_code})
        return
    if args.command == 'check':
        print(json.dumps({'conditions': probe()}))
        return
    config = load_config()
    if args.command == 'send-test':
        if config.get('ALERTS_ENABLED') != 'true':
            raise ValueError('Delivery must be explicitly enabled before sending a test.')
        outcome = deliver(config, 'Synthetic delivery test: ' + args.scenario, 'This is the requested synthetic ' + args.scenario + ' alert test. No backup, account, service or data state was changed. No application records or credentials are included.')
        print(json.dumps({'testMessageAcceptedByProvider': True, **outcome}))
        return
    STATE.mkdir(mode=0o700, parents=True, exist_ok=True)
    with (STATE / 'monitor.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        print(json.dumps(run(config)))


if __name__ == '__main__':
    try:
        main()
    except Exception as error:
        # Provider replies can contain supplied data. Log only a bounded error class.
        print(json.dumps({'operationalAlertError': type(error).__name__, 'deliveryAcknowledged': False}), file=sys.stderr)
        sys.exit(2)
