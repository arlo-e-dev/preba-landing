#!/usr/bin/env python3
"""
Simple email sender for Arlo
Usage: python3 email_send.py recipient@example.com "Subject" "Body text"
"""
import sys
import smtplib
from email.message import EmailMessage

def send_email(to, subject, body):
    sender = 'Arlo.E.Dev@gmail.com'
    app_password = 'gttsasfmhoegupoy'

    msg = EmailMessage()
    msg['Subject'] = subject
    msg['From'] = sender
    msg['To'] = to
    msg.set_content(body)

    try:
        with smtplib.SMTP('smtp.gmail.com', 587) as server:
            server.starttls()
            server.login(sender, app_password)
            server.send_message(msg)
        print(f'✓ Email sent to {to}')
        return True
    except Exception as e:
        print(f'✗ Error: {e}')
        return False

if __name__ == '__main__':
    if len(sys.argv) != 4:
        print('Usage: email_send.py <to> <subject> <body>')
        sys.exit(1)
    
    success = send_email(sys.argv[1], sys.argv[2], sys.argv[3])
    sys.exit(0 if success else 1)
