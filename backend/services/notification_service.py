import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from twilio.rest import Client
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER")
SMTP_PASS = os.getenv("SMTP_PASS")
OFFICER_EMAIL = os.getenv("OFFICER_EMAIL")

TWILIO_SID = os.getenv("TWILIO_ACCOUNT_SID")
TWILIO_TOKEN = os.getenv("TWILIO_AUTH_TOKEN")
TWILIO_FROM = os.getenv("TWILIO_FROM_NUMBER")
OFFICER_PHONE = os.getenv("OFFICER_PHONE")

def send_notifications(complaint_data: dict, ai_data: dict):
    complaint_id = complaint_data.get("complaint_id", "Unknown")
    severity = ai_data.get("severity", "Unknown")
    lat = complaint_data.get("latitude")
    lon = complaint_data.get("longitude")
    image_url = complaint_data.get("image_url")
    timestamp = complaint_data.get("submitted_at")
    if isinstance(timestamp, datetime):
        timestamp = timestamp.strftime('%Y-%m-%d %H:%M:%S')

    if SMTP_USER and SMTP_PASS and OFFICER_EMAIL:
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = f"New Pothole Report — {complaint_id}"
            msg["From"] = SMTP_USER
            msg["To"] = OFFICER_EMAIL
            
            maps_link = f"https://maps.google.com/?q={lat},{lon}"
            
            html_content = f"""
            <html>
                <body>
                    <h2>🚨 New Pothole Reported</h2>
                    <p><strong>ID:</strong> {complaint_id}</p>
                    <p><strong>Severity:</strong> <span style="color: red;">{severity}</span></p>
                    <p><strong>Time:</strong> {timestamp}</p>
                    <p><strong>Location:</strong> <a href="{maps_link}">{maps_link}</a></p>
                    <br/>
                    <img src="{image_url}" alt="Pothole" width="400" />
                </body>
            </html>
            """
            msg.attach(MIMEText(html_content, "html"))
            
            server = smtplib.SMTP(SMTP_HOST, SMTP_PORT)
            server.starttls()
            server.login(SMTP_USER, SMTP_PASS)
            server.sendmail(SMTP_USER, OFFICER_EMAIL, msg.as_string())
            server.quit()
        except Exception as e:
            print(f"Failed to send email: {e}")

    if TWILIO_SID and TWILIO_TOKEN and OFFICER_PHONE:
        try:
            client = Client(TWILIO_SID, TWILIO_TOKEN)
            message = f"🚨 New pothole report {complaint_id}. Severity: {severity}. Location: https://maps.google.com/?q={lat},{lon}"
            client.messages.create(
                body=message,
                from_=TWILIO_FROM,
                to=OFFICER_PHONE
            )
        except Exception as e:
            print(f"Failed to send SMS: {e}")
