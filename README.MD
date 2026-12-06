# AWS Project – OTP Authentication

A cloud-based OTP Authentication application deployed on AWS using EC2, VPC, RDS, Application Load Balancer, Amazon SES, and Nginx.

This project uses a **2-Tier Architecture** with separate frontend and backend EC2 instances, private networking, and an internet-facing load balancer.

---

## Table of Contents

1. [Project Architecture](#project-architecture)
2. [Create VPC](#1-create-vpc)
3. [Launch EC2 Instances](#2-launch-ec2-instances)
4. [Create Bastion Host](#3-create-bastion-host)
5. [Connect to Backend Using Bastion Host](#4-connect-to-backend-using-bastion-host)
6. [Backend Configuration](#5-backend-configuration)
7. [Configure Backend Systemd Service](#6-configure-backend-systemd-service)
8. [Frontend Configuration](#7-frontend-configuration)
9. [Configure Nginx Reverse Proxy](#8-configure-nginx-reverse-proxy)
10. [Create Target Group and Load Balancer](#9-create-target-group-and-load-balancer)
11. [Create Amazon RDS Database](#10-create-amazon-rds-database)
12. [Configure Environment Variables](#11-configure-environment-variables)
13. [Configure Amazon SES](#12-configure-amazon-ses)
14. [Configure IAM Permissions for SES](#13-configure-iam-permissions-for-ses)

---

## Project Architecture

The project uses the following AWS services:

- Amazon VPC
- 2 Availability Zones
- 2 Public Subnets
- 2 Private Subnets
- NAT Gateway
- Amazon EC2
- Bastion Host
- Application Load Balancer (ALB)
- Amazon RDS
- Amazon SES
- IAM Role and Policy
- Nginx
- Python Flask Application

---

## 1. Create VPC

Create a VPC with the following configuration:

| Configuration | Value |
|---|---|
| VPC Name | `project-(opt-authentication)` |
| Availability Zones | 2 |
| Public Subnets | 2 |
| Private Subnets | 2 |
| NAT Gateway | Enabled |

### Network Configuration

Create the following network resources:

- One VPC
- Two public subnets in separate Availability Zones
- Two private subnets in separate Availability Zones
- Internet Gateway attached to the VPC
- NAT Gateway in a public subnet
- Public and private route tables

**Note:** Configure the public route table to route internet traffic through the Internet Gateway and private route tables through the NAT Gateway.

---

## 2. Launch EC2 Instances

Create two EC2 instances with the same configuration.

### Backend EC2

| Configuration | Value |
|---|---|
| Instance Name | `backend` |
| AMI | Amazon Linux |
| Instance Type | `t2.medium` |
| VPC | `project-(opt-authentication)` |
| Subnet | Private Subnet |
| Auto-assign Public IP | Disable |
| Security Group | `launch-wizard-1` |

### Frontend EC2

| Configuration | Value |
|---|---|
| Instance Name | `frontend` |
| AMI | Amazon Linux |
| Instance Type | `t2.medium` |
| VPC | `project-(opt-authentication)` |
| Subnet | Private Subnet |
| Auto-assign Public IP | Disable |
| Security Group | `launch-wizard-1` |

### Key Pair

1. Create a new key pair.
2. Download the `.pem` file to your PC or laptop.
3. Keep the key pair secure because it will be required to connect to your EC2 instances.

---

## 3. Create Bastion Host

Create a Bastion Host to access the private EC2 instances.

| Configuration | Value |
|---|---|
| Instance Name | `bastion-host` |
| AMI | Amazon Linux |
| Instance Type | `t3.micro` |
| VPC | `project-(opt-authentication)` |
| Subnet | Public Subnet |
| Auto-assign Public IP | Enable |
| Security Group | `launch-wizard-1` |

**Important:** The Bastion Host must be deployed in a public subnet to allow SSH access from your authorized IP address.

### Security Group Configuration

Configure inbound rules:

| Type | Protocol | Port | Source |
|---|---|---|---|
| SSH | TCP | 22 | My IP |

---

## 4. Connect to Backend Using Bastion Host

### Step 1: Connect to Bastion Host

Open AWS Console and use EC2 Instance Connect to access the Bastion Host.

### Step 2: Configure SSH Key

Inside the Bastion Host, create a key file:

```bash
vi key.pem
```

Paste the contents of your downloaded private key file and save it.

Set the correct permissions:

```bash
chmod 400 key.pem
```

### Step 3: Connect to Backend

Run the following command:

```bash
ssh -i key.pem ec2-user@<PRIVATE-IP-OF-BACKEND>
```

Replace `<PRIVATE-IP-OF-BACKEND>` with the private IP address of your backend EC2 instance.

---

## 5. Backend Configuration

After connecting to the backend EC2 instance, install the required packages.

### Step 1: Switch to Root User

```bash
sudo su -
```

### Step 2: Install Git

```bash
yum install git -y
```

### Step 3: Install MariaDB Client

```bash
yum install mariadb105-server -y
```

### Step 4: Clone GitHub Repository

```bash
git clone https://github.com/Divyans1h/aws-project-opt-authentication.git
```

Navigate to the backend directory:

```bash
cd aws-project-opt-authentication/backend/
```

### Step 5: Install Python and Pip

```bash
yum install python3-pip -y
```

### Step 6: Test RDS Connectivity

Run the following command to import the database schema:

```bash
mysql -h database-1.cqb02auakfam.us-east-1.rds.amazonaws.com \
-u admin -p < test.sql
```

Enter your RDS password when prompted.

Connect to the RDS database:

```bash
mysql -h database-1.cqb02auakfam.us-east-1.rds.amazonaws.com \
-P 3306 -u admin -p
```

Enter your RDS password.

Check available databases:

```sql
SHOW DATABASES;
```

Exit MySQL:

```sql
exit;
```

**Note:** Replace the RDS endpoint with the endpoint of your own database.

### Step 7: Create Python Virtual Environment

```bash
python3 -m venv venv
```

Activate the virtual environment:

```bash
source venv/bin/activate
```

Install Python dependencies:

```bash
pip3 install -r requirements.txt
```

---

## 6. Configure Backend Systemd Service

Create a systemd service file:

```bash
sudo vi /etc/systemd/system/microapp.service
```

Paste the following configuration:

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

**Important:** Replace `PASTE_YOUR_PWD_PATH_HERE` with your actual backend directory path.

For example:

```ini
WorkingDirectory=/home/ec2-user/aws-project-opt-authentication/backend
ExecStart=/home/ec2-user/aws-project-opt-authentication/backend/venv/bin/python app.py
```

### Start the Backend Service

Reload systemd:

```bash
sudo systemctl daemon-reload
```

Restart the application:

```bash
sudo systemctl restart microapp
```

Check application status:

```bash
sudo systemctl status microapp
```

---

## 7. Frontend Configuration

Exit from the backend server and connect to the frontend EC2 instance using the Bastion Host.

### Step 1: Install Git

```bash
yum install git -y
```

### Step 2: Clone GitHub Repository

```bash
git clone https://github.com/Divyans1h/aws-project-opt-authentication.git
```

### Step 3: Install Nginx

```bash
yum install nginx -y
```

Start Nginx:

```bash
systemctl start nginx
```

Enable Nginx at system startup:

```bash
systemctl enable nginx
```

Check Nginx status:

```bash
systemctl status nginx
```

### Step 4: Configure Frontend API URL

Navigate to the frontend directory:

```bash
cd aws-project-opt-authentication/frontend
```

Open the `index.html` file:

```bash
vi index.html
```

Update the API Base URL:

```javascript
API_BASE = "/api"
```

This allows frontend API requests to be forwarded through the Nginx reverse proxy.

---

## 8. Configure Nginx Reverse Proxy

Create a reverse proxy configuration file:

```bash
sudo vi /etc/nginx/conf.d/reverse-proxy.conf
```

Paste the following configuration:

### Reverse Proxy Configuration

```nginx
server {
    listen 80;
    server_name _;

    # API Reverse Proxy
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

Replace `<BACKEND-PRIVATE-IP>` with the private IP address of your backend EC2 instance.

### Copy Frontend Files to Nginx Directory

Navigate to the frontend directory:

```bash
cd aws-project-opt-authentication/frontend
```

Copy all frontend files to the Nginx default document root:

```bash
sudo cp -r * /usr/share/nginx/html/
```

Restart Nginx:

```bash
sudo nginx -t
sudo systemctl restart nginx
```

---

## 9. Create Target Group and Load Balancer

### Step 1: Create Target Group

Open AWS Console and navigate to EC2 → Target Groups.

Create a target group with the following configuration:

| Configuration | Value |
|---|---|
| Target Group Name | `MY-TG` |
| Target Type | Instances |
| Protocol | HTTP |
| Port | 80 |
| VPC | `project-(opt-authentication)` |
| Registered Target | Frontend EC2 |

Register the frontend EC2 instance as the target.

### Step 2: Create Application Load Balancer

Navigate to EC2 → Load Balancers.

Create an Application Load Balancer with the following configuration:

| Configuration | Value |
|---|---|
| Load Balancer Name | `my-LB` |
| Scheme | Internet-facing |
| Load Balancer Type | Application Load Balancer |
| VPC | `project-(opt-authentication)` |
| Availability Zones | Select both AZs |
| Subnets | Select both Public Subnets |
| Target Group | `MY-TG` |

After creating the Load Balancer, wait until its status becomes Active.

Access the application using the Load Balancer DNS name.

---

## 10. Create Amazon RDS Database

Navigate to AWS Console → Amazon RDS → Create Database.

Use the following configuration:

| Configuration | Value |
|---|---|
| DB Instance Identifier | `database-1` |
| VPC | `project-(opt-authentication)` |
| Security Group | `launch-wizard-1` |
| Public Access | No |
| Database Port | 3306 |

Configure the database engine and credentials according to your application requirements.

### Important RDS Security Configuration

- RDS should not be publicly accessible.
- Allow MySQL port `3306` only from the backend EC2 security group.
- Use the correct database endpoint in the backend application.
- Keep your database credentials secure.

---

## 11. Configure Environment Variables

Inside the backend directory, create a `.env` file:

```bash
vi .env
```

Copy the contents from `.env.example` into `.env`.

Update the configuration with your actual RDS credentials.

Example:

```env
DB_HOST=your-rds-endpoint
DB_USER=admin
DB_PASSWORD=your-database-password
DB_NAME=your-database-name
```

Use the exact variable names expected by your application's `.env.example` file.

**Important:** Never upload your `.env` file or actual database credentials to GitHub.

---

## 12. Configure Amazon SES

Amazon Simple Email Service (SES) is used to send OTP verification emails.

### Step 1: Open Amazon SES

1. Log in to AWS Management Console.
2. Search for **Amazon Simple Email Service (SES)**.
3. Select the same AWS region as your backend EC2 instance (for example, `us-east-1`).
4. Open **Verified identities**.
5. Click **Create identity**.
6. Select **Email address**.
7. Enter your email address.
8. Click Create identity.
9. Open your email inbox and click the verification link.

Your email identity should now show as verified.

---

## 13. Configure IAM Permissions for SES

The backend EC2 instance needs permission to send emails through Amazon SES.

### Step 1: Create IAM Policy

1. Open AWS Console.
2. Search for IAM.
3. Navigate to Policies.
4. Click Create Policy.
5. Select JSON.
6. Paste the following policy:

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

7. Click Next.
8. Enter a policy name, for example:

```text
SES-Email-Sending-Policy
```

9. Create the policy.

### Step 2: Create IAM Role

1. Navigate to IAM → Roles.
2. Click Create Role.
3. Select AWS Service.
4. Choose EC2 as the trusted entity.
5. Attach the `SES-Email-Sending-Policy`.
6. Enter a role name, for example:

```text
EC2-SES-Role
```

7. Create the role.

### Step 3: Attach IAM Role to Backend EC2

1. Open EC2 Dashboard.
2. Select the backend EC2 instance.
3. Choose Actions.
4. Select Security.
5. Click Modify IAM Role.
6. Select `EC2-SES-Role`.
7. Save the changes.

The backend EC2 instance can now use its IAM role to send emails through Amazon SES, without storing AWS access keys on the server.

**Note:** If your SES account is in the SES sandbox, you can generally send emails only to verified recipient addresses. Request production access when ready.

---

## Final Deployment Checklist

- [ ] VPC created successfully.
- [ ] Two Availability Zones configured.
- [ ] Two Public Subnets created.
- [ ] Two Private Subnets created.
- [ ] Internet Gateway configured.
- [ ] NAT Gateway configured.
- [ ] Frontend EC2 instance launched.
- [ ] Backend EC2 instance launched.
- [ ] Bastion Host configured.
- [ ] SSH connectivity tested.
- [ ] Backend packages installed.
- [ ] RDS connectivity tested.
- [ ] Python virtual environment configured.
- [ ] Backend systemd service started.
- [ ] Frontend configured with Nginx.
- [ ] Nginx reverse proxy configured.
- [ ] Target Group created.
- [ ] Application Load Balancer created.
- [ ] RDS database created and configured.
- [ ] Environment variables updated.
- [ ] SES email identity verified.
- [ ] IAM role attached to backend EC2.
- [ ] OTP email functionality tested.
- [ ] Application accessed through Load Balancer DNS.

---

## Important Security Recommendations

1. Keep frontend and backend EC2 instances in private subnets.
2. Use the Bastion Host only for administrative SSH access.
3. Allow SSH access only from trusted IP addresses.
4. Allow backend port `5000` only from the frontend security group.
5. Allow RDS port `3306` only from the backend security group.
6. Allow HTTP/HTTPS traffic to the Application Load Balancer.
7. Never expose database credentials or private SSH keys on GitHub.
8. Prefer IAM roles over storing AWS access keys on EC2.
9. Use HTTPS with an SSL/TLS certificate for production deployments.
10. Consider using AWS Systems Manager Session Manager instead of a publicly accessible Bastion Host.

---

## GitHub Repository

**Project Source Code:**

https://github.com/Divyans1h/aws-project-opt-authentication

---

## Author

AWS OTP Authentication Project

**Technologies:** AWS | EC2 | VPC | RDS | SES | IAM | Nginx | Python | Flask | MySQL