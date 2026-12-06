# AWS OTP Authentication Project

A cloud-based OTP authentication application deployed on AWS using a VPC, EC2 instances, Application Load Balancer, Amazon RDS, Amazon S3, Nginx, and Amazon SES.

---

## Table of Contents

1. [Project Architecture](#1-project-architecture)
2. [Create VPC](#2-create-vpc)
3. [Create EC2 Instances](#3-create-ec2-instances)
4. [Configure Bastion Host](#4-configure-bastion-host)
5. [Configure Backend Server](#5-configure-backend-server)
6. [Configure Amazon RDS](#6-configure-amazon-rds)
7. [Configure Backend Application Service](#7-configure-backend-application-service)
8. [Configure Frontend Server](#8-configure-frontend-server)
9. [Create Target Group and Load Balancer](#9-create-target-group-and-load-balancer)
10. [Configure OTP Authentication Using Amazon SES](#10-configure-otp-authentication-using-amazon-ses)

---

## 1. Project Architecture

The project uses the following AWS services:

| AWS Service | Purpose |
|---|---|
| Amazon VPC | Network isolation |
| Public Subnets | Host public-facing resources |
| Private Subnets | Host frontend and backend EC2 instances |
| NAT Gateway | Outbound internet access for private resources |
| EC2 | Host frontend and backend applications |
| Bastion Host | Secure administrative access |
| Application Load Balancer | Distribute incoming traffic |
| Target Group | Register frontend EC2 instances |
| Amazon RDS | Store application data |
| Amazon S3 | Store project files |
| Amazon SES | Send OTP emails |
| IAM | Manage AWS permissions |
| Nginx | Serve frontend and reverse-proxy API requests |

---

## 2. Create VPC

Create a VPC with the following configuration:

**VPC Configuration**

| Setting | Value |
|---|---|
| VPC Name | `project-(opt-authentication)` |
| Number of Availability Zones | 2 |
| Public Subnets | 2 |
| Private Subnets | 2 |
| NAT Gateway | Enabled |

### Network Design

Create the following network structure:
[VPC ARCHICHITURE](images/vpc-architecture.png)
- 1 VPC
- 2 Availability Zones
- 2 Public Subnets
- 2 Private Subnets
- NAT Gateway for outbound internet access from private subnets

---

## 3. Create EC2 Instances

Create two EC2 instances with the same configuration.

### Frontend and Backend EC2 Configuration

| Setting | Value |
|---|---|
| AMI | Amazon Linux |
| Instance Type | `t2.medium` |
| Frontend Instance Name | `frontend` |
| Backend Instance Name | `backend` |
| VPC | `project-(opt-authentication)` |
| Subnet | Private Subnet |
| Auto-assign Public IP | Disabled |
| Security Group | `launch-wizard-1` |

**Important:** Download the EC2 key pair to your PC or laptop and keep it secure.

---

## 4. Configure Bastion Host

Create a Bastion Host EC2 instance.

### Bastion Host Configuration

| Setting | Value |
|---|---|
| AMI | Amazon Linux |
| Instance Type | `t3.micro` |
| VPC | `project-(opt-authentication)` |
| Subnet | Private Subnet (as initially configured) |
| Auto-assign Public IP | Enabled |
| Security Group | `launch-wizard-1` |

**Networking note:** A Bastion Host that must be accessed from the internet needs a public IP and must be placed in a public subnet with a route to an Internet Gateway. Configure the subnet accordingly.

### Configure Security Group

Allow SSH traffic on port 22 from your trusted IP address.

| Type | Protocol | Port |
|---|---|---|
| SSH | TCP | 22 |

### Login to Bastion Host

Use Amazon EC2 Instance Connect to access the Bastion Host, subject to its network and IAM configuration.

### Connect to Backend Through Bastion Host

From the Bastion Host, create a key file:

```bash
vi key.pem
```

Paste the downloaded private key content into the file and save it.

Set the correct permissions:

```bash
chmod 400 key.pem
```

Connect to the backend server:

```bash
ssh -i key.pem ec2-user@<private-ip-of-backend>
```

**Security note:** Never upload your private key to GitHub or share it publicly. Prefer AWS Systems Manager Session Manager or EC2 Instance Connect Endpoint where possible.

---

## 5. Configure Backend Server

Login to the backend EC2 instance through the Bastion Host.

### Install Required Packages

Switch to root:

```bash
sudo su -
```

Install Git:

```bash
yum install git -y
```

Install MariaDB client/server package:

```bash
yum install mariadb105-server -y
```

Clone the project repository:

```bash
git clone https://github.com/Divyans1h/aws-project-opt-authentication.git
```

Navigate to the backend directory:

```bash
cd aws-project-opt-authentication/backend/
```

Install Python pip:

```bash
yum install python3-pip -y
```

### Download Project Files from Amazon S3

First S3 bucket:

```bash
aws s3 cp s3://divs311/aws-project-opt-authentication-main/ \
/root/aws-project-opt-authentication-main/ --recursive
```

Second S3 bucket:

```bash
aws s3 cp s3://divs3111/finalllllllllaws-project-opt-authentication-main/ \
/finalllllllllaws-project-opt-authentication-main/ --recursive
```

**Note:** Ensure the EC2 instance has the required IAM permissions to access these S3 buckets.

---

## 6. Configure Amazon RDS

Create an Amazon RDS database.

### RDS Configuration

| Setting | Value |
|---|---|
| Database Identifier | `database-1` |
| VPC | `project-(opt-authentication)` |
| Security Group | Dedicated RDS security group |
| Public Access | Disabled |
| Port | 3306 |

**Important:** Allow inbound MySQL/Aurora traffic on port 3306 only from the backend EC2 security group. Avoid exposing the database publicly.

### Test RDS Connectivity

Connect to the RDS instance:

```bash
mysql -h <RDS-ENDPOINT> -P 3306 -u admin -p
```

Import the database:

```bash
mysql -h <RDS-ENDPOINT> -u admin -p < test.sql
```

Enter your database password when prompted.

Check available databases:

```sql
SHOW DATABASES;
```

Exit MySQL:

```sql
exit;
```

### Configure Environment Variables

Navigate to the backend directory:

```bash
cd aws-project-opt-authentication/backend/
```

Create the `.env` file:

```bash
vi .env
```

Copy the contents from `.env.example` and update them with the actual credentials and endpoint of your RDS database.

**Never commit `.env` or database passwords to GitHub.**

### Verify RDS Connection Again

```bash
mysql -h <RDS-ENDPOINT> -P 3306 -u admin -p
```

---

## 7. Configure Backend Application Service

### Create Python Virtual Environment

```bash
python3 -m venv venv
```

Activate the virtual environment:

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip3 install -r requirements.txt
```

### Create a Systemd Service

Create the service file:

```bash
sudo vi /etc/systemd/system/microapp.service
```

Add the following configuration:

```ini
[Unit]
Description=Microapp Flask Application
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=PASTE_YOUR_PWD_PATH_HERE
ExecStart=PASTE_YOUR_PWD_PATH_HERE/venv/bin/python app.py
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Replace `PASTE_YOUR_PWD_PATH_HERE` with the actual backend application directory.

### Start Backend Service

Reload systemd:

```bash
sudo systemctl daemon-reload
```

Restart the application:

```bash
sudo systemctl restart microapp
```

Check service status:

```bash
sudo systemctl status microapp
```

---

## 8. Configure Frontend Server

Exit from the backend server.

Using the Bastion Host, connect to the frontend EC2 instance.

### Install Git

```bash
sudo yum install git -y
```

Clone the project repository:

```bash
git clone https://github.com/Divyans1h/aws-project-opt-authentication.git
```

### Install Nginx

```bash
sudo yum install nginx -y
```

Start Nginx:

```bash
sudo systemctl start nginx
```

Enable Nginx at startup:

```bash
sudo systemctl enable nginx
```

Check Nginx status:

```bash
sudo systemctl status nginx
```

### Configure Frontend

Navigate to the frontend directory:

```bash
cd aws-project-opt-authentication/frontend/
```

Open the `index.html` file:

```bash
vi index.html
```

Update the API Base URL to:

```javascript
API_BASE = "/api"
```

### Configure Nginx Reverse Proxy

Create a reverse proxy configuration file:

```bash
sudo vi /etc/nginx/conf.d/reverse-proxy.conf
```

Paste the following configuration:

```nginx
server {
    listen 80;
    server_name _;

    # API reverse proxy
    location ^~ /api/ {
        proxy_pass http://<BACKEND-PRIVATE-IP>:5000/;
        proxy_http_version 1.1;

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Replace `<BACKEND-PRIVATE-IP>` with the private IP address of the backend EC2 instance.

Ensure the trailing slash in `proxy_pass` matches the API routing expected by your application.

### Copy Frontend Files to Nginx Directory

Navigate to the frontend directory:

```bash
cd aws-project-opt-authentication/frontend/
```

Copy the frontend files:

```bash
sudo cp -r * /usr/share/nginx/html/
```

Test the Nginx configuration:

```bash
sudo nginx -t
```

Restart Nginx:

```bash
sudo systemctl restart nginx
```

---

## 9. Create Target Group and Load Balancer

### Create Target Group

Create a target group with the following configuration:

| Setting | Value |
|---|---|
| Target Group Name | `MY-TG` |
| Target Type | Instances |
| VPC | `project-(opt-authentication)` |
| Registered Target | Frontend EC2 instance |
| Protocol | HTTP |
| Port | 80 |

Register the frontend EC2 instance with the target group.

Configure the health check path to `/` if the frontend serves its home page there.

### Create Application Load Balancer

Create an Application Load Balancer with the following configuration:

| Setting | Value |
|---|---|
| Load Balancer Name | `my-LB` |
| Scheme | Internet-facing |
| VPC | `project-(opt-authentication)` |
| Availability Zones | 2 |
| Subnets | Public Subnets |
| Target Group | `MY-TG` |

Configure a listener on HTTP port 80 and forward incoming requests to `MY-TG`.

**Security Groups:**

- ALB security group: Allow HTTP/HTTPS traffic from intended clients.
- Frontend security group: Allow HTTP port 80 from the ALB security group.
- Backend security group: Allow TCP port 5000 from the frontend security group.

---

## 10. Configure OTP Authentication Using Amazon SES

Amazon Simple Email Service (SES) is used to send OTP verification emails to users.

### Step 1: Configure Amazon SES

Perform the following steps in the AWS Console:

1. Search for **Amazon Simple Email Service (SES)**.
2. Select the same AWS region as your backend EC2 instance, for example `us-east-1`.
3. Open **Verified identities**.
4. Click **Create identity**.
5. Select **Email address**.
6. Enter your email address.
7. Verify your email using the confirmation link sent by Amazon SES.

**Important:** Amazon SES sandbox mode only allows sending emails to verified recipient addresses. For testing, verify the recipient email as well.

Request production access when you want to send OTP emails to unverified recipients.

### Step 2: Give Backend EC2 Permission to Send Emails

The backend EC2 instance needs permission to send emails through Amazon SES.

Perform the following steps in the AWS Console:

1. Open **IAM**.
2. Create a new IAM policy.
3. Add the following permission:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ses:SendEmail"
      ],
      "Resource": "*"
    }
  ]
}
```

4. Attach this policy to an IAM role.
5. Attach the IAM role to the backend EC2 instance.

Use an IAM role instead of storing AWS access keys directly on the EC2 server.

**Security recommendation:** Restrict the SES policy to the specific verified identity ARN and required SES actions wherever possible.

### Step 3: Verify OTP Email Functionality

Once SES is configured and the backend application is running:

1. Open the application using the Application Load Balancer DNS name.
2. Navigate to the OTP authentication functionality.
3. Enter a verified recipient email address while SES is in sandbox mode.
4. Request an OTP.
5. Check the recipient inbox for the OTP email.
6. Enter the OTP to test the authentication process.

---

## Project Deployment Checklist

- [ ] Create VPC with two Availability Zones.
- [ ] Create two public subnets.
- [ ] Create two private subnets.
- [ ] Configure Internet Gateway and NAT Gateway.
- [ ] Launch frontend EC2 instance.
- [ ] Launch backend EC2 instance.
- [ ] Configure Bastion Host access.
- [ ] Configure EC2 security groups.
- [ ] Install backend dependencies.
- [ ] Configure Amazon RDS.
- [ ] Connect backend to RDS.
- [ ] Configure the backend systemd service.
- [ ] Install and configure Nginx.
- [ ] Configure the reverse proxy.
- [ ] Create the Application Load Balancer.
- [ ] Create and configure the target group.
- [ ] Configure Amazon SES.
- [ ] Attach IAM role to backend EC2.
- [ ] Test OTP authentication.

---

## Important Security Notes

- Never upload `.pem` private keys to GitHub.
- Never commit `.env` files or database credentials.
- Use IAM roles for EC2 access to AWS services.
- Keep RDS in private subnets.
- Restrict SSH access to trusted IP addresses or use Systems Manager.
- Allow backend access only from the frontend security group.
- Use HTTPS with an appropriate TLS certificate for production.
- Avoid running production applications as the root user.
- Keep application secrets in AWS Secrets Manager or Systems Manager Parameter Store.

---

## Project Repository

**GitHub:** https://github.com/Divyans1h/aws-project-opt-authentication

## AWS Documentation

- [Amazon VPC](https://docs.aws.amazon.com/vpc/)
- [Amazon EC2](https://docs.aws.amazon.com/ec2/)
- [Amazon RDS](https://docs.aws.amazon.com/rds/)
- [Elastic Load Balancing](https://docs.aws.amazon.com/elasticloadbalancing/)
- [Amazon S3](https://docs.aws.amazon.com/s3/)
- [Amazon SES](https://docs.aws.amazon.com/ses/)
- [AWS IAM](https://docs.aws.amazon.com/iam/)

---

**Project:** AWS OTP Authentication

**Technologies:** AWS | EC2 | VPC | RDS | S3 | SES | IAM | Nginx | Python | Flask | MariaDB
