# Identity Provider Backend

## Documentation

### OTP Rate Limiting

- **How does the Rate Limiting work ?** User can send up to 5 requests a day to Twilio SMS service ( using a valid phone number ) and Email OTP service ( using a valid email address ). During each request, there is blocking time window preventing users from sending the same request.
- **Why not blocking the IP ?** Blocking ip impacts the user experience, instead of blocking the ip, we block the phone number and email address. If user sent more than 5 times using the same email address or valid phone number, this email address or phone number cannot be used in next 24 hours
- **How do the alerts work ?** We are logging how many requests are sent using AWS CloudWatch, based on that logs, we are able to setup an alert to notify us if any of the services are abused or unavailable
