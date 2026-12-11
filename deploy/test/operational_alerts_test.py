import json
import os
from pathlib import Path
import ssl
import subprocess
import tempfile
import unittest
from unittest.mock import patch, Mock

import operational_alerts as alerts


PROBLEM = {'backup-stale': {'severity': 'critical', 'summary': 'Verified backup is stale.'}}


class AlertTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        self.state = self.root / 'monitor/state.json'
        self.sent = []
        self.config = {'ALERTS_ENABLED': 'true'}

    def send(self, config, subject, body):
        self.sent.append((subject, body))

    def run_monitor(self, problems, now):
        return alerts.run(self.config, self.state, now, lambda: problems, self.send)

    def test_disabled_monitor_does_not_probe_or_access_smtp_secrets(self):
        probe = Mock(side_effect=AssertionError('must not probe'))
        send = Mock(side_effect=AssertionError('must not send'))
        self.assertEqual(alerts.run({}, self.state, 1, probe, send), {'deliveryEnabled': False})
        self.assertFalse(self.state.exists())

    def test_new_condition_deduplicates_reminds_and_recovers(self):
        self.assertTrue(self.run_monitor(PROBLEM, 100)['messageSent'])
        self.assertFalse(self.run_monitor(PROBLEM, 200)['messageSent'])
        self.assertTrue(self.run_monitor(PROBLEM, 100 + 86400)['messageSent'])
        self.assertTrue(self.run_monitor({}, 100 + 86401)['messageSent'])
        self.assertEqual(self.sent[-1][0], 'Operational recovery')
        self.assertFalse(self.run_monitor({}, 100 + 86402)['messageSent'])
        self.assertEqual(self.state.stat().st_mode & 0o777, 0o600)

    def test_failed_delivery_is_not_acknowledged_and_is_retried(self):
        failing = Mock(side_effect=RuntimeError('private relay reply'))
        with self.assertRaises(RuntimeError):
            alerts.run(self.config, self.state, 100, lambda: PROBLEM, failing)
        self.assertNotIn('delivered', json.loads(self.state.read_text()))
        self.assertTrue(self.run_monitor(PROBLEM, 110)['messageSent'])

    def test_persistent_sync_grace_does_not_hide_other_critical_alerts(self):
        sync = {'cloudflare-sync': {'severity': 'warning', 'summary': 'Synchronization not healthy.'}}
        self.assertFalse(self.run_monitor(sync, 100)['messageSent'])
        result = self.run_monitor({**sync, **PROBLEM}, 200)
        self.assertEqual(result['activeConditions'], ['backup-stale'])
        result = self.run_monitor({**sync, **PROBLEM}, 700)
        self.assertIn('cloudflare-sync', result['activeConditions'])
        self.assertTrue(self.run_monitor(PROBLEM, 701)['messageSent'])

    def test_probe_failure_is_reported_without_exposing_error_contents(self):
        def failed_probe():
            raise RuntimeError('password=must-not-leak')
        result = alerts.run(self.config, self.state, 100, failed_probe, self.send)
        self.assertEqual(result['activeConditions'], ['monitor-check'])
        self.assertNotIn('password', self.sent[0][1])

    def test_config_and_password_permissions_and_symlinks_are_checked(self):
        config = self.root / 'settings'
        config.write_text('ALERTS_ENABLED=false\n')
        config.chmod(0o644)
        with self.assertRaises(ValueError):
            alerts.load_config(config)
        config.chmod(0o600)
        self.assertEqual(alerts.load_config(config)['ALERTS_ENABLED'], 'false')
        link = self.root / 'link'
        link.symlink_to(config)
        with self.assertRaises(ValueError):
            alerts.private_text(link)
        self.assertEqual(alerts.load_config(self.root / 'missing'), {'ALERTS_ENABLED': 'false'})

    def smtp_config(self):
        secret = self.root / 'smtp-password'
        secret.write_text('fixture-only-password\n')
        secret.chmod(0o600)
        return {'SMTP_HOST': 'smtp.example.com', 'SMTP_USERNAME': 'sender', 'SMTP_PASSWORD_FILE': str(secret), 'ALERT_FROM': 'alerts@example.com', 'ALERT_TO': 'primary@example.com,backup@example.com'}

    def test_smtp_requires_tls_and_plain_non_injectable_addresses(self):
        config = self.smtp_config()
        for update in [{'SMTP_TLS_MODE': 'none'}, {'ALERT_TO': 'a@example.com\nBcc: other@example.com'}, {'ALERT_TO': 'same@example.com,same@example.com'}, {'SMTP_HOST': 'https://smtp.example.com'}, {'SMTP_PORT': '0'}]:
            with self.assertRaises((ValueError, TypeError)):
                alerts.smtp_settings({**config, **update})

    def test_starttls_certificate_verification_precedes_authentication(self):
        client = Mock()
        client.__enter__ = Mock(return_value=client)
        client.__exit__ = Mock(return_value=False)
        client.send_message.return_value = {}
        with patch.object(alerts.smtplib, 'SMTP', return_value=client):
            alerts.deliver(self.smtp_config(), 'Test', 'No records included.')
        context = client.starttls.call_args.kwargs['context']
        self.assertTrue(context.check_hostname)
        self.assertEqual(context.verify_mode, ssl.CERT_REQUIRED)
        self.assertEqual([call[0] for call in client.method_calls], ['ehlo', 'starttls', 'ehlo', 'login', 'send_message'])
        message = client.send_message.call_args.args[0]
        self.assertIn('primary@example.com', message['To'])
        self.assertIn('backup@example.com', message['To'])

    def test_partial_recipient_refusal_is_not_delivery_success(self):
        client = Mock()
        client.__enter__ = Mock(return_value=client)
        client.__exit__ = Mock(return_value=False)
        client.send_message.return_value = {'backup@example.com': (450, b'retry')}
        with patch.object(alerts.smtplib, 'SMTP', return_value=client), self.assertRaises(RuntimeError):
            alerts.deliver(self.smtp_config(), 'Test', 'No records included.')

    def cloudflare_config(self):
        token = self.root / 'cloudflare-token'
        token.write_text('fixture-only-token-never-real')
        token.chmod(0o600)
        return {'ALERT_PROVIDER': 'cloudflare', 'CLOUDFLARE_EMAIL_ACCOUNT_ID': 'a' * 32,
                'CLOUDFLARE_EMAIL_TOKEN_FILE': str(token),
                'ALERT_FROM': 'test@alerts.example.com',
                'ALERT_TO': 'primary@example.com,backup@example.com'}

    def cloudflare_response(self, **updates):
        result = {'delivered': ['primary@example.com'], 'queued': ['backup@example.com'],
                  'permanent_bounces': [], 'suppressed_recipients': []}
        result.update(updates)
        return {'success': True, 'errors': [], 'result': result}

    def submit_cloudflare(self, payload, config=None, status=200):
        response = Mock(status=status)
        response.read.return_value = json.dumps(payload).encode()
        response.__enter__ = Mock(return_value=response)
        response.__exit__ = Mock(return_value=False)
        opener = Mock()
        opener.open.return_value = response
        with patch.object(alerts.urllib.request, 'build_opener', return_value=opener) as factory:
            result = alerts.deliver(config or self.cloudflare_config(), 'Test', '<No private data>')
        return result, opener, factory

    def test_cloudflare_https_request_tls_and_recipient_acceptance(self):
        result, opener, factory = self.submit_cloudflare(self.cloudflare_response())
        request = opener.open.call_args.args[0]
        self.assertEqual(request.full_url, 'https://api.cloudflare.com/client/v4/accounts/' + 'a' * 32 + '/email/sending/send')
        self.assertEqual(request.get_method(), 'POST')
        self.assertEqual(opener.open.call_args.kwargs['timeout'], 20)
        payload = json.loads(request.data)
        self.assertEqual(payload['to'], ['primary@example.com', 'backup@example.com'])
        self.assertEqual(payload['html'], '<pre>&lt;No private data&gt;</pre>')
        self.assertNotIn('token', request.full_url)
        handlers = factory.call_args.args
        self.assertTrue(any(isinstance(x, alerts.NoRedirect) for x in handlers))
        tls = next(x for x in handlers if isinstance(x, alerts.urllib.request.HTTPSHandler))._context
        self.assertTrue(tls.check_hostname)
        self.assertEqual(tls.verify_mode, ssl.CERT_REQUIRED)
        self.assertEqual(result, {'provider': 'cloudflare', 'acceptedRecipients': 2,
                                  'deliveredRecipients': 1, 'queuedRecipients': 1})

    def test_cloudflare_rejects_failed_partial_bounced_suppressed_and_malformed_results(self):
        bad = [self.cloudflare_response(delivered=[], queued=[]),
               self.cloudflare_response(permanent_bounces=['backup@example.com']),
               self.cloudflare_response(suppressed_recipients=['backup@example.com']),
               self.cloudflare_response(delivered=['stranger@example.com']),
               self.cloudflare_response(queued='backup@example.com'),
               {'success': False, 'errors': [], 'result': {}},
               {'success': True, 'errors': [{'code': 123}], 'result': {}},
               {'success': True, 'errors': [], 'result': None}, []]
        for payload in bad:
            with self.subTest(payload=payload), self.assertRaises(RuntimeError):
                self.submit_cloudflare(payload)
        with self.assertRaises(RuntimeError):
            self.submit_cloudflare(self.cloudflare_response(), status=202)

    def test_cloudflare_oversized_invalid_json_and_http_failure_do_not_pass(self):
        for raw in (b'x' * 65537, b'not-json'):
            response = Mock(status=200)
            response.read.return_value = raw
            response.__enter__ = Mock(return_value=response)
            response.__exit__ = Mock(return_value=False)
            opener = Mock()
            opener.open.return_value = response
            with patch.object(alerts.urllib.request, 'build_opener', return_value=opener):
                with self.assertRaises((RuntimeError, ValueError)):
                    alerts.deliver(self.cloudflare_config(), 'Test', 'Test')
            response.read.assert_called_once_with(65537)
        config = {**self.cloudflare_config(), 'ALERTS_ENABLED': 'true'}
        failure = alerts.urllib.request.HTTPError('https://api.cloudflare.com', 429, 'private response', {}, None)
        with patch.object(alerts.urllib.request.OpenerDirector, 'open', side_effect=failure):
            with self.assertRaises(alerts.urllib.request.HTTPError):
                alerts.run(config, self.state, 100, lambda: PROBLEM)
        failure.close()
        self.assertNotIn('delivered', json.loads(self.state.read_text()))

    def test_cloudflare_secret_permissions_target_and_header_validation(self):
        config = self.cloudflare_config()
        for change in [{'CLOUDFLARE_EMAIL_ACCOUNT_ID': '../other'},
                       {'CLOUDFLARE_EMAIL_TOKEN_FILE': 'relative'},
                       {'ALERT_TO': 'a@example.com\nBcc: b@example.com'},
                       {'ALERT_TO': 'same@example.com,same@example.com'}]:
            with self.subTest(change=change), self.assertRaises(ValueError):
                alerts.cloudflare_settings({**config, **change})
        path = Path(config['CLOUDFLARE_EMAIL_TOKEN_FILE'])
        path.chmod(0o644)
        with self.assertRaises(ValueError):
            alerts.cloudflare_settings(config)
        path.chmod(0o600)
        path.write_text('token\r\ninjected-header')
        with self.assertRaises(ValueError):
            alerts.cloudflare_settings(config)

    def test_cloudflare_transport_failure_is_not_acknowledged_and_retries(self):
        config = {**self.cloudflare_config(), 'ALERTS_ENABLED': 'true'}
        with patch.object(alerts.urllib.request.OpenerDirector, 'open', side_effect=TimeoutError('secret reply')):
            with self.assertRaises(TimeoutError):
                alerts.run(config, self.state, 100, lambda: PROBLEM)
        self.assertNotIn('delivered', json.loads(self.state.read_text()))
        with patch.object(alerts, 'deliver_cloudflare') as send:
            self.assertTrue(alerts.run(config, self.state, 101, lambda: PROBLEM)['messageSent'])
            send.assert_called_once()

    def test_cloudflare_redirect_is_refused_and_unknown_provider_is_rejected(self):
        self.assertIsNone(alerts.NoRedirect().redirect_request(None, None, 302, '', {}, 'https://other.example'))
        with self.assertRaises(ValueError):
            alerts.deliver({'ALERT_PROVIDER': 'unknown'}, 'test', 'test')

    def test_backup_disk_and_failed_command_conditions(self):
        (self.root / 'app/deploy/test').mkdir(parents=True)
        (self.root / 'app/deploy/test/runtime.env').write_text('CLOUDFLARE_ACCESS_SYNC_ENABLED=false\n')
        with patch.object(alerts.shutil, 'disk_usage', return_value=Mock(free=9 * 1024**3)):
            problems = alerts.probe(self.root, self.state.parent, now=100000)
        self.assertEqual(problems['disk']['severity'], 'critical')
        self.assertIn('backup-stale', problems)
        alerts.save(self.root / 'backup-retention/daily-verification.json', {'verifiedAt': 100000})
        alerts.save(self.state.parent / 'backup-outcome.json', {'exitCode': 37})
        with patch.object(alerts.shutil, 'disk_usage', return_value=Mock(free=20 * 1024**3)):
            self.assertEqual(list(alerts.probe(self.root, self.state.parent, now=100001)), ['backup-failed'])

    def test_sync_probe_checks_target_and_periodic_success_freshness(self):
        (self.root / 'app/deploy/test').mkdir(parents=True)
        (self.root / 'app/deploy/test/runtime.env').write_text('CLOUDFLARE_ACCESS_SYNC_ENABLED=true\nCLOUDFLARE_ACCESS_ACCOUNT_ID=account\nCLOUDFLARE_ACCESS_GROUP_ID=group\nCLOUDFLARE_ACCESS_API_TOKEN=never-report-this\n')
        alerts.save(self.root / 'backup-retention/daily-verification.json', {'verifiedAt': 100000})
        for target, age, expected in [('account/group', 100, False), ('wrong/group', 100, True), ('account/group', 900, True)]:
            result = Mock(stdout=json.dumps({'caughtUp': True, 'target': target, 'ageSeconds': age}))
            with patch.object(alerts.subprocess, 'run', return_value=result), patch.object(alerts.shutil, 'disk_usage', return_value=Mock(free=20 * 1024**3)):
                problems = alerts.probe(self.root, self.state.parent, now=100001)
            self.assertEqual('cloudflare-sync' in problems, expected)
            self.assertNotIn('never-report-this', json.dumps(problems))

    def test_backup_wrapper_preserves_failure_even_when_recording_fails(self):
        backup = self.root / 'backup'
        backup.write_text('#!/bin/sh\nexit 37\n')
        backup.chmod(0o700)
        monitor = self.root / 'monitor-command'
        monitor.write_text('#!/bin/sh\nexit 1\n')
        monitor.chmod(0o700)
        text = Path(__file__).with_name('backup.sh').read_text().replace('/usr/local/sbin/nhcemeteries-test-backup-retention', str(backup)).replace('/usr/local/sbin/nhcemeteries-test-operational-alerts', str(monitor))
        wrapper = self.root / 'wrapper.sh'
        wrapper.write_text(text)
        result = subprocess.run(['sh', str(wrapper)], capture_output=True)
        self.assertEqual(result.returncode, 37)


if __name__ == '__main__':
    unittest.main()
