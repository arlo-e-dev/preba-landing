import smtplib
from email.message import EmailMessage

def send_email():
    sender = 'Arlo.e.dev@gmail.com'
    recipient = 'Eddie@eddiejorden.tech'
    app_password = 'gttsasfmhoegupoy'  # No spaces

    msg = EmailMessage()
    msg['Subject'] = 'Test Email from Arlo'
    msg['From'] = sender
    msg['To'] = recipient
    msg.set_content('Hello Eddie – this is the test email you requested from Arlo via OpenClaw! If you received this, the setup works.')

    try:
        with smtplib.SMTP('smtp.gmail.com', 587) as server:
            server.starttls()
            server.login(sender, app_password)
            server.send_message(msg)
        print('Email sent successfully!')
    except Exception as e:
        print(f'Error: {e}')

send_email()